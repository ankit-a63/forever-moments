import { MUSIC_CATALOG, filterMusicForOccasion, type MusicTrack } from './catalog';
import type { MusicSelection, OccasionMood, OccasionSlug } from '@/types/gift';
import { validateExternalMusicUrl } from '@/utils/security';

export interface PlaybackOptions {
  loop?: boolean;
  maxDurationMs?: number;
}

/**
 * Studio-Warmth Romantic Audio Engine:
 * - Generates a real stereo impulse-response ConvolverNode hall reverb
 * - Plays lush slow-attack warm string pads (detuned filtered waves, 0.9s attack)
 * - Plays soft plucked harp / warm electric-piano notes using BufferSource Karplus-Strong synthesis
 *   (no harsh digital alarm/oscillator beeps!)
 */
class ForeverAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private loopTimer: number | null = null;
  private autoStopTimer: number | null = null;
  private htmlAudio: HTMLAudioElement | null = null;
  private allSpawnedAudios = new Set<HTMLAudioElement>();
  private playToken = 0;
  private currentTrackId: string | null = null;
  private isPlaying = false;
  private volume = 0.78;
  private listeners = new Set<() => void>();

  public subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private notify(): void {
    this.listeners.forEach((fn) => fn());
  }

  public getStatus(): { isPlaying: boolean; trackId: string | null; volume: number } {
    return { isPlaying: this.isPlaying, trackId: this.currentTrackId, volume: this.volume };
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.72, this.ctx.currentTime, 0.08);
    }
    if (this.htmlAudio) {
      this.htmlAudio.volume = this.volume;
    }
    this.notify();
  }

  private createImpulseResponse(ctx: AudioContext, seconds = 2.6, decay = 2.8): AudioBuffer {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * seconds);
    const impulse = ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
      }
    }
    return impulse;
  }

  private ensureAudioGraph(): void {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.ratio.value = 3;

      const warmthFilter = this.ctx.createBiquadFilter();
      warmthFilter.type = 'lowpass';
      warmthFilter.frequency.value = 1450; // Soft velvety top end, zero harshness
      warmthFilter.Q.value = 0.5;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume * 0.72;

      this.reverbNode = this.ctx.createConvolver();
      this.reverbNode.buffer = this.createImpulseResponse(this.ctx, 2.8, 3.0);
      const wetGain = this.ctx.createGain();
      wetGain.gain.value = 0.55;

      this.reverbNode.connect(wetGain);
      wetGain.connect(warmthFilter);

      warmthFilter.connect(this.masterGain);
      this.masterGain.connect(compressor);
      compressor.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  public async playTrack(track: MusicTrack, options: PlaybackOptions = {}): Promise<void> {
    const { loop = false, maxDurationMs = 30000 } = options;
    this.stop(false);
    const token = ++this.playToken;
    this.currentTrackId = track.id;
    this.isPlaying = true;
    this.notify();

    if (track.audioUrl) {
      const audio = new Audio(track.audioUrl);
      this.allSpawnedAudios.add(audio);
      try {
        audio.loop = loop;
        audio.volume = this.volume;
        this.htmlAudio = audio;
        audio.addEventListener('ended', () => {
          if (this.playToken === token && !loop) {
            this.stop(true);
          }
        });
        audio.addEventListener('error', () => {
          if (this.playToken === token && this.isPlaying) {
            this.killAudioElement(audio);
            if (this.htmlAudio === audio) this.htmlAudio = null;
            this.ensureAudioGraph();
            this.startLushRomanticScore(track, token);
            if (!loop) {
              this.scheduleAutoStop(maxDurationMs);
            }
          }
        });
        await audio.play();
        if (this.playToken !== token || !this.isPlaying) {
          this.killAudioElement(audio);
          return;
        }
        if (!loop && maxDurationMs > 0) {
          this.scheduleAutoStop(maxDurationMs);
        }
        return;
      } catch {
        this.killAudioElement(audio);
        if (this.htmlAudio === audio) this.htmlAudio = null;
        if (this.playToken !== token || !this.isPlaying) {
          return;
        }
      }
    }

    if (this.playToken !== token || !this.isPlaying) return;
    this.ensureAudioGraph();
    this.startLushRomanticScore(track, token);
    if (!loop) {
      this.scheduleAutoStop(maxDurationMs);
    }
  }

  public async playDirectUrl(url: string, id = 'custom-audio', options: PlaybackOptions = {}): Promise<void> {
    const { loop = false } = options;
    this.stop(false);
    const token = ++this.playToken;
    this.currentTrackId = id;
    this.isPlaying = true;
    this.notify();

    const audio = new Audio(url);
    this.allSpawnedAudios.add(audio);
    audio.loop = loop;
    audio.volume = this.volume;
    audio.addEventListener('ended', () => {
      if (this.playToken === token && !loop) {
        this.stop(true);
      }
    });
    this.htmlAudio = audio;
    try {
      await audio.play();
      if (this.playToken !== token || !this.isPlaying) {
        this.killAudioElement(audio);
      }
    } catch (err) {
      this.killAudioElement(audio);
      if (this.playToken === token) {
        this.stop(true);
      }
      throw err;
    }
  }

  private killAudioElement(audio: HTMLAudioElement): void {
    try {
      audio.pause();
      audio.currentTime = 0;
      audio.removeAttribute('src');
      audio.load();
    } catch {
      // Ignored
    }
    this.allSpawnedAudios.delete(audio);
  }

  private scheduleAutoStop(ms: number): void {
    if (this.autoStopTimer !== null) {
      window.clearTimeout(this.autoStopTimer);
    }
    this.autoStopTimer = window.setTimeout(() => {
      this.autoStopTimer = null;
      if (this.isPlaying) {
        this.stop(true);
      }
    }, ms);
  }

  public async unlockAndPlayGiftMusic(
    music: MusicSelection,
    occasion: OccasionSlug,
    mood: OccasionMood,
    catalog: MusicTrack[] = MUSIC_CATALOG,
    options: PlaybackOptions = { loop: true },
  ): Promise<MusicTrack | null> {
    if (!music.enabled) return null;

    if (music.customUrl?.trim()) {
      const check = validateExternalMusicUrl(music.customUrl);
      if (check.valid && check.provider === 'audio' && check.embedUrl) {
        await this.playDirectUrl(check.embedUrl, 'custom-audio', options);
        return null;
      }
      if (check.valid && (check.provider === 'youtube' || check.provider === 'spotify')) {
        return null;
      }
    }

    const track =
      catalog.find((t) => t.id === music.trackId) ??
      filterMusicForOccasion(catalog, music.language, occasion, mood)[0] ??
      catalog[0];

    if (track) {
      await this.playTrack(track, options);
      return track;
    }
    return null;
  }

  public stop(shouldNotify = true): void {
    this.playToken += 1;
    this.isPlaying = false;
    this.currentTrackId = null;

    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    if (this.autoStopTimer !== null) {
      window.clearTimeout(this.autoStopTimer);
      this.autoStopTimer = null;
    }
    for (const audio of Array.from(this.allSpawnedAudios)) {
      this.killAudioElement(audio);
    }
    if (this.htmlAudio) {
      this.killAudioElement(this.htmlAudio);
      this.htmlAudio = null;
    }
    if (this.ctx) {
      if (this.masterGain) {
        this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
      }
      if (this.ctx.state === 'running') {
        void this.ctx.suspend().catch(() => undefined);
      }
    }
    if (shouldNotify) this.notify();
  }

  /**
   * Karplus-Strong physical-modeled acoustic harp/guitar pluck BufferSource.
   * Sounds warm, organic, and string-like instead of electronic oscillator beeps.
   */
  private playAcousticPluck(freq: number, startTime: number, durationSec: number, gainAmt: number): void {
    if (!this.ctx || !this.reverbNode || !this.masterGain) return;
    const sampleRate = this.ctx.sampleRate;
    const totalSamples = Math.floor(sampleRate * durationSec);
    const period = Math.max(2, Math.round(sampleRate / freq));
    const buffer = this.ctx.createBuffer(1, totalSamples, sampleRate);
    const data = buffer.getChannelData(0);

    // Warm low-passed initial burst for silky nylon-string / soft felt-piano attack
    let prevNoise = 0;
    for (let i = 0; i < period; i++) {
      const raw = Math.random() * 2 - 1;
      prevNoise = prevNoise * 0.68 + raw * 0.32;
      data[i] = prevNoise;
    }

    // Damped waveguide string loop
    for (let i = period; i < totalSamples; i++) {
      data[i] = 0.9945 * 0.5 * (data[i - period] + data[i - period + 1]);
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(gainAmt, startTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + durationSec);

    src.connect(gain);
    gain.connect(this.reverbNode);
    gain.connect(this.masterGain);
    src.start(startTime);
  }

  private playWarmStringPad(freq: number, startTime: number, durationSec: number, gainAmt: number): void {
    if (!this.ctx || !this.reverbNode) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, startTime);

    // Slow 1.1s swell-in and soft 1.5s fade-out so chords breathe softly
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(gainAmt, startTime + 1.1);
    gain.gain.setValueAtTime(gainAmt, Math.max(startTime + 1.2, startTime + durationSec - 1.4));
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.reverbNode);
    osc.start(startTime);
    osc.stop(startTime + durationSec + 0.1);
  }

  private startLushRomanticScore(track: MusicTrack, token: number): void {
    if (!this.ctx || !this.masterGain) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    this.masterGain.gain.setValueAtTime(this.volume * 0.72, this.ctx.currentTime);

    const { scaleNotesHz, chordProgression } = track.synthPreset;
    // Slow, lyrical ballad pacing: 1 beat every ~780ms
    const stepMs = 780;
    let step = 0;

    // Gentle lyrical harp/piano phrasing with spacious rests
    const phrase = [0, 2, 4, null, 3, 2, 1, null, 2, 4, 5, null, 4, 2, 0, null];

    const triggerBar = () => {
      if (!this.isPlaying || this.playToken !== token || !this.ctx) return;
      const now = this.ctx.currentTime;

      // Every 4 steps (~3.1 seconds), bloom a warm string pad + deep cello root
      if (step % 4 === 0) {
        const chordIdx = Math.floor(step / 4) % chordProgression.length;
        const chord = chordProgression[chordIdx];

        this.playWarmStringPad(chord[0] / 2, now, 3.8, 0.09);
        chord.forEach((f) => {
          this.playWarmStringPad(f, now, 3.9, 0.045);
          this.playWarmStringPad(f * 1.0025, now, 3.9, 0.03);
        });
      }

      // Soft plucked acoustic harp/piano note
      const noteChoice = phrase[step % phrase.length];
      if (noteChoice !== null) {
        const freq = scaleNotesHz[noteChoice % scaleNotesHz.length];
        this.playAcousticPluck(freq, now + 0.02, 2.2, 0.24);
      }

      step += 1;
    };

    triggerBar();
    this.loopTimer = window.setInterval(triggerBar, stepMs);
  }
}

export const audioEngine = new ForeverAudioEngine();
