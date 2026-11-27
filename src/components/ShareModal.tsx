import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, ExternalLink, MessageCircle, QrCode, Share2, ShieldAlert } from 'lucide-react';
import { ModalDialog } from './ModalDialog';
import type { PublishResult } from '@/services/giftService';
import { formatReadableDate } from '@/utils/dates';

interface ShareModalProps {
  open: boolean;
  onClose: () => void;
  result: PublishResult | null;
  recipientName: string;
  occasionTitle: string;
}

export function ShareModal({ open, onClose, result, recipientName, occasionTitle }: ShareModalProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!result?.shareUrl || !open) return;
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
          <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <div>
              <p className="font-semibold">Local Development Mode (This Browser Only)</p>
              <p className="mt-0.5 text-amber-900/85">
                Supabase credentials are not configured yet, so this link is stored in your local browser and can
                only be opened on this device. Connect Supabase in <code>.env</code> for real cross-device links.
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
              <QrCode className="h-16 w-16 text-navy-800/40" />
            )}
            <p className="mt-2 text-xs font-medium text-navy-800/70">Scan to open on mobile</p>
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
              href={`/s/${result.shareCode}`}
              target="_blank"
              rel="noopener noreferrer"
              className="fm-cta-pink inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white transition"
            >
              <ExternalLink className="h-4 w-4" />
              Open Your Created Page Now →
            </a>
          </div>
        </div>
      </div>
    </ModalDialog>
  );
}
