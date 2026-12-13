import { useEffect, useState } from 'react';

const RAW_LOGO_PATH = '/assets/aistudio/Noventra_Global_AI_Technology_Logo_0cafd26a.png';

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Extracts the complete Noventra logo lockup (3D "N" mark, vertical divider,
 * glowing globe, "NOVENTRA TECHNOLOGIES", "GLOBAL AI TECHNOLOGY ECOSYSTEM",
 * and "Building the intelligence behind tomorrow.") with 100% transparent background
 * and dirty-blue / cyan-teal color matching to harmonize with the 3D scene.
 */
function extractTransparentFullLogo(img: HTMLImageElement): string {
  const sx = Math.round(img.naturalWidth * 0.055);
  const sy = Math.round(img.naturalHeight * 0.12);
  const sw = Math.round(img.naturalWidth * 0.89);
  const sh = Math.round(img.naturalHeight * 0.69);

  const canvas = document.createElement('canvas');
  canvas.width = sw;
  canvas.height = sh;
  const ctx = canvas.getContext('2d');
  if (!ctx) return RAW_LOGO_PATH;

  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
  const imageData = ctx.getImageData(0, 0, sw, sh);
  const data = imageData.data;

  const bgR = data[0];
  const bgG = data[1];
  const bgB = data[2];

  let minX = sw;
  let minY = sh;
  let maxX = 0;
  let maxY = 0;

  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      const idx = (y * sw + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      const dr = Math.max(0, r - bgR);
      const dg = Math.max(0, g - bgG);
      const db = Math.max(0, b - bgB);

      const signal = Math.max(dr, dg * 0.95, db);
      const alphaNorm = smoothstep(10, 44, signal);
      const alpha = Math.round(alphaNorm * 255);

      if (alpha <= 2) {
        data[idx] = 0;
        data[idx + 1] = 0;
        data[idx + 2] = 0;
        data[idx + 3] = 0;
        continue;
      }

      const invAlpha = 1 / Math.max(0.2, alphaNorm);
      const rawExcessR = Math.min(255, Math.round(dr * invAlpha));
      const rawExcessG = Math.min(255, Math.round(dg * invAlpha));
      const rawExcessB = Math.min(255, Math.round(db * invAlpha));

      const isWhiteText = r > 85 && b > 80 && Math.abs(r - b) < 44 && g - r < 52;

      let outR: number;
      let outG: number;
      let outB: number;

      if (isWhiteText) {
        const whiteLum = Math.min(255, Math.round(Math.max(r, g, b)));
        outR = whiteLum;
        outG = whiteLum;
        outB = whiteLum;
      } else {
        // Color-match the N ribbon, globe, and ecosystem label to the dirty-blue / cyan-teal palette (#2CC4C4 / #5AD2D6)
        const lum = Math.min(1, Math.max(rawExcessG, g) / 240);
        outR = Math.min(255, Math.round(rawExcessR * 0.42 + 44 * lum * 0.42));
        outG = Math.min(255, Math.round(rawExcessG * 0.8 + 205 * lum * 0.18));
        outB = Math.min(255, Math.round(rawExcessB * 0.52 + 225 * lum * 0.78));
      }

      data[idx] = outR;
      data[idx + 1] = outG;
      data[idx + 2] = outB;
      data[idx + 3] = alpha;

      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }

  ctx.putImageData(imageData, 0, 0);

  if (maxX <= minX || maxY <= minY) {
    return canvas.toDataURL('image/png');
  }

  const pad = 6;
  const tx = Math.max(0, minX - pad);
  const ty = Math.max(0, minY - pad);
  const tw = Math.min(sw - tx, maxX - minX + 1 + pad * 2);
  const th = Math.min(sh - ty, maxY - minY + 1 + pad * 2);

  const trimmed = document.createElement('canvas');
  trimmed.width = tw;
  trimmed.height = th;
  const tCtx = trimmed.getContext('2d');
  if (!tCtx) return canvas.toDataURL('image/png');

  tCtx.drawImage(canvas, tx, ty, tw, th, 0, 0, tw, th);
  return trimmed.toDataURL('image/png');
}

interface NoventraCornerLogoProps {
  className?: string;
}

export function NoventraCornerLogo({ className = '' }: NoventraCornerLogoProps) {
  const [processedSrc, setProcessedSrc] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      try {
        const dataUrl = extractTransparentFullLogo(img);
        setProcessedSrc(dataUrl);
      } catch {
        setProcessedSrc(null);
      }
    };
    img.src = RAW_LOGO_PATH;

    return () => {
      cancelled = true;
    };
  }, []);

  if (!processedSrc) {
    return (
      <span className="font-display text-sm font-semibold tracking-[0.18em] text-[#D2EEF2] whitespace-nowrap shrink-0">
        NOVENTRA
      </span>
    );
  }

  return (
    <img
      src={processedSrc}
      alt="Noventra Technologies — Global AI Technology Ecosystem"
      className={`h-auto w-[142px] sm:w-[164px] lg:w-[184px] shrink-0 select-none drop-shadow-[0_2px_12px_rgba(3,24,32,0.85)] ${className}`}
    />
  );
}
