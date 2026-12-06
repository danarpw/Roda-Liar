import { useState } from 'react';

interface MotorVisualProps {
  imageUrl: string;
  alt: string;
  category?: string;
  className?: string;
}

export function MotorVisual({
  imageUrl,
  alt,
  category = 'Motor',
  className = '',
}: MotorVisualProps) {
  const [imgError, setImgError] = useState(false);

  if (imageUrl === 'svg-manual' || imgError || !imageUrl) {
    return (
      <div
        className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-surface-muted text-on-surface ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          viewBox="0 0 400 300"
          className="h-full w-full max-h-[260px] p-6"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect x="24" y="252" width="352" height="1.5" fill="#181818" fillOpacity="0.18" />
          <circle cx="108" cy="202" r="46" stroke="#181818" strokeWidth="6" />
          <circle cx="108" cy="202" r="24" stroke="#181818" strokeWidth="2.5" strokeDasharray="4 4" />
          <circle cx="108" cy="202" r="7" fill="#181818" />
          <circle cx="294" cy="202" r="46" stroke="#181818" strokeWidth="6" />
          <circle cx="294" cy="202" r="24" stroke="#181818" strokeWidth="2.5" strokeDasharray="4 4" />
          <circle cx="294" cy="202" r="7" fill="#181818" />
          <path
            d="M108 202 L152 146 L236 146 L278 198 M152 146 L176 112 L248 112 L262 140"
            stroke="#181818"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M114 134 C144 128 192 128 214 138 L224 150 L118 150 Z"
            fill="#181818"
          />
          <path
            d="M242 96 L272 198 M234 94 L256 90"
            stroke="#181818"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M254 114 L276 114 L272 126 L258 126 Z"
            fill="#181818"
          />
          <rect x="172" y="156" width="54" height="36" rx="8" fill="#181818" fillOpacity="0.88" />
          <path d="M108 202 L180 202" stroke="#181818" strokeWidth="4" strokeLinecap="round" />
        </svg>
        <span className="absolute bottom-3 right-3 text-[11px] font-semibold tracking-wide text-ink-soft">
          {category} · Ilustrasi Unit
        </span>
      </div>
    );
  }

  return (
    <img
      src={imageUrl}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={`h-full w-full object-cover ${className}`}
    />
  );
}
