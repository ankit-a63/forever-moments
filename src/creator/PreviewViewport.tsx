import { useEffect, useState } from 'react';
import { ArrowLeft, Maximize2, Minimize2, Monitor, RotateCcw, Smartphone } from 'lucide-react';
import type { GiftPayload } from '@/types/gift';
import { ExperienceRenderer } from '@/templates/ExperienceRenderer';
import { audioEngine } from '@/music/audioEngine';

interface PreviewViewportProps {
  gift: GiftPayload;
  onBackToEditor: () => void;
  onJumpToStep?: (stepIndex: number) => void;
}

export function PreviewViewport({ gift, onBackToEditor, onJumpToStep }: PreviewViewportProps) {
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [fullscreen, setFullscreen] = useState(true);
  const [instanceKey, setInstanceKey] = useState(0);

  useEffect(() => {
    return () => {
      audioEngine.stop(false);
    };
  }, []);

  return (
    <div className={fullscreen ? 'fixed inset-0 z-50 flex flex-col bg-[#151424]' : 'space-y-4'}>
      {/* Compact Preview Toolbar */}
      <div
        className={`flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-b border-[#D8B467]/30 bg-[#151424] px-4 py-2.5 text-white shadow-md ${
          fullscreen ? '' : 'rounded-2xl border'
        }`}
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              audioEngine.stop(true);
              onBackToEditor();
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold hover:bg-white/25"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Editor
          </button>

          {onJumpToStep && (
            <button
              type="button"
              onClick={() => onJumpToStep(2)}
              className="hidden rounded-full border border-white/15 px-3 py-1.5 text-xs hover:bg-white/10 sm:inline-flex"
            >
              Edit Details
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-full border border-white/15 bg-[#1E1A30] p-0.5">
            <button
              type="button"
              onClick={() => setDevice('desktop')}
              aria-label="Desktop preview"
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${
                device === 'desktop' ? 'bg-[#ED185F] text-white' : 'text-white/80'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" />
              Desktop
            </button>
            <button
              type="button"
              onClick={() => setDevice('mobile')}
              aria-label="Mobile preview"
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${
                device === 'mobile' ? 'bg-[#ED185F] text-white' : 'text-white/80'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              Mobile
            </button>
          </div>

          <button
            type="button"
            onClick={() => setInstanceKey((k) => k + 1)}
            className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 text-xs font-medium hover:bg-white/10"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restart
          </button>

          <button
            type="button"
            onClick={() => setFullscreen((f) => !f)}
            aria-label={fullscreen ? 'Exit fullscreen preview' : 'Enter fullscreen preview'}
            className="inline-flex items-center gap-1 rounded-full border border-[#F2DFB1]/45 px-3 py-1.5 text-xs font-medium text-[#F2DFB1] hover:bg-white/10"
          >
            {fullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            {fullscreen ? 'Window' : 'Fullscreen'}
          </button>
        </div>
      </div>

      {/* Scrollable Viewport (min-h-0 prevents flex clipping so entire page is visible) */}
      <div className={fullscreen ? 'flex-1 min-h-0 overflow-y-auto' : 'flex justify-center'}>
        <div
          key={instanceKey}
          className={
            device === 'mobile'
              ? 'mx-auto my-4 w-full max-w-[400px] overflow-x-hidden rounded-[2.2rem] border-[6px] border-[#181728] shadow-2xl'
              : fullscreen
                ? 'w-full min-h-full'
                : 'w-full overflow-hidden rounded-3xl border border-[#181728]/15 shadow-editorial'
          }
        >
          <ExperienceRenderer gift={gift} isPreview />
        </div>
      </div>
    </div>
  );
}
