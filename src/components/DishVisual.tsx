import { useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';

interface DishVisualProps {
  imageUrl?: string;
  visualKey: string;
  alt: string;
  className?: string;
}

function CulinaryIllustration({
  visualKey,
  alt,
}: {
  visualKey: string;
  alt: string;
}) {
  const key = visualKey.toLowerCase();

  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#231914] via-[#181412] to-[#2C1C12]"
      role="img"
      aria-label={alt}
    >
      <svg
        viewBox="0 0 320 240"
        className="h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id={`glow-${key}`} cx="50%" cy="48%" r="55%">
            <stop offset="0%" stopColor="#D4A017" stopOpacity="0.28" />
            <stop offset="65%" stopColor="#402819" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#151515" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`rim-${key}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E6BA45" />
            <stop offset="100%" stopColor="#9A7009" />
          </linearGradient>
        </defs>

        <rect width="320" height="240" fill="none" />
        <circle cx="160" cy="120" r="105" fill={`url(#glow-${key})`} />

        {/* Outer Stoneware Plate */}
        <circle
          cx="160"
          cy="122"
          r="78"
          fill="#1D1714"
          stroke={`url(#rim-${key})`}
          strokeWidth="1.5"
          strokeOpacity="0.65"
        />
        <circle
          cx="160"
          cy="122"
          r="66"
          fill="#261D18"
          stroke="#402819"
          strokeWidth="1"
        />

        {(key === 'biryani' || key === 'indian' || key === 'mughlai') && (
          <g>
            {/* Copper Handi / Curry Bowl */}
            <ellipse cx="160" cy="126" rx="48" ry="38" fill="#8C4A22" />
            <ellipse cx="160" cy="118" rx="46" ry="32" fill="#C97B38" />
            <ellipse
              cx="160"
              cy="116"
              rx="41"
              ry="27"
              fill={key === 'biryani' ? '#E4A83B' : '#B84A24'}
            />
            {key === 'biryani' ? (
              <g fill="#FFF8E7" opacity="0.85">
                <ellipse cx="144" cy="110" rx="5" ry="2" transform="rotate(-18 144 110)" />
                <ellipse cx="164" cy="105" rx="6" ry="2" transform="rotate(22 164 105)" />
                <ellipse cx="176" cy="118" rx="5" ry="2" transform="rotate(-12 176 118)" />
                <ellipse cx="152" cy="124" rx="5" ry="2" transform="rotate(15 152 124)" />
                <circle cx="159" cy="114" r="5" fill="#2F7D32" />
                <circle cx="167" cy="117" r="4" fill="#3B943F" />
              </g>
            ) : (
              <g>
                <path
                  d="M142 114 Q160 104 178 118"
                  fill="none"
                  stroke="#FFF8E7"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  opacity="0.75"
                />
                <circle cx="150" cy="118" r="7" fill="#D4743B" />
                <circle cx="170" cy="114" r="6" fill="#D4743B" />
                <circle cx="160" cy="122" r="3" fill="#4CAF50" />
              </g>
            )}
          </g>
        )}

        {key === 'pizza' && (
          <g>
            <circle cx="160" cy="122" r="56" fill="#C68642" />
            <circle cx="160" cy="122" r="47" fill="#C93B2B" />
            <circle cx="142" cy="108" r="9" fill="#FFF8E7" opacity="0.92" />
            <circle cx="175" cy="110" r="8" fill="#FFF8E7" opacity="0.92" />
            <circle cx="150" cy="136" r="9" fill="#FFF8E7" opacity="0.92" />
            <circle cx="176" cy="134" r="8" fill="#FFF8E7" opacity="0.92" />
            <ellipse cx="160" cy="121" rx="7" ry="4" fill="#2E7D32" transform="rotate(-25 160 121)" />
            <ellipse cx="148" cy="122" rx="6" ry="3" fill="#2E7D32" transform="rotate(20 148 122)" />
            <line x1="160" y1="66" x2="160" y2="178" stroke="#402819" strokeWidth="1" opacity="0.35" />
            <line x1="104" y1="122" x2="216" y2="122" stroke="#402819" strokeWidth="1" opacity="0.35" />
          </g>
        )}

        {(key === 'burgers' || key === 'fastfood') && (
          <g>
            <path d="M114 114 C114 82 206 82 206 114 Z" fill="#D48B3B" />
            <ellipse cx="142" cy="96" rx="3" ry="1.6" fill="#FFF8E7" />
            <ellipse cx="162" cy="92" rx="3" ry="1.6" fill="#FFF8E7" />
            <ellipse cx="180" cy="98" rx="3" ry="1.6" fill="#FFF8E7" />
            <path d="M112 117 Q136 125 160 117 T208 117" fill="none" stroke="#4CAF50" strokeWidth="5" strokeLinecap="round" />
            <rect x="115" y="122" width="90" height="12" rx="5" fill="#5A2D1B" />
            <path d="M122 122 L145 134 L168 122 L192 132 L202 122 Z" fill="#F4B41A" />
            <rect x="114" y="136" width="92" height="16" rx="7" fill="#C97D32" />
          </g>
        )}

        {key === 'southindian' && (
          <g>
            {/* Golden Masala Dosa Cylinder */}
            <path
              d="M110 144 L196 86 L216 110 L128 162 Z"
              fill="#D89838"
              stroke="#B5741E"
              strokeWidth="1.5"
            />
            <ellipse cx="119" cy="153" rx="12" ry="9" fill="#6F3E17" />
            <circle cx="195" cy="145" r="14" fill="#FFF8E7" stroke="#D4A017" strokeWidth="1.5" />
            <circle cx="164" cy="156" r="12" fill="#D85B2A" stroke="#D4A017" strokeWidth="1.5" />
            <circle cx="130" cy="100" r="12" fill="#3B8C3F" stroke="#D4A017" strokeWidth="1.5" />
          </g>
        )}

        {key === 'chinese' && (
          <g>
            <path d="M114 114 C114 160 206 160 206 114 Z" fill="#151515" stroke="#D4A017" strokeWidth="1.5" />
            <ellipse cx="160" cy="114" rx="46" ry="12" fill="#D8A958" />
            <path d="M132 112 Q160 100 188 112" fill="none" stroke="#B84A24" strokeWidth="2.5" />
            <line x1="168" y1="68" x2="212" y2="108" stroke="#FFF8E7" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="180" y1="64" x2="216" y2="104" stroke="#D4A017" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}

        {(key === 'desserts' || key === 'beverages' || key === 'snacks' || key === 'thali') && (
          <g>
            {key === 'beverages' ? (
              <g>
                <path d="M134 90 L142 158 L178 158 L186 90 Z" fill="#A65E2E" stroke="#D4A017" strokeWidth="1.5" />
                <ellipse cx="160" cy="90" rx="26" ry="7" fill="#FFF8E7" />
                <circle cx="160" cy="90" r="3" fill="#D4A017" />
                <path d="M148 76 Q152 66 148 58 M164 74 Q168 64 164 56" fill="none" stroke="#FFF8E7" strokeWidth="1.8" opacity="0.55" strokeLinecap="round" />
              </g>
            ) : key === 'thali' ? (
              <g>
                <circle cx="160" cy="122" r="56" fill="#C9A23F" opacity="0.92" />
                <circle cx="160" cy="122" r="50" fill="#2A1D16" />
                <circle cx="136" cy="100" r="13" fill="#C9582B" stroke="#D4A017" strokeWidth="1.5" />
                <circle cx="160" cy="94" r="13" fill="#E3B23C" stroke="#D4A017" strokeWidth="1.5" />
                <circle cx="184" cy="100" r="13" fill="#3B2518" stroke="#D4A017" strokeWidth="1.5" />
                <ellipse cx="160" cy="134" rx="26" ry="15" fill="#FFF8E7" opacity="0.9" />
                <circle cx="128" cy="132" r="11" fill="#8C4A22" stroke="#D4A017" strokeWidth="1.5" />
                <circle cx="192" cy="132" r="11" fill="#FFF8E7" stroke="#D4A017" strokeWidth="1.5" />
              </g>
            ) : key === 'snacks' ? (
              <g>
                <polygon points="152,82 118,144 176,144" fill="#D89838" stroke="#9E621B" strokeWidth="1.5" />
                <polygon points="178,94 148,150 204,150" fill="#C88428" stroke="#8C5414" strokeWidth="1.5" />
                <circle cx="126" cy="146" r="12" fill="#2E7D32" stroke="#D4A017" strokeWidth="1" />
              </g>
            ) : (
              <g>
                <ellipse cx="160" cy="130" rx="44" ry="26" fill="#402819" stroke="#D4A017" strokeWidth="1.5" />
                <circle cx="144" cy="124" r="13" fill="#8B3A1A" />
                <circle cx="174" cy="124" r="13" fill="#9E431E" />
                <circle cx="159" cy="112" r="12" fill="#A64B22" />
                <circle cx="159" cy="109" r="3" fill="#7CB342" />
                <circle cx="144" cy="120" r="2.5" fill="#FFF8E7" opacity="0.7" />
              </g>
            )}
          </g>
        )}
      </svg>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#151515]/80 to-transparent" />
    </div>
  );
}

export function DishVisual({
  imageUrl,
  visualKey,
  alt,
  className = '',
}: DishVisualProps) {
  const [failed, setFailed] = useState(false);

  if (imageUrl && !failed) {
    return (
      <div className={`relative overflow-hidden bg-[#1D1714] ${className}`}>
        <img
          src={imageUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#1D1714] ${className}`}>
      {failed ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#261A14] to-[#151515] p-4 text-center">
          <UtensilsCrossed className="h-8 w-8 text-[#D4A017]" />
          <span className="text-xs font-medium text-[#FFF8E7]/80">{alt}</span>
        </div>
      ) : (
        <CulinaryIllustration visualKey={visualKey} alt={alt} />
      )}
    </div>
  );
}
