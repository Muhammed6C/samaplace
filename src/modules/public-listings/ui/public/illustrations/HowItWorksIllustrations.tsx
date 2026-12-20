export function SearchSpaceIllustration() {
  return (
    <svg viewBox="0 0 260 156" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className="h-auto w-full">
      <defs>
        <pattern id="hiw-grid-1" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#DCE9FA" strokeWidth="1" />
        </pattern>
        <filter id="hiw-sh-1" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#0B3D91" floodOpacity="0.1" />
        </filter>
      </defs>
      <rect width="260" height="156" rx="18" fill="#F6FAFF" />
      <rect width="260" height="156" rx="18" fill="url(#hiw-grid-1)" />

      {/* Stylized map card */}
      <g filter="url(#hiw-sh-1)">
        <rect x="28" y="28" width="166" height="102" rx="16" fill="#FFFFFF" stroke="#E4EEF9" strokeWidth="1.5" />
      </g>
      <path
        d="M44 68 C72 44, 118 106, 178 66"
        stroke="#1E7BE2"
        strokeWidth="1.8"
        strokeDasharray="4 5"
        fill="none"
        opacity="0.6"
        className="vitrine-dash-flow"
      />
      <rect x="44" y="42" width="60" height="8" rx="4" fill="#E6F2FE" />
      <rect x="44" y="56" width="40" height="6" rx="3" fill="#EDF4FC" />

      {/* Secondary map pin */}
      <g transform="translate(68 92)">
        <path d="M0 0 C-5 -6, -8 -11, -8 -15 A8 8 0 1 1 8 -15 C8 -11, 5 -6, 0 0 Z" fill="#85BCF6" />
        <circle cx="0" cy="-15" r="2.8" fill="#FFFFFF" />
      </g>

      {/* Active pulsing map pin */}
      <g transform="translate(154 88)">
        <circle cx="0" cy="-15" r="14" fill="#3BA7F2" fillOpacity="0.25" className="vitrine-pulse-ring" />
        <path d="M0 0 C-5 -6, -8 -11, -8 -15 A8 8 0 1 1 8 -15 C8 -11, 5 -6, 0 0 Z" fill="#0B3D91" />
        <circle cx="0" cy="-15" r="2.8" fill="#FFFFFF" />
      </g>

      {/* Floating filter pill */}
      <g transform="translate(136 18)">
        <g className="vitrine-float-slow">
          <g filter="url(#hiw-sh-1)">
            <rect width="96" height="28" rx="14" fill="#FFFFFF" stroke="#E4EEF9" />
          </g>
          <circle cx="16" cy="14" r="6" fill="#E6F2FE" />
          <circle cx="16" cy="14" r="2.5" fill="#0B3D91" />
          <rect x="28" y="11" width="54" height="6" rx="3" fill="#B5D3F6" />
        </g>
      </g>

      {/* Magnifying glass sweeping gently over map */}
      <g transform="translate(160 66)">
        <g filter="url(#hiw-sh-1)" className="vitrine-loupe-sweep">
          <circle cx="34" cy="34" r="30" fill="#FFFFFF" stroke="#0B3D91" strokeWidth="3.2" />
          <circle cx="34" cy="34" r="22" fill="#E8F3FE" />
          <path d="M22 39V28L34 21L46 28V39" stroke="#0B3D91" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="29" y="31" width="10" height="8" rx="1.5" fill="#7FE7D6" stroke="#0B3D91" strokeWidth="1.6" />
          <path d="M56 56L70 70" stroke="#0B3D91" strokeWidth="6" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}

export function CompareSpacesIllustration() {
  return (
    <svg viewBox="0 0 260 156" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className="h-auto w-full">
      <defs>
        <pattern id="hiw-grid-2" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#DCE9FA" strokeWidth="1" />
        </pattern>
        <filter id="hiw-sh-2" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#0B3D91" floodOpacity="0.1" />
        </filter>
      </defs>
      <rect width="260" height="156" rx="18" fill="#F6FAFF" />
      <rect width="260" height="156" rx="18" fill="url(#hiw-grid-2)" />

      {/* Back card left (fans out on hover/active) */}
      <g transform="translate(24 34)">
        <g transform="rotate(-5 50 50)" filter="url(#hiw-sh-2)" className="vitrine-hiw-card-left">
          <rect width="98" height="102" rx="14" fill="#FFFFFF" stroke="#E4EEF9" strokeWidth="1.5" />
          <rect x="10" y="10" width="78" height="40" rx="9" fill="#E6F2FE" />
          <rect x="26" y="24" width="46" height="20" rx="2" fill="#FFFFFF" stroke="#99C4F4" strokeWidth="1.6" />
          <path d="M22 24L49 14L76 24" stroke="#0B3D91" strokeWidth="1.8" strokeLinejoin="round" />
          <rect x="10" y="60" width="54" height="7" rx="3.5" fill="#CBDDF5" />
          <rect x="10" y="74" width="38" height="6" rx="3" fill="#E6F2FE" />
          <rect x="10" y="86" width="44" height="7" rx="3.5" fill="#99C4F4" />
        </g>
      </g>

      {/* Back card right (fans out on hover/active) */}
      <g transform="translate(138 30)">
        <g transform="rotate(5 50 50)" filter="url(#hiw-sh-2)" className="vitrine-hiw-card-right">
          <rect width="98" height="102" rx="14" fill="#FFFFFF" stroke="#E4EEF9" strokeWidth="1.5" />
          <rect x="10" y="10" width="78" height="40" rx="9" fill="#E8F8F4" />
          <rect x="30" y="18" width="38" height="26" rx="2" fill="#FFFFFF" stroke="#4FD3BE" strokeWidth="1.6" />
          <rect x="37" y="25" width="8" height="8" rx="1" fill="#B9F1E8" />
          <rect x="53" y="25" width="8" height="8" rx="1" fill="#B9F1E8" />
          <rect x="10" y="60" width="58" height="7" rx="3.5" fill="#CBDDF5" />
          <rect x="10" y="74" width="42" height="6" rx="3" fill="#E6F2FE" />
          <rect x="10" y="86" width="48" height="7" rx="3.5" fill="#7FE7D6" />
        </g>
      </g>

      {/* Center highlighted card (lifts on hover/active) */}
      <g transform="translate(76 20)">
        <g filter="url(#hiw-sh-2)" className="vitrine-hiw-card-center">
          <rect width="108" height="118" rx="16" fill="#FFFFFF" stroke="#0B3D91" strokeWidth="1.8" />
          <rect x="10" y="10" width="88" height="46" rx="10" fill="#E6F2FE" />
          <rect x="28" y="22" width="52" height="28" rx="2.5" fill="#FFFFFF" stroke="#0B3D91" strokeWidth="1.8" />
          <path d="M24 23L54 14L84 23" fill="#0B3D91" />
          <rect x="46" y="34" width="16" height="16" rx="2" fill="#7FE7D6" stroke="#0B3D91" strokeWidth="1.4" />
          <rect x="12" y="68" width="66" height="8" rx="4" fill="#1E2A3B" fillOpacity="0.82" />
          <rect x="12" y="82" width="44" height="6" rx="3" fill="#A9B8C8" />
          <rect x="12" y="96" width="52" height="9" rx="4.5" fill="#1E7BE2" />
          {/* Check badge with gentle pulse */}
          <g transform="translate(96 14)">
            <circle r="13" fill="#C9F3EA" stroke="#FFFFFF" strokeWidth="2.5" className="vitrine-icon-pulse" />
            <path d="M-5.5 0.3l3.6 3.6 7-7.2" stroke="#0B6E5F" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      </g>
    </svg>
  );
}

export function DirectContactIllustration() {
  return (
    <svg viewBox="0 0 260 156" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className="h-auto w-full">
      <defs>
        <pattern id="hiw-grid-3" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#DCE9FA" strokeWidth="1" />
        </pattern>
        <filter id="hiw-sh-3" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#0B3D91" floodOpacity="0.11" />
        </filter>
      </defs>
      <rect width="260" height="156" rx="18" fill="#F6FAFF" />
      <rect width="260" height="156" rx="18" fill="url(#hiw-grid-3)" />

      {/* Flowing curved direct link */}
      <path
        d="M94 82 C122 52, 148 52, 174 82"
        stroke="#1E7BE2"
        strokeWidth="2"
        strokeDasharray="5 5"
        fill="none"
        opacity="0.7"
        className="vitrine-dash-flow"
      />

      {/* Smartphone / WhatsApp bubble left */}
      <g transform="translate(34 24)">
        <g filter="url(#hiw-sh-3)" className="vitrine-float-slow">
          <rect width="68" height="108" rx="14" fill="#FFFFFF" stroke="#0B3D91" strokeWidth="2" />
          <rect x="22" y="8" width="24" height="4" rx="2" fill="#DCE9FA" />
          <rect x="9" y="22" width="50" height="20" rx="8" fill="#E6F2FE" />
          <rect x="14" y="29" width="32" height="5" rx="2.5" fill="#1E7BE2" fillOpacity="0.55" />
          <rect x="14" y="49" width="46" height="22" rx="8" fill="#C9F3EA" />
          <rect x="20" y="57" width="30" height="5" rx="2.5" fill="#0B6E5F" fillOpacity="0.7" />
          <circle cx="34" cy="90" r="10" fill="#0B3D91" />
          <path
            d="M31.4 87.2c.2-.2.6-.2.9 0l.9.9c.2.2.2.6 0 .9l-.5.5a5.8 5.8 0 0 0 2.3 2.3l.5-.5c.2-.2.6-.2.9 0l.9.9c.2.2.2.6 0 .9l-.4.4c-.5.5-1.3.6-1.9.2a9 9 0 0 1-3.7-3.7c-.4-.6-.3-1.4.2-1.9l.4-.4z"
            fill="#FFFFFF"
          />
        </g>
      </g>

      {/* Center direct badge */}
      <g transform="translate(112 40)">
        <g filter="url(#hiw-sh-3)" className="vitrine-icon-pulse">
          <circle cx="18" cy="18" r="18" fill="#C9F3EA" stroke="#FFFFFF" strokeWidth="3" />
          <path
            d="M12.5 18.5l3.5 3.5 7.5-7.8"
            stroke="#0B6E5F"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>

      {/* Owner key/shop card right */}
      <g transform="translate(160 36)">
        <g filter="url(#hiw-sh-3)" className="vitrine-float">
          <rect width="74" height="86" rx="14" fill="#FFFFFF" stroke="#E4EEF9" strokeWidth="1.6" />
          <circle cx="37" cy="30" r="16" fill="#E6F2FE" />
          {/* Key icon inside */}
          <circle cx="31" cy="35" r="5" stroke="#0B3D91" strokeWidth="2.1" />
          <path d="M35 31L44 22" stroke="#0B3D91" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M41 25L43.5 27.5" stroke="#0B3D91" strokeWidth="2.1" strokeLinecap="round" />
          <rect x="14" y="56" width="46" height="7" rx="3.5" fill="#1E2A3B" fillOpacity="0.82" />
          <rect x="20" y="68" width="34" height="6" rx="3" fill="#B3D4F8" />
        </g>
      </g>

      {/* Bottom floating pill */}
      <g transform="translate(92 122)">
        <g filter="url(#hiw-sh-3)">
          <rect width="98" height="22" rx="11" fill="#D5F6EE" />
          <text x="49" y="14.5" textAnchor="middle" fill="#0B6E5F" fontSize="9.5" fontWeight="700" fontFamily="'Plus Jakarta Sans', sans-serif">
            0 intermédiaire
          </text>
        </g>
      </g>
    </svg>
  );
}
