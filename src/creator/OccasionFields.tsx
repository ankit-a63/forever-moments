import { Plus, Trash2 } from 'lucide-react';
import { NEW_YEAR_RELATION_PRESETS } from '@/data/occasions';
import type { GiftPayload, NewYearRelation } from '@/types/gift';

interface OccasionFieldsProps {
  gift: GiftPayload;
  onChange: (next: GiftPayload) => void;
}

export function OccasionFields({ gift, onChange }: OccasionFieldsProps) {
  switch (gift.occasion) {
    case 'new-year': {
      const ny = gift.newYear!;
      const activeRelation: NewYearRelation = ny.recipientRelation ?? 'partner';
      const relationOptions: Array<{
        id: NewYearRelation;
        emoji: string;
        title: string;
        subtitle: string;
      }> = [
        {
          id: 'partner',
          emoji: '❤️',
          title: 'Partner / Love (GF / BF)',
          subtitle: 'Heartbeat Sync, Love Wrapped, Catch-YES Game & Scratch Card',
        },
        {
          id: 'best-friend',
          emoji: '🫂',
          title: 'Best Friend / Dost',
          subtitle: 'Chaos Wrapped, Excuse-Dodging Trip Game & Yaari Sky',
        },
        {
          id: 'family',
          emoji: '🏡',
          title: 'Family / Parents',
          subtitle: 'Golden Blessing Diya & Warm Wishes',
        },
        {
          id: 'someone-special',
          emoji: '✨',
          title: 'Someone Special / Crush',
          subtitle: 'Champagne Toast, Sky Lantern & Fortune Wheel',
        },
      ];

      function selectRelation(rel: NewYearRelation) {
        const preset = NEW_YEAR_RELATION_PRESETS[rel];
        onChange({
          ...gift,
          theme: {
            ...gift.theme,
            style: rel === 'partner' ? 'rose-petal' : 'midnight-velvet',
          },
          newYear: {
            recipientRelation: rel,
            targetYear: ny.targetYear || '2027',
            midnightHeadline: preset.midnightHeadline,
            arrowMessage: preset.arrowMessage,
            memoriesOfYear: [...preset.memoriesOfYear],
            resolutions: [...preset.resolutions],
            toastMessage: preset.toastMessage,
            fortuneWishes: [...preset.fortuneWishes],
          },
        });
      }

      return (
        <div className="space-y-5">
          <div>
            <p className="mb-2 text-sm font-semibold">
              Kiske liye bana rahe hain? <span className="text-xs font-normal text-[#5E535D]">(Har option mein bilkul alag interactive scenes!)</span>
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {relationOptions.map((opt) => {
                const selected = activeRelation === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => selectRelation(opt.id)}
                    className={`rounded-2xl border p-3.5 text-left transition ${
                      selected
                        ? 'border-[#ED185F] bg-[#FCEBF1]/65 ring-2 ring-[#ED185F]/20'
                        : 'border-navy-950/15 bg-white hover:border-[#ED185F]/50'
                    }`}
                  >
                    <p className="text-sm font-bold text-[#181728]">
                      {opt.emoji} {opt.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#5E535D]">{opt.subtitle}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="ny-year" className="block text-sm font-medium">New Year</label>
              <input
                id="ny-year"
                maxLength={6}
                value={ny.targetYear}
                onChange={(e) => onChange({ ...gift, newYear: { ...ny, targetYear: e.target.value } })}
                placeholder="2027"
                className="mt-1 w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2.5 text-sm font-bold"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="ny-headline" className="block text-sm font-medium">Midnight Celebration Headline</label>
              <input
                id="ny-headline"
                maxLength={120}
                value={ny.midnightHeadline}
                onChange={(e) => onChange({ ...gift, newYear: { ...ny, midnightHeadline: e.target.value } })}
                placeholder="Here is to a bold, golden New Year ahead!"
                className="mt-1 w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          {activeRelation === 'partner' && (
            <div>
              <label htmlFor="ny-arrow" className="block text-sm font-medium">
                Secret Gold-Foil Scratch Message (They Scratch to Reveal This in 2027 ♥)
              </label>
              <input
                id="ny-arrow"
                maxLength={120}
                value={ny.arrowMessage ?? ''}
                onChange={(e) => onChange({ ...gift, newYear: { ...ny, arrowMessage: e.target.value } })}
                placeholder="My very first 2027 wish is always you — valid for 1 rooftop date ♥"
                className="mt-1 w-full rounded-xl border border-[#ED185F]/35 bg-[#FCEBF1]/35 px-3.5 py-2.5 text-sm"
              />
            </div>
          )}

          <div>
            <label htmlFor="ny-toast" className="block text-sm font-medium">
              {activeRelation === 'partner'
                ? 'Midnight Love Quote'
                : 'Midnight Toast Quote'}
            </label>
            <input
              id="ny-toast"
              maxLength={140}
              value={ny.toastMessage}
              onChange={(e) => onChange({ ...gift, newYear: { ...ny, toastMessage: e.target.value } })}
              placeholder="Cheers to 365 brand-new pages waiting for us!"
              className="mt-1 w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold">Best Moments From This Year</p>
            <div className="space-y-2">
              {ny.memoriesOfYear.map((mem, idx) => (
                <input
                  key={idx}
                  value={mem}
                  onChange={(e) => {
                    const next = ny.memoriesOfYear.map((m, i) => (i === idx ? e.target.value : m));
                    onChange({ ...gift, newYear: { ...ny, memoriesOfYear: next } });
                  }}
                  placeholder={`Highlight #${idx + 1}...`}
                  className="w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2 text-sm"
                />
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold">
              {activeRelation === 'partner'
                ? `3 Romantic Promises for ${ny.targetYear || '2027'}`
                : `3 Golden Wishes for ${ny.targetYear || '2027'}`}
            </p>
            <div className="space-y-2">
              {ny.resolutions.map((res, idx) => (
                <input
                  key={idx}
                  value={res}
                  onChange={(e) => {
                    const next = [...ny.resolutions] as [string, string, string];
                    next[idx] = e.target.value;
                    onChange({ ...gift, newYear: { ...ny, resolutions: next } });
                  }}
                  placeholder={`Wish #${idx + 1}...`}
                  className="w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2 text-sm"
                />
              ))}
            </div>
          </div>
        </div>
      );
    }

    case 'birthday': {
      const b = gift.birthday!;
      return (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="bday-date" className="block text-sm font-medium">Birthday Date</label>
              <input
                id="bday-date"
                type="date"
                value={b.birthdayDate}
                onChange={(e) => onChange({ ...gift, birthday: { ...b, birthdayDate: e.target.value } })}
                className="mt-1 w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="bday-age" className="block text-sm font-medium">Turning Age (Optional)</label>
              <input
                id="bday-age"
                type="text"
                inputMode="numeric"
                value={b.age ?? ''}
                placeholder="e.g. 24"
                onChange={(e) => onChange({ ...gift, birthday: { ...b, age: e.target.value } })}
                className="mt-1 w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="cake-theme" className="block text-sm font-medium">Virtual Cake Theme</label>
              <select
                id="cake-theme"
                value={b.cakeTheme}
                onChange={(e) =>
                  onChange({
                    ...gift,
                    birthday: { ...b, cakeTheme: e.target.value as typeof b.cakeTheme },
                  })
                }
                className="mt-1 w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2.5 text-sm"
              >
                <option value="royal-chocolate">Royal Chocolate & Rose</option>
                <option value="strawberry-cream">Strawberry Velvet Cream</option>
                <option value="champagne-vanilla">Champagne Vanilla Gold</option>
                <option value="midnight-berry">Midnight Berry Violet</option>
              </select>
            </div>
            <div>
              <label htmlFor="cake-msg" className="block text-sm font-medium">Cake Wish Message</label>
              <input
                id="cake-msg"
                type="text"
                value={b.cakeMessage}
                onChange={(e) => onChange({ ...gift, birthday: { ...b, cakeMessage: e.target.value } })}
                className="mt-1 w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <label className="flex items-center gap-3 rounded-2xl border border-navy-950/10 bg-ivory p-4 text-sm">
            <input
              type="checkbox"
              checked={gift.privacy.midnightUnlock}
              onChange={(e) =>
                onChange({
                  ...gift,
                  privacy: { ...gift.privacy, midnightUnlock: e.target.checked },
                })
              }
              className="h-4 w-4 accent-[#5B3E96]"
            />
            <span>
              <strong>Midnight Unlock:</strong> Keep the surprise locked with a countdown until 12:00 AM on their birthday date.
            </span>
          </label>

          <div>
            <p className="mb-2 text-sm font-semibold">Five Balloon Pop Messages</p>
            <div className="space-y-2.5">
              {b.balloonMessages.map((msg, idx) => (
                <input
                  key={idx}
                  type="text"
                  value={msg}
                  onChange={(e) => {
                    const next = [...b.balloonMessages] as [string, string, string, string, string];
                    next[idx] = e.target.value;
                    onChange({ ...gift, birthday: { ...b, balloonMessages: next } });
                  }}
                  placeholder={`Balloon #${idx + 1} wish...`}
                  className="w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2 text-sm"
                />
              ))}
            </div>
          </div>
        </div>
      );
    }

    case 'special-someone': {
      const s = gift.specialSomeone!;
      return (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="ss-rel" className="block text-sm font-medium">Relationship</label>
              <input
                id="ss-rel"
                value={s.relationshipType}
                onChange={(e) => onChange({ ...gift, specialSomeone: { ...s, relationshipType: e.target.value } })}
                placeholder="Girlfriend / Boyfriend / Fiancé"
                className="mt-1 w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="ss-date" className="block text-sm font-medium">First Meeting / Start Date</label>
              <input
                id="ss-date"
                type="date"
                value={s.firstMeetingDate}
                onChange={(e) => onChange({ ...gift, specialSomeone: { ...s, firstMeetingDate: e.target.value } })}
                className="mt-1 w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="ss-vibe" className="block text-sm font-medium">Story Vibe</label>
              <select
                id="ss-vibe"
                value={s.vibe}
                onChange={(e) => onChange({ ...gift, specialSomeone: { ...s, vibe: e.target.value as typeof s.vibe } })}
                className="mt-1 w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2.5 text-sm"
              >
                <option value="poetic">Poetic & Cinematic</option>
                <option value="playful">Playful & Sweet</option>
                <option value="warm-nostalgic">Warm & Nostalgic</option>
                <option value="starry-night">Starry Midnight</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="ss-arrow" className="block text-sm font-medium">
              Custom Message on Heart Arrow (Shown When Arrow Hits)
            </label>
            <input
              id="ss-arrow"
              maxLength={120}
              value={s.arrowMessage ?? ''}
              onChange={(e) => onChange({ ...gift, specialSomeone: { ...s, arrowMessage: e.target.value } })}
              placeholder="e.g. Tumhari muskurahat meri duniya hai ♥"
              className="mt-1 w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold">Up to 5 Reasons They Are Special</p>
              {s.reasons.length < 5 && (
                <button
                  type="button"
                  onClick={() => onChange({ ...gift, specialSomeone: { ...s, reasons: [...s.reasons, ''] } })}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-violet-brand"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Reason
                </button>
              )}
            </div>
            <div className="mt-2 space-y-2">
              {s.reasons.map((r, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    value={r}
                    onChange={(e) => {
                      const next = s.reasons.map((item, idx) => (idx === i ? e.target.value : item));
                      onChange({ ...gift, specialSomeone: { ...s, reasons: next } });
                    }}
                    placeholder={`Reason #${i + 1}`}
                    className="w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2 text-sm"
                  />
                  {s.reasons.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        onChange({ ...gift, specialSomeone: { ...s, reasons: s.reasons.filter((_, idx) => idx !== i) } })
                      }
                      aria-label="Remove reason"
                      className="rounded-xl border border-navy-950/15 px-3 text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold">Promises Checklist</p>
            <div className="space-y-2">
              {s.promises.map((p, i) => (
                <input
                  key={i}
                  value={p}
                  onChange={(e) => {
                    const next = s.promises.map((item, idx) => (idx === i ? e.target.value : item));
                    onChange({ ...gift, specialSomeone: { ...s, promises: next } });
                  }}
                  placeholder={`Promise #${i + 1}`}
                  className="w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2 text-sm"
                />
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="ss-voice" className="block text-sm font-medium">Optional Spoken Voice Note Script (Read Aloud Option)</label>
            <input
              id="ss-voice"
              value={s.voiceNoteTranscript ?? ''}
              onChange={(e) => onChange({ ...gift, specialSomeone: { ...s, voiceNoteTranscript: e.target.value } })}
              placeholder="A quick warm audio quote they can hear via Speech Narration..."
              className="mt-1 w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>
      );
    }

    case 'friendship': {
      const f = gift.friendship!;
      return (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="fr-type" className="block text-sm font-medium">Friendship Bond</label>
              <input
                id="fr-type"
                value={f.friendshipType}
                onChange={(e) => onChange({ ...gift, friendship: { ...f, friendshipType: e.target.value } })}
                className="mt-1 w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="fr-start" className="block text-sm font-medium">Friends Since</label>
              <input
                id="fr-start"
                type="date"
                value={f.startDate}
                onChange={(e) => onChange({ ...gift, friendship: { ...f, startDate: e.target.value } })}
                className="mt-1 w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="fr-pers" className="block text-sm font-medium">Duo Personality</label>
              <input
                id="fr-pers"
                value={f.personality}
                onChange={(e) => onChange({ ...gift, friendship: { ...f, personality: e.target.value } })}
                className="mt-1 w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold">Five Appreciation Exhibits</p>
            <div className="space-y-2">
              {f.appreciationNotes.map((note, idx) => (
                <input
                  key={idx}
                  value={note}
                  onChange={(e) => {
                    const next = [...f.appreciationNotes] as [string, string, string, string, string];
                    next[idx] = e.target.value;
                    onChange({ ...gift, friendship: { ...f, appreciationNotes: next } });
                  }}
                  className="w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2 text-sm"
                />
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold">Five Official Friendship Rules</p>
            <div className="space-y-2">
              {f.friendshipRules.map((rule, idx) => (
                <input
                  key={idx}
                  value={rule}
                  onChange={(e) => {
                    const next = [...f.friendshipRules] as [string, string, string, string, string];
                    next[idx] = e.target.value;
                    onChange({ ...gift, friendship: { ...f, friendshipRules: next } });
                  }}
                  className="w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2 text-sm"
                />
              ))}
            </div>
          </div>
        </div>
      );
    }

    case 'anniversary': {
      const a = gift.anniversary!;
      return (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="anniv-date" className="block text-sm font-medium">Anniversary Date</label>
              <input
                id="anniv-date"
                type="date"
                value={a.anniversaryDate}
                onChange={(e) => onChange({ ...gift, anniversary: { ...a, anniversaryDate: e.target.value } })}
                className="mt-1 w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="anniv-meet" className="block text-sm font-medium">First Meeting / Relationship Start</label>
              <input
                id="anniv-meet"
                type="date"
                value={a.firstMeetingDate}
                onChange={(e) => onChange({ ...gift, anniversary: { ...a, firstMeetingDate: e.target.value } })}
                className="mt-1 w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="anniv-arrow" className="block text-sm font-medium">
              Custom Message on Heart Arrow
            </label>
            <input
              id="anniv-arrow"
              maxLength={120}
              value={a.arrowMessage ?? ''}
              onChange={(e) => onChange({ ...gift, anniversary: { ...a, arrowMessage: e.target.value } })}
              placeholder="e.g. Every year with you feels brand new ♥"
              className="mt-1 w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold">Relationship Milestones</p>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...gift,
                    anniversary: {
                      ...a,
                      milestones: [
                        ...a.milestones,
                        { id: crypto.randomUUID(), date: a.anniversaryDate, title: '', description: '' },
                      ],
                    },
                  })
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-violet-brand"
              >
                <Plus className="h-3.5 w-3.5" /> Add Milestone
              </button>
            </div>
            <div className="mt-2 space-y-3">
              {a.milestones.map((m, i) => (
                <div key={m.id} className="grid grid-cols-1 gap-2 rounded-2xl border border-navy-950/10 bg-ivory p-3 sm:grid-cols-3">
                  <input
                    type="date"
                    value={m.date}
                    onChange={(e) => {
                      const next = a.milestones.map((item, idx) => (idx === i ? { ...item, date: e.target.value } : item));
                      onChange({ ...gift, anniversary: { ...a, milestones: next } });
                    }}
                    className="rounded-xl border border-navy-950/15 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    placeholder="Milestone title"
                    value={m.title}
                    onChange={(e) => {
                      const next = a.milestones.map((item, idx) => (idx === i ? { ...item, title: e.target.value } : item));
                      onChange({ ...gift, anniversary: { ...a, milestones: next } });
                    }}
                    className="rounded-xl border border-navy-950/15 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    placeholder="Short story..."
                    value={m.description}
                    onChange={(e) => {
                      const next = a.milestones.map((item, idx) =>
                        idx === i ? { ...item, description: e.target.value } : item,
                      );
                      onChange({ ...gift, anniversary: { ...a, milestones: next } });
                    }}
                    className="rounded-xl border border-navy-950/15 bg-white px-3 py-2 text-xs"
                  />
                </div>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="anniv-next" className="block text-sm font-medium">Note for Next Anniversary</label>
            <input
              id="anniv-next"
              value={a.nextAnniversaryNote}
              onChange={(e) => onChange({ ...gift, anniversary: { ...a, nextAnniversaryNote: e.target.value } })}
              className="mt-1 w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>
      );
    }

    case 'proposal': {
      const p = gift.proposal!;
      const SUGGESTED = [
        'Will you keep writing every tomorrow with me?',
        'Will you be my forever partner in every season?',
        'May I hold your hand through every adventure ahead?',
      ];
      return (
        <div className="space-y-4">
          <div>
            <label htmlFor="prop-arrow" className="block text-sm font-medium">
              Custom Message on Heart Arrow (Shown When Arrow Hits)
            </label>
            <input
              id="prop-arrow"
              maxLength={120}
              value={p.arrowMessage ?? ''}
              onChange={(e) => onChange({ ...gift, proposal: { ...p, arrowMessage: e.target.value } })}
              placeholder="e.g. Straight to your heart ♥"
              className="mt-1 w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="prop-q" className="block text-sm font-medium">Custom Proposal Question</label>
            <input
              id="prop-q"
              value={p.proposalQuestion}
              onChange={(e) => onChange({ ...gift, proposal: { ...p, proposalQuestion: e.target.value } })}
              className="mt-1 w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2.5 text-sm"
            />
            <div className="mt-2 flex flex-wrap gap-2">
              {SUGGESTED.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => onChange({ ...gift, proposal: { ...p, proposalQuestion: s } })}
                  className="rounded-full border border-violet-brand/30 bg-ivory px-3 py-1 text-xs text-violet-brand hover:bg-violet-brand hover:text-white"
                >
                  Use: “{s}”
                </button>
              ))}
            </div>
          </div>
          <div>
            <label htmlFor="prop-final" className="block text-sm font-medium">Final Celebration Message</label>
            <input
              id="prop-final"
              value={p.finalMessage}
              onChange={(e) => onChange({ ...gift, proposal: { ...p, finalMessage: e.target.value } })}
              className="mt-1 w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>
      );
    }

    case 'apology': {
      const ap = gift.apology!;
      return (
        <div className="space-y-4">
          <div>
            <label htmlFor="ap-q" className="block text-sm font-medium">Gentle Question for Them</label>
            <input
              id="ap-q"
              value={ap.personalQuestion}
              onChange={(e) => onChange({ ...gift, apology: { ...ap, personalQuestion: e.target.value } })}
              className="mt-1 w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="ap-promise" className="block text-sm font-medium">Closing Promise</label>
            <input
              id="ap-promise"
              value={ap.closingPromise}
              onChange={(e) => onChange({ ...gift, apology: { ...ap, closingPromise: e.target.value } })}
              className="mt-1 w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>
      );
    }

    case 'puzzle': {
      const pz = gift.puzzle!;
      return (
        <div className="space-y-4">
          <div>
            <p className="text-sm font-medium">Puzzle Difficulty</p>
            <div className="mt-2 flex gap-3">
              {(['3x3', '4x4'] as const).map((grid) => (
                <button
                  key={grid}
                  type="button"
                  onClick={() => onChange({ ...gift, puzzle: { ...pz, difficulty: grid } })}
                  className={`rounded-xl border px-5 py-2.5 text-sm font-semibold ${
                    pz.difficulty === grid
                      ? 'border-violet-brand bg-violet-brand text-white'
                      : 'border-navy-950/15 bg-white'
                  }`}
                >
                  {grid} Grid ({grid === '3x3' ? '9 tiles' : '16 tiles'})
                </button>
              ))}
            </div>
          </div>
          <div>
            <label htmlFor="pz-secret" className="block text-sm font-medium">Hidden Secret Message (Unlocked on Solve)</label>
            <textarea
              id="pz-secret"
              rows={3}
              value={pz.secretMessage}
              onChange={(e) => onChange({ ...gift, puzzle: { ...pz, secretMessage: e.target.value } })}
              className="mt-1 w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>
      );
    }

    case 'wedding': {
      const w = gift.wedding!;
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="wed-bride" className="block text-sm font-medium">Bride Name</label>
              <input
                id="wed-bride"
                value={w.brideName}
                onChange={(e) => onChange({ ...gift, wedding: { ...w, brideName: e.target.value } })}
                className="mt-1 w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="wed-groom" className="block text-sm font-medium">Groom Name</label>
              <input
                id="wed-groom"
                value={w.groomName}
                onChange={(e) => onChange({ ...gift, wedding: { ...w, groomName: e.target.value } })}
                className="mt-1 w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="wed-dt" className="block text-sm font-medium">Wedding Date & Time</label>
              <input
                id="wed-dt"
                type="datetime-local"
                value={w.weddingDateTime}
                onChange={(e) => onChange({ ...gift, wedding: { ...w, weddingDateTime: e.target.value } })}
                className="mt-1 w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="wed-theme" className="block text-sm font-medium">Invitation Theme</label>
              <select
                id="wed-theme"
                value={w.invitationTheme}
                onChange={(e) =>
                  onChange({
                    ...gift,
                    wedding: { ...w, invitationTheme: e.target.value as typeof w.invitationTheme },
                  })
                }
                className="mt-1 w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2.5 text-sm"
              >
                <option value="royal-ivory">Royal Ivory & Gold</option>
                <option value="midnight-gold">Midnight Velvet Gold</option>
                <option value="rose-marigold">Rose & Marigold</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="wed-venue" className="block text-sm font-medium">Venue Name</label>
              <input
                id="wed-venue"
                value={w.venueName}
                onChange={(e) => onChange({ ...gift, wedding: { ...w, venueName: e.target.value } })}
                className="mt-1 w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="wed-map" className="block text-sm font-medium">Google Maps Link</label>
              <input
                id="wed-map"
                type="url"
                value={w.mapUrl}
                onChange={(e) => onChange({ ...gift, wedding: { ...w, mapUrl: e.target.value } })}
                className="mt-1 w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
        </div>
      );
    }

    default: {
      const ex = gift.additional!;
      return (
        <div className="space-y-4">
          <div>
            <label htmlFor="ex-sub" className="block text-sm font-medium">Occasion Subtitle</label>
            <input
              id="ex-sub"
              value={ex.subtitle ?? ''}
              onChange={(e) => onChange({ ...gift, additional: { ...ex, subtitle: e.target.value } })}
              className="mt-1 w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2.5 text-sm"
            />
          </div>

          {gift.occasion === 'personal-quiz' && ex.quizQuestions && (
            <div className="space-y-3">
              <p className="text-sm font-semibold">Quiz Questions</p>
              {ex.quizQuestions.map((q, qi) => (
                <div key={q.id} className="space-y-2 rounded-2xl border border-navy-950/10 bg-ivory p-4">
                  <input
                    value={q.question}
                    onChange={(e) => {
                      const next = ex.quizQuestions!.map((item, idx) =>
                        idx === qi ? { ...item, question: e.target.value } : item,
                      );
                      onChange({ ...gift, additional: { ...ex, quizQuestions: next } });
                    }}
                    placeholder={`Question #${qi + 1}`}
                    className="w-full rounded-xl border border-navy-950/15 bg-white px-3 py-2 text-sm font-medium"
                  />
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {q.options.map((opt, oi) => (
                      <input
                        key={oi}
                        value={opt}
                        onChange={(e) => {
                          const nextOpts = [...q.options] as [string, string, string];
                          nextOpts[oi] = e.target.value;
                          const next = ex.quizQuestions!.map((item, idx) =>
                            idx === qi ? { ...item, options: nextOpts } : item,
                          );
                          onChange({ ...gift, additional: { ...ex, quizQuestions: next } });
                        }}
                        className="rounded-xl border border-navy-950/15 bg-white px-3 py-1.5 text-xs"
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {gift.occasion !== 'personal-quiz' && (
            <div>
              <p className="mb-2 text-sm font-semibold">Highlight Cards / Tribute Notes</p>
              <div className="space-y-2">
                {ex.highlightPoints.map((pt, idx) => (
                  <input
                    key={idx}
                    value={pt}
                    onChange={(e) => {
                      const next = ex.highlightPoints.map((item, i) => (i === idx ? e.target.value : item));
                      onChange({ ...gift, additional: { ...ex, highlightPoints: next } });
                    }}
                    className="w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2 text-sm"
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      );
    }
  }
}
