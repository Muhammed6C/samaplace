export function ListingCategoryIllustration({
  category,
  className = 'h-full w-full',
}: {
  category?: string;
  className?: string;
}) {
  const normalized = (category ?? '').toLocaleLowerCase('fr');
  const isOffice = normalized.includes('bureau') || normalized.includes('office');
  const isWarehouse = normalized.includes('entrep') || normalized.includes('dépôt') || normalized.includes('stock');
  const isKiosk = normalized.includes('kiosque') || normalized.includes('étal') || normalized.includes('stand');

  const patternId = `sp-cat-grid-${isOffice ? 'off' : isWarehouse ? 'wh' : isKiosk ? 'ksk' : 'shop'}`;

  return (
    <svg
      viewBox="0 0 360 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={`${patternId}-bg`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EFF6FE" />
          <stop offset="100%" stopColor="#DCEBFD" />
        </linearGradient>
        <pattern id={patternId} width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#C6DDF6" strokeWidth="0.9" strokeOpacity="0.6" />
        </pattern>
        <filter id={`${patternId}-sh`} x="-15%" y="-15%" width="130%" height="140%">
          <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#0B3D91" floodOpacity="0.1" />
        </filter>
      </defs>

      <rect width="360" height="220" fill={`url(#${patternId}-bg)`} />
      <rect width="360" height="220" fill={`url(#${patternId})`} />

      {/* Ground line & soft shadow */}
      <ellipse cx="180" cy="184" rx="116" ry="11" fill="#0B3D91" fillOpacity="0.08" />

      {/* Decorative clouds / sky dots */}
      <circle cx="58" cy="48" r="22" fill="#FFFFFF" fillOpacity="0.6" />
      <circle cx="78" cy="52" r="14" fill="#FFFFFF" fillOpacity="0.55" />
      <circle cx="304" cy="44" r="16" fill="#FFFFFF" fillOpacity="0.55" />
      <circle cx="290" cy="52" r="11" fill="#B9F1E8" fillOpacity="0.65" />

      {isOffice ? (
        <g filter={`url(#${patternId}-sh)`}>
          {/* Main tower */}
          <rect x="116" y="42" width="128" height="142" rx="12" fill="#FFFFFF" stroke="#0B3D91" strokeWidth="2.2" />
          <rect x="128" y="30" width="104" height="14" rx="5" fill="#0B3D91" />
          {/* Side annex */}
          <rect x="78" y="96" width="38" height="88" rx="8" fill="#E6F2FE" stroke="#85BCF6" strokeWidth="2" />
          <rect x="244" y="108" width="38" height="76" rx="8" fill="#E6F2FE" stroke="#85BCF6" strokeWidth="2" />
          {/* Windows grid */}
          {[0, 1, 2].map((row) =>
            [0, 1, 2].map((col) => (
              <rect
                key={`${row}-${col}`}
                x={134 + col * 34}
                y={60 + row * 28}
                width="24"
                height="18"
                rx="4"
                fill={row === 1 && col === 1 ? '#7FE7D6' : '#DCEBFD'}
                stroke="#0B3D91"
                strokeWidth="1.4"
              />
            ))
          )}
          {/* Entrance */}
          <rect x="160" y="148" width="40" height="36" rx="6" fill="#0B3D91" />
          <rect x="168" y="156" width="10" height="28" rx="2" fill="#B9F1E8" />
          <rect x="182" y="156" width="10" height="28" rx="2" fill="#B9F1E8" />
        </g>
      ) : isWarehouse ? (
        <g filter={`url(#${patternId}-sh)`}>
          <path d="M68 184V92L180 48L292 92V184H68Z" fill="#FFFFFF" stroke="#0B3D91" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M58 95L180 44L302 95" stroke="#0B3D91" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          {/* Loading bay */}
          <rect x="114" y="114" width="132" height="70" rx="6" fill="#E6F2FE" stroke="#0B3D91" strokeWidth="2" />
          <line x1="114" y1="130" x2="246" y2="130" stroke="#85BCF6" strokeWidth="2" />
          <line x1="114" y1="146" x2="246" y2="146" stroke="#85BCF6" strokeWidth="2" />
          <line x1="114" y1="162" x2="246" y2="162" stroke="#85BCF6" strokeWidth="2" />
          {/* Boxes accent */}
          <rect x="128" y="156" width="26" height="28" rx="3" fill="#7FE7D6" stroke="#0B3D91" strokeWidth="1.6" />
          <rect x="160" y="144" width="32" height="40" rx="3" fill="#FFFFFF" stroke="#0B3D91" strokeWidth="1.6" />
        </g>
      ) : isKiosk ? (
        <g filter={`url(#${patternId}-sh)`}>
          <rect x="108" y="88" width="144" height="96" rx="10" fill="#FFFFFF" stroke="#0B3D91" strokeWidth="2.2" />
          {/* Striped awning */}
          <path d="M90 88L108 54H252L270 88H90Z" fill="#0B3D91" />
          <path d="M126 54L118 88H148L152 54H126Z" fill="#1E7BE2" />
          <path d="M180 54V88H210L206 54H180Z" fill="#1E7BE2" />
          {/* Service counter */}
          <rect x="124" y="106" width="112" height="44" rx="8" fill="#E6F2FE" stroke="#0B3D91" strokeWidth="1.8" />
          <rect x="98" y="146" width="164" height="10" rx="5" fill="#7FE7D6" stroke="#0B3D91" strokeWidth="1.8" />
        </g>
      ) : (
        /* Default commercial storefront */
        <g filter={`url(#${patternId}-sh)`}>
          <rect x="86" y="76" width="188" height="108" rx="12" fill="#FFFFFF" stroke="#0B3D91" strokeWidth="2.2" />
          {/* Awning */}
          <path d="M74 78L92 48H268L286 78H74Z" fill="#0B3D91" />
          <path d="M114 48L104 78H140L146 48H114Z" fill="#1F8ED9" />
          <path d="M180 48L178 78H214L210 48H180Z" fill="#1F8ED9" />
          <path d="M242 48L248 78H276L262 48H242Z" fill="#1F8ED9" />
          {/* Scallop edge */}
          <circle cx="92" cy="79" r="11" fill="#0B3D91" />
          <circle cx="122" cy="79" r="11" fill="#1F8ED9" />
          <circle cx="152" cy="79" r="11" fill="#0B3D91" />
          <circle cx="182" cy="79" r="11" fill="#1F8ED9" />
          <circle cx="212" cy="79" r="11" fill="#0B3D91" />
          <circle cx="242" cy="79" r="11" fill="#1F8ED9" />
          <circle cx="270" cy="79" r="11" fill="#0B3D91" />
          {/* Large display window */}
          <rect x="106" y="106" width="88" height="58" rx="8" fill="#E6F2FE" stroke="#0B3D91" strokeWidth="1.8" />
          <path d="M118 150L142 118" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity="0.85" />
          <path d="M134 152L152 128" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
          {/* Door */}
          <rect x="208" y="106" width="46" height="78" rx="6" fill="#B9F1E8" stroke="#0B3D91" strokeWidth="1.8" />
          <rect x="216" y="114" width="30" height="34" rx="4" fill="#FFFFFF" stroke="#0B6E5F" strokeWidth="1.4" />
          <circle cx="244" cy="158" r="3" fill="#0B3D91" />
          {/* Location badge floating top-right */}
          <g transform="translate(274 28)">
            <rect width="58" height="24" rx="12" fill="#FFFFFF" />
            <circle cx="14" cy="12" r="5" fill="#22B39C" />
            <rect x="24" y="9" width="24" height="6" rx="3" fill="#0B3D91" fillOpacity="0.22" />
          </g>
        </g>
      )}
    </svg>
  );
}
