export function ContactSupportIllustration() {
  return (
    <svg
      viewBox="0 0 480 280"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="h-auto w-full max-w-[480px] overflow-visible"
    >
      <defs>
        <linearGradient id="c3d-bg-sky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F5F9FF" />
          <stop offset="100%" stopColor="#E6F1FE" />
        </linearGradient>
        <linearGradient id="c3d-desk" x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0%" stopColor="#1E4288" />
          <stop offset="55%" stopColor="#0E2C66" />
          <stop offset="100%" stopColor="#173A7D" />
        </linearGradient>
        <linearGradient id="c3d-shirt" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#153B82" />
          <stop offset="100%" stopColor="#0A2352" />
        </linearGradient>
        <linearGradient id="c3d-skin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#B8744F" />
          <stop offset="100%" stopColor="#8D5132" />
        </linearGradient>
        <linearGradient id="c3d-tile" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1B56BD" />
          <stop offset="100%" stopColor="#0B3D91" />
        </linearGradient>
        <linearGradient id="c3d-laptop" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2C3E58" />
          <stop offset="100%" stopColor="#162235" />
        </linearGradient>
        <filter id="c3d-sh" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#08245B" floodOpacity="0.16" />
        </filter>
        <filter id="c3d-desk-sh" x="-10%" y="-20%" width="120%" height="160%">
          <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#08245B" floodOpacity="0.18" />
        </filter>
      </defs>

      {/* Soft architectural skyline silhouette in background */}
      <g fill="#DCEAFB" opacity="0.55">
        <rect x="46" y="76" width="44" height="148" rx="6" />
        <rect x="98" y="48" width="54" height="176" rx="6" />
        <rect x="308" y="64" width="52" height="160" rx="6" />
        <rect x="368" y="92" width="44" height="132" rx="6" />
      </g>
      <ellipse cx="240" cy="236" rx="206" ry="18" fill="#B6D5F8" fillOpacity="0.35" />

      {/* Blue ergonomic office chair back */}
      <rect x="148" y="138" width="76" height="84" rx="22" fill="#1D7BE5" />

      {/* Advisor figure */}
      <g>
        {/* Puff bun hairstyle */}
        <circle cx="204" cy="40" r="24" fill="#1A1822" />
        <circle cx="218" cy="54" r="22" fill="#1A1822" />

        {/* Torso / Navy collared shirt */}
        <path
          d="M150 220 C152 162, 174 134, 212 134 C250 134, 268 164, 272 220 Z"
          fill="url(#c3d-shirt)"
        />
        {/* Collar */}
        <path d="M196 134 L212 154 L228 134 L222 126 L202 126 Z" fill="#0E2E6B" stroke="#2D62BD" strokeWidth="1.2" />
        {/* Neck */}
        <rect x="203" y="108" width="18" height="28" rx="9" fill="url(#c3d-skin)" />

        {/* Head */}
        <ellipse cx="216" cy="84" rx="26" ry="29" fill="url(#c3d-skin)" />
        {/* Hairline */}
        <path
          d="M190 80 C190 58, 206 52, 222 54 C236 56, 242 66, 242 74 C234 64, 216 64, 200 72 Z"
          fill="#1A1822"
        />
        {/* Eyes & warm smile */}
        <circle cx="210" cy="82" r="2.4" fill="#1A1822" />
        <circle cx="228" cy="82" r="2.4" fill="#1A1822" />
        <path d="M210 95 Q220 102 229 94" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" fill="none" />

        {/* Headset */}
        <path
          d="M190 82 C190 56, 204 46, 219 46 C234 46, 244 58, 244 76"
          stroke="#1D7BE5"
          strokeWidth="4.5"
          strokeLinecap="round"
          fill="none"
        />
        <rect x="184" y="73" width="12" height="22" rx="6" fill="#0B3D91" stroke="#3BA7F2" strokeWidth="1.5" />
        <path d="M190 94 C194 103, 205 106, 218 104" stroke="#152238" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        <circle cx="219" cy="104" r="3" fill="#4FD3BE" />

        {/* Right arm typing */}
        <path
          d="M164 166 C158 192, 174 206, 212 208"
          stroke="#0E2E6B"
          strokeWidth="22"
          strokeLinecap="round"
          fill="none"
        />
        <ellipse cx="220" cy="208" rx="11" ry="6.5" fill="url(#c3d-skin)" />
      </g>

      {/* Sleek 3D Navy Desk */}
      <g filter="url(#c3d-desk-sh)">
        <polygon points="34,224 446,224 422,246 58,246" fill="url(#c3d-desk)" />
        <rect x="58" y="242" width="364" height="8" rx="4" fill="#081E4A" />
      </g>

      {/* Potted plant on left of desk */}
      <g transform="translate(66 156)">
        <path d="M16 44 C10 26, 4 14, 2 6 C12 14, 18 26, 20 44 Z" fill="#2FA866" />
        <path d="M21 44 C18 22, 20 8, 22 0 C26 12, 27 26, 25 44 Z" fill="#228B52" />
        <path d="M26 44 C30 26, 36 14, 42 8 C38 20, 34 32, 30 44 Z" fill="#3CC179" />
        <polygon points="10,42 36,42 32,68 14,68" fill="#FFFFFF" stroke="#DCE8F6" strokeWidth="1.5" />
      </g>

      {/* Blue notebook on desk */}
      <g transform="translate(122 214)">
        <polygon points="0,8 48,0 64,6 16,14" fill="#0B3D91" />
        <polygon points="0,8 16,14 16,20 0,14" fill="#082862" />
        <polygon points="16,14 64,6 64,12 16,20" fill="#FFFFFF" stroke="#CBDDF5" strokeWidth="0.8" />
      </g>

      {/* Laptop on desk */}
      <g transform="translate(216 144)">
        <polygon points="28,0 124,0 112,72 16,72" fill="url(#c3d-laptop)" stroke="#3B5275" strokeWidth="1.5" />
        {/* SamaPlace building icon on laptop lid */}
        <g transform="translate(60 22)" fill="#3BA7F2">
          <rect x="0" y="8" width="10" height="18" rx="1.5" />
          <rect x="12" y="2" width="12" height="24" rx="1.5" />
          <rect x="26" y="10" width="8" height="16" rx="1.5" />
        </g>
        <polygon points="0,72 112,72 126,80 12,80" fill="#1E2A3B" />
      </g>

      {/* Floating 3D Icon Tile: Chat Bubble (top-left) */}
      <g transform="translate(106 30)" filter="url(#c3d-sh)">
        <g className="vitrine-float-slow">
          <rect width="48" height="38" rx="12" fill="url(#c3d-tile)" />
          <path d="M16 38 L22 38 L16 45 Z" fill="#0B3D91" />
          <circle cx="15" cy="19" r="3" fill="#FFFFFF" />
          <circle cx="24" cy="19" r="3" fill="#FFFFFF" />
          <circle cx="33" cy="19" r="3" fill="#FFFFFF" />
        </g>
      </g>

      {/* Floating 3D Icon Tile: Envelope (mid-left) */}
      <g transform="translate(80 94)" filter="url(#c3d-sh)">
        <g className="vitrine-float">
          <rect width="54" height="54" rx="15" fill="url(#c3d-tile)" />
          <rect x="12" y="17" width="30" height="20" rx="3" fill="#3BA7F2" stroke="#082862" strokeWidth="1.4" />
          <path d="M13 18L27 29L41 18" stroke="#082862" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>

      {/* Floating 3D Icon Tile: Phone (right) */}
      <g transform="translate(310 88)" filter="url(#c3d-sh)">
        <g className="vitrine-float">
          <rect width="54" height="54" rx="15" fill="url(#c3d-tile)" />
          <path
            d="M19.5 18.5c.6-.6 1.6-.6 2.2 0l2.4 2.4c.6.6.6 1.6 0 2.2l-1.3 1.3a13 13 0 0 0 5.4 5.4l1.3-1.3c.6-.6 1.6-.6 2.2 0l2.4 2.4c.6.6.6 1.6 0 2.2l-1.1 1.1c-1.3 1.3-3.2 1.5-4.8.5a21 21 0 0 1-8.8-8.8c-1-1.6-.8-3.5.5-4.8l1.1-1.1z"
            fill="#68BDF9"
          />
        </g>
      </g>
    </svg>
  );
}

export function EmptyListingsIllustration() {
  return (
    <svg viewBox="0 0 220 150" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className="mx-auto h-auto w-52">
      <defs>
        <pattern id="emp-grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#DCE9FA" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="220" height="150" rx="20" fill="#F6FAFF" />
      <rect width="220" height="150" rx="20" fill="url(#emp-grid)" />
      <rect x="44" y="34" width="132" height="82" rx="16" fill="#FFFFFF" stroke="#CFE1F6" strokeWidth="2" strokeDasharray="6 5" />
      <circle cx="106" cy="72" r="22" fill="#E6F2FE" stroke="#0B3D91" strokeWidth="2.8" />
      <path d="M122 88L136 102" stroke="#0B3D91" strokeWidth="5" strokeLinecap="round" />
      <circle cx="106" cy="72" r="6" fill="#7FE7D6" />
    </svg>
  );
}
