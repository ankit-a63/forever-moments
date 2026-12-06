import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, ExternalLink, MessageCircle, Plus, QrCode, Share2 } from 'lucide-react';
import { ModalDialog } from './ModalDialog';
import type { PublishResult } from '@/services/giftService';
import { formatReadableDate } from '@/utils/dates';

interface ShareModalProps {
  open: boolean;
  onClose: () => void;
  onCreateAnother?: () => void;
  result: PublishResult | null;
  recipientName: string;
  occasionTitle: string;
}

export function ShareModal({ open, onClose, onCreateAnother, result, recipientName, occasionTitle }: ShareModalProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!result?.shareUrl || !open) return;
    if (result.shareUrl.length > 2300) {
      setQrDataUrl('');
      return;
    }
    QRCode.toDataURL(result.shareUrl, {
      width: 240,
      margin: 2,
      color: { dark: '#0B1021', light: '#FAF6F0' },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [result?.shareUrl, open]);

  if (!result) return null;

  const shareText = `I made a personalized ${occasionTitle} surprise for you${
    recipientName ? `, ${recipientName}` : ''
  } on Forever Moments! Open it here: ${result.shareUrl}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result.shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Forever Moments — ${occasionTitle}`,
          text: shareText,
          url: result.shareUrl,
        });
      } catch {
        // User canceled share sheet
      }
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Your Surprise Link Is Ready"
      subtitle={`Valid until ${formatReadableDate(result.expiresAt)}`}
    >
      <div className="space-y-5">
        {result.mode === 'local' && (
          <div className="flex items-start gap-3 rounded-xl border border-emerald-300 bg-emerald-50 p-3.5 text-xs text-emerald-950">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
            <div>
              <p className="font-semibold">Portable Cross-Device Link Ready (Works on Any Phone)</p>
              <p className="mt-0.5 text-emerald-900/85">
                {result.warning ||
                  'Your surprise details, music, and compact memories are packed directly inside this link so it opens on WhatsApp & any mobile browser on Vercel.'}
              </p>
            </div>
          </div>
        )}

        <div className="rounded-2xl border border-navy-950/10 bg-ivory p-4">
          <label htmlFor="share-link-input" className="block text-xs font-semibold uppercase tracking-wider text-violet-brand">
            Private Recipient Link
          </label>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <input
              id="share-link-input"
              readOnly
              value={result.shareUrl}
              className="w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2.5 text-sm text-navy-950"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-navy-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col items-center justify-center rounded-2xl border border-navy-950/10 bg-ivory p-4 text-center">
            {qrDataUrl ? (
              <img src={qrDataUrl} alt="QR code for private gift link" className="h-40 w-40 rounded-xl shadow-sm" />
            ) : (
              <div className="flex flex-col items-center py-4 text-navy-800/70">
                <QrCode className="h-12 w-12 text-navy-800/35" />
                {result.shareUrl.length > 2300 && (
                  <p className="mt-2 max-w-[170px] text-[11px] leading-snug">
                    Photos are embedded in this link — tap <strong>Share via WhatsApp</strong> or <strong>Copy</strong>!
                  </p>
                )}
              </div>
            )}
            <p className="mt-2 text-xs font-medium text-navy-800/70">Scan or send directly</p>
          </div>

          <div className="flex flex-col justify-center gap-2.5">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1F9D55] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#198749]"
            >
              <MessageCircle className="h-4 w-4" />
              Share via WhatsApp
            </a>

            {typeof navigator !== 'undefined' && 'share' in navigator && (
              <button
                type="button"
                onClick={handleNativeShare}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-navy-950/15 bg-white px-4 py-3 text-sm font-semibold text-navy-950 transition hover:bg-ivory"
              >
                <Share2 className="h-4 w-4 text-violet-brand" />
                Share to Instagram / Apps
              </button>
            )}

            <a
              href={result.shareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="fm-cta-pink inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white transition"
            >
              <ExternalLink className="h-4 w-4" />
              Open Your Created Page Now →
            </a>

            {onCreateAnother && (
              <button
                type="button"
                onClick={onCreateAnother}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#ED185F]/35 bg-[#FCEBF1]/60 px-4 py-2.5 text-xs font-bold text-[#ED185F] transition hover:bg-[#FCEBF1]"
              >
                <Plus className="h-3.5 w-3.5" />
                Create Another New Surprise (+ Naya Banayein)
              </button>
            )}
          </div>
        </div>
      </div>
    </ModalDialog>
  );
}
