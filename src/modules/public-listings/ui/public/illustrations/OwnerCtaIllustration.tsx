export function OwnerCtaIllustration() {
  return (
    <svg
      viewBox="0 0 440 296"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="h-auto w-full max-w-[500px] overflow-visible"
    >
      <defs>
        <filter id="owner-card-sh" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="18" stdDeviation="18" floodColor="#041940" floodOpacity="0.34" />
        </filter>
        <filter id="owner-pill-sh" x="-22%" y="-22%" width="144%" height="160%">
          <feDropShadow dx="0" dy="12" stdDeviation="14" floodColor="#041940" floodOpacity="0.28" />
        </filter>
        <linearGradient id="owner-spark-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1D7BE5" stopOpacity="0.26" />
          <stop offset="100%" stopColor="#1D7BE5" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Soft ambient glow behind cards */}
      <circle cx="236" cy="148" r="130" fill="#3BA7F2" fillOpacity="0.16" />

      {/* Subtle animated curved connection arc */}
      <path
        d="M66 226 C132 268, 314 260, 386 156"
        stroke="#7FE7D6"
        strokeWidth="2"
        strokeDasharray="6 7"
        strokeLinecap="round"
        opacity="0.6"
        className="vitrine-dash-flow"
      />

      {/* Main White Listing & Performance Card */}
      <g transform="translate(94 34)" filter="url(#owner-card-sh)">
        <rect width="298" height="196" rx="24" fill="#FFFFFF" />
        <rect x="0.75" y="0.75" width="296.5" height="194.5" rx="23.25" stroke="#E6EFFA" strokeWidth="1.5" />

        {/* Header: Icon + Title + Location */}
        <rect x="20" y="20" width="48" height="48" rx="14" fill="#E8F3FE" />
        <g transform="translate(33 33)" stroke="#0B3D91" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 9.5L11 2.5L20 9.5" />
          <path d="M4.5 8.5V18.5C4.5 19.3 5.2 20 6 20H16C16.8 20 17.5 19.3 17.5 18.5V8.5" />
          <rect x="9" y="13.5" width="4.5" height="6.5" rx="0.8" fill="#4FD3BE" stroke="#0B3D91" strokeWidth="1.4" />
        </g>

        <text
          x="80"
          y="40"
          fill="#152238"
          fontSize="16.5"
          fontWeight="800"
          fontFamily="'Plus Jakarta Sans', sans-serif"
        >
          Boutique aménagée
        </text>
        <text
          x="80"
          y="60"
          fill="#5E6E80"
          fontSize="13"
          fontWeight="500"
          fontFamily="'Plus Jakarta Sans', sans-serif"
        >
          Plateau, Dakar · 75 000 F / mois
        </text>

        {/* Divider */}
        <line x1="20" y1="84" x2="278" y2="84" stroke="#EDF3FA" strokeWidth="1.3" />

        {/* Mini Sparkline Area Chart */}
        <path
          d="M24 140 C62 135, 84 114, 122 119 C160 124, 184 96, 222 101 C246 104, 260 92, 272 88 L272 146 L24 146 Z"
          fill="url(#owner-spark-grad)"
        />
        <path
          d="M24 140 C62 135, 84 114, 122 119 C160 124, 184 96, 222 101 C246 104, 260 92, 272 88"
          stroke="#1D7BE5"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <circle cx="272" cy="88" r="4.5" fill="#4FD3BE" stroke="#FFFFFF" strokeWidth="2.2" />

        {/* Bottom Stats Row */}
        <rect x="20" y="152" width="122" height="28" rx="14" fill="#F4F9FF" />
        <circle cx="34" cy="166" r="4.5" fill="#1D7BE5" />
        <text
          x="45"
          y="170.5"
          fill="#0B3D91"
          fontSize="12"
          fontWeight="700"
          fontFamily="'Plus Jakarta Sans', sans-serif"
        >
          +24 vues / sem.
        </text>

        <rect x="150" y="152" width="128" height="28" rx="14" fill="#DDF8F3" />
        <circle cx="164" cy="166" r="4.5" fill="#0B6E5F" />
        <text
          x="175"
          y="170.5"
          fill="#0B6E5F"
          fontSize="12"
          fontWeight="700"
          fontFamily="'Plus Jakarta Sans', sans-serif"
        >
          4 contacts directs
        </text>
      </g>

      {/* Top-Right Floating "En ligne" Pill */}
      <g transform="translate(294 12)" filter="url(#owner-pill-sh)">
        <g className="vitrine-float">
          <rect width="132" height="42" rx="21" fill="#C9F3EA" />
          <circle cx="22" cy="21" r="11" fill="#0B6E5F" className="vitrine-icon-pulse" />
          <path
            d="M17.5 21.2l3 3 6-6.2"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text
            x="42"
            y="26"
            fill="#0B6E5F"
            fontSize="14"
            fontWeight="800"
            fontFamily="'Plus Jakarta Sans', sans-serif"
          >
            En ligne
          </text>
        </g>
      </g>

      {/* Bottom-Left Floating Direct Message Toast */}
      <g transform="translate(12 200)" filter="url(#owner-pill-sh)">
        <g className="vitrine-float-slow">
          <rect width="268" height="72" rx="20" fill="#FFFFFF" />
          <rect x="0.75" y="0.75" width="266.5" height="70.5" rx="19.25" stroke="#E6EFFA" strokeWidth="1.5" />
          <circle cx="36" cy="36" r="18" fill="#D5F6EE" />
          <path
            d="M31.5 31.2c.4-.4 1.1-.4 1.5 0l1.5 1.5c.4.4.4 1.1 0 1.5l-.9.9a10 10 0 0 0 4 4l.9-.9c.4-.4 1.1-.4 1.5 0l1.5 1.5c.4.4.4 1.1 0 1.5l-.8.8c-.9.9-2.2 1-3.3.3a15.8 15.8 0 0 1-6.4-6.4c-.7-1.1-.6-2.4.3-3.3l.8-.8z"
            fill="#0B6E5F"
          />
          <text
            x="66"
            y="31"
            fill="#152238"
            fontSize="13.5"
            fontWeight="800"
            fontFamily="'Plus Jakarta Sans', sans-serif"
          >
            Demande WhatsApp reçue
          </text>
          <text
            x="66"
            y="50"
            fill="#5E6E80"
            fontSize="12.5"
            fontWeight="500"
            fontFamily="'Plus Jakarta Sans', sans-serif"
          >
            « Bonjour, visite possible demain ? »
          </text>
        </g>
      </g>
    </svg>
  );
}
