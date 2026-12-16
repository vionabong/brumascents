import React, { useEffect, useState } from 'react';
import { VesselTone } from '../types/bruma';

/**
 * Transparent Bruma calligraphic "B" logo extracted cleanly from user attachment.
 */
export const BrumaInkLogo: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span
        className={`inline-flex items-center justify-center font-script text-2xl text-[#141612] ${className}`}
      >
        B
      </span>
    );
  }

  return (
    <img
      src="/assets/bruma-logo-transparent.png"
      alt="Logo Bruma"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-contain select-none ${className}`}
    />
  );
};

export const VintageStar: React.FC<{ className?: string; outline?: boolean }> = ({
  className = 'w-4 h-4',
  outline = false,
}) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      d="M12 1L14.6 9.4L23 12L14.6 14.6L12 23L9.4 14.6L1 12L9.4 9.4L12 1Z"
      fill={outline ? 'none' : 'currentColor'}
      stroke={outline ? 'currentColor' : 'none'}
      strokeWidth={outline ? '1.3' : undefined}
    />
  </svg>
);

export const VintageAsterisk: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
    <path
      d="M12 2V22M3.3 7L20.7 17M20.7 7L3.3 17"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);

const TONE_BG: Record<VesselTone, string> = {
  obsidian: 'from-[#dfe3d8] to-[#cfd5c6]',
  mauve: 'from-[#eadde1] to-[#dcc8cf]',
  moss: 'from-[#e3e6d9] to-[#d0d5c1]',
  blush: 'from-[#f0e3df] to-[#e4cfc9]',
  charcoal: 'from-[#e2e1dd] to-[#cfcdc7]',
  hampers: 'from-[#e7e2d9] to-[#d8d0c3]',
};

interface CandlePhotoCardProps {
  imageUrl?: string;
  tone: VesselTone;
  title: string;
  customLabel?: string;
  className?: string;
}

/**
 * Displays realistic consistent candle product photography with CSS fallback & optional live custom label preview.
 */
export const CandleVesselArt: React.FC<CandlePhotoCardProps> = ({
  imageUrl,
  tone,
  title,
  customLabel,
  className = 'w-full h-full',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [imageUrl]);

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${TONE_BG[tone]} flex items-center justify-center ${className}`}
    >
      {imageUrl && !imgFailed ? (
        <img
          src={imageUrl}
          alt={`Lilin aromaterapi Bruma varian ${title}`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300"
        />
      ) : (
        <div className="flex flex-col items-center justify-center gap-2 p-6 text-center text-[#141612]/70">
          <BrumaInkLogo className="w-10 h-10" />
          <span className="text-xs font-medium">{title}</span>
        </div>
      )}

      {customLabel?.trim() && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center px-3">
          <span className="rounded bg-[#efece6]/95 px-3 py-1 font-mono-stamp text-[11px] font-semibold text-[#141612] shadow-sm border border-[#141612]/15 truncate max-w-[90%]">
            {customLabel.trim()}
          </span>
        </div>
      )}
    </div>
  );
};
