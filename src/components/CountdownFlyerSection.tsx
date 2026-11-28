import React, { useEffect, useRef, useState } from 'react';
import { Download, Share2 } from 'lucide-react';
import { getCampaignCountdown } from '../utils/countdownCampaign';

const BACKGROUND = '/assets/countdown-campaign-background.png';

export function CountdownFlyerSection() {
  const [countdown, setCountdown] = useState(getCampaignCountdown);
  const [ready, setReady] = useState<{ url: string; file: File; key: string } | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [notice, setNotice] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const key = `${countdown.date}-${countdown.number}-${countdown.label}`;
  const download = ready?.key === key ? ready : null;

  useEffect(() => {
    const refresh = () => setCountdown(getCampaignCountdown());
    const timer = window.setInterval(refresh, 15_000);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | undefined;
    setError('');
    const prepare = async () => {
      const image = new Image();
      image.src = BACKGROUND;
      await Promise.all([
        image.decode(),
        document.fonts.load('500 600px "Playfair Display"', countdown.number),
        document.fonts.load('400 46px "Plus Jakarta Sans"', countdown.label),
      ]);
      if (cancelled) return;
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) throw new Error('Image export is unavailable.');
      ctx.clearRect(0, 0, 1080, 1350);
      ctx.drawImage(image, 0, 0, 1080, 1350);
      // Fit by actual ink bounds, keeping one and two-digit numbers equally
      // prominent without colliding with the photographed hourglass.
      let size = 600;
      ctx.font = `500 ${size}px "Playfair Display"`;
      let bounds = ctx.measureText(countdown.number);
      const inkHeight = bounds.actualBoundingBoxAscent + bounds.actualBoundingBoxDescent;
      size *= Math.min(540 / bounds.width, 423 / inkHeight);
      ctx.font = `500 ${size}px "Playfair Display"`;
      bounds = ctx.measureText(countdown.number);
      ctx.fillStyle = '#780015';
      ctx.fillText(countdown.number, 333 - bounds.width / 2, 613 - bounds.actualBoundingBoxDescent);

      ctx.fillStyle = '#25221e';
      ctx.font = '400 44px "Plus Jakarta Sans"';
      ctx.textAlign = 'center';
      // Canvas letterSpacing is progressive enhancement; keep the label readable
      // in browsers that don't support it yet.
      if ('letterSpacing' in ctx) ctx.letterSpacing = '7px';
      ctx.fillText(countdown.label, 282, 686, 460);
      if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
      ctx.textAlign = 'start';

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(value => value ? resolve(value) : reject(new Error('Image export failed.')), 'image/png');
      });
      if (cancelled) return;
      objectUrl = URL.createObjectURL(blob);
      const file = new File([blob], `St-Cletus-Countdown-${countdown.date}.png`, { type: 'image/png' });
      setReady({ url: objectUrl, file, key });
    };
    prepare().catch(() => {
      if (!cancelled) setError('The flyer could not be prepared. Please try again.');
    });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [key, attempt]);

  const share = async () => {
    if (!download) return;
    try {
      await navigator.share({ files: [download.file], title: 'St. Cletus Choir Christmas Concert 2026' });
    } catch (reason) {
      if (!(reason instanceof Error && reason.name === 'AbortError')) {
        setNotice('Use Download today’s flyer to save the image and share it.');
      }
    }
  };

  return (
    <section id="countdown-flyer" aria-labelledby="countdown-flyer-title" className="countdown-campaign">
      <div className="countdown-campaign-layout">
        <div className="countdown-campaign-copy">
          <p className="countdown-campaign-eyebrow">The anticipation grows</p>
          <h2 id="countdown-flyer-title">A little closer.<br />Every day.</h2>
          <p>Share the joy as we count down to the St. Cletus Choir Christmas Concert.</p>
          <p>Download today’s flyer for your WhatsApp status, Instagram or Facebook. The countdown updates automatically each day in Cameroon time.</p>
          <div className="countdown-campaign-actions" aria-live="polite">
            {download ? <>
              <a className="countdown-download" href={download.url} download={download.file.name}>
                <Download size={18} aria-hidden="true" /> Download today’s flyer
              </a>
              {typeof navigator.canShare === 'function' && navigator.canShare({ files: [download.file] }) &&
                <button type="button" onClick={share}><Share2 size={18} aria-hidden="true" /> Share flyer</button>}
            </> : error ? <>
              <p role="alert">{error}</p>
              <button type="button" onClick={() => setAttempt(value => value + 1)}>Try again</button>
            </> : <p role="status">Preparing today’s flyer…</p>}
          </div>
          {notice && <p role="status">{notice}</p>}
          <p className="countdown-campaign-note">1080 × 1350 PNG · Ready to share · No registration needed</p>
        </div>
        <figure className="countdown-campaign-art">
          <canvas ref={canvasRef} width={1080} height={1350} role="img"
            aria-label={`St. Cletus Choir Christmas Concert 2026: ${countdown.number} ${countdown.label.toLowerCase()}. Sunday, 27 December 2026 at 1:00 PM, Christ the King Parish, Mankon, Nacho, Bamenda.`} />
        </figure>
      </div>
    </section>
  );
}
