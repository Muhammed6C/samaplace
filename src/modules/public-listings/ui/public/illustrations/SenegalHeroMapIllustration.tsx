import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatFcfa } from '@core/domain-engines/fcfa-money';

const SENEGAL_PATH =
  'M 428,160.8 L 431.4,166.8 L 434.8,167.7 L 434.1,170.8 L 436.1,172 L 430.3,182.2 L 431.5,193 L 440.1,196 L 439.8,199.8 L 445.9,203.6 L 449.7,211.9 L 447.4,227.1 L 452.5,233.5 L 452.5,240.1 L 448.5,246.7 L 441.6,250.6 L 449.7,264.1 L 458.4,270.7 L 457.8,278.6 L 463.4,284 L 467.7,280.9 L 470.5,275.5 L 480.9,279.5 L 485.7,288.2 L 484.4,293 L 487.4,300.4 L 494.1,303.4 L 496.3,308.9 L 495.1,313.2 L 498.7,311.3 L 499.5,315.3 L 496,316.6 L 495.6,323.5 L 498,332.2 L 493.2,337.2 L 495.2,345.8 L 492.7,348 L 495.8,351 L 496.8,349.2 L 498.2,353.4 L 499,351.9 L 500,353.3 L 499.1,359.8 L 488.8,357.4 L 469.1,361.5 L 455.7,358.5 L 449.7,361.2 L 441,359.5 L 433.9,364.4 L 420.2,368 L 411.6,361.4 L 401.3,363.3 L 396.9,357.9 L 386.7,357.1 L 375.3,348.6 L 372.4,348.7 L 369.8,354.5 L 364.1,354 L 361.6,350.4 L 363.5,343 L 360.8,340.1 L 309.2,337.1 L 190.1,336.6 L 150.9,356.8 L 106.7,355.5 L 91.2,363.3 L 70.4,363.7 L 65.6,365.7 L 59.9,357.5 L 59.7,352.2 L 65.3,347.3 L 72.3,345.8 L 77.6,340.5 L 81.4,346.2 L 83.7,343.5 L 94.6,347.5 L 99.6,343.5 L 107.5,342.8 L 109.1,345.2 L 122.3,340.5 L 137.7,346.9 L 143.5,343.9 L 148.7,344.5 L 153.6,348.6 L 158.2,346.8 L 164.5,340.3 L 162.5,327.9 L 168,326.8 L 169.7,324.5 L 172.9,326.5 L 174.1,323.3 L 161.3,327 L 161.9,339.2 L 153.9,346.7 L 149.3,342.1 L 131.8,343.2 L 126.2,338.9 L 122.9,332.5 L 118.5,340 L 112.1,342.3 L 98.4,342.5 L 94.6,346.3 L 85,340.6 L 86.8,337.1 L 84,334.2 L 83.5,341.2 L 78.4,335.4 L 76.1,337.9 L 73.2,337.5 L 76.8,329.7 L 76.2,326.7 L 72.2,333.4 L 72.2,340.6 L 63.4,345.6 L 61.3,342.6 L 61.6,336.7 L 65,332.1 L 68,331.9 L 65.1,330.6 L 60.1,333.6 L 62.2,327.1 L 59.5,325.3 L 63.4,317.8 L 63.6,302.3 L 67.2,296.6 L 138.2,296.6 L 139.4,281.7 L 157.5,279.9 L 163.7,277.3 L 175.1,279.3 L 183.4,277.8 L 187.4,274.1 L 189.3,264.7 L 194.7,260.2 L 204.6,268.1 L 222.9,274.7 L 227.7,279.6 L 239.9,280.4 L 257.2,290 L 270.7,290.5 L 277.6,286.1 L 295.2,283.3 L 299.2,281.6 L 301.8,273.7 L 295.1,264.3 L 288,261.1 L 257.4,271.6 L 248.9,265.9 L 243,256 L 236.2,254.1 L 226.9,258.1 L 221.9,255 L 219.6,248 L 215.7,244.2 L 199.7,241 L 184.2,247.5 L 181.2,244.1 L 173.9,245 L 167,251.7 L 163.8,260.8 L 79.1,260.5 L 78,256 L 83.5,252 L 81.7,250.9 L 83.4,247.6 L 81.7,247.4 L 81.6,250.4 L 76.1,254.8 L 73.1,252.8 L 73.6,245.9 L 77.9,239.4 L 80.1,240.6 L 79.5,238.8 L 82.3,238.3 L 85.2,242.2 L 82.8,235.9 L 85.2,225.6 L 80.1,236.8 L 72.9,238.8 L 67.9,245.2 L 64.4,239.3 L 64.1,229.9 L 67.7,226.7 L 72.9,229 L 76.1,226.1 L 77.9,226.8 L 80.7,222.7 L 76.8,222.2 L 88.9,212.7 L 91.9,213.6 L 95.1,211.7 L 86.7,209.6 L 87.3,212.9 L 83,213.2 L 80.3,219 L 71.6,225.6 L 66.2,224.5 L 71.8,217.5 L 65.6,220.4 L 66.5,222.3 L 62.3,229 L 61.8,239.4 L 60.9,220.8 L 58.1,213.8 L 53.4,211.2 L 51.7,204 L 47.9,200.5 L 47.1,193.1 L 37.8,186.8 L 32.3,175.6 L 25.3,167.9 L 16.7,164 L 9.6,163.9 L 7.8,165.2 L 9.5,166.3 L 7.8,171 L 0,162.3 L 13.4,158.7 L 29.5,150.2 L 53.4,122.4 L 81,76.9 L 86.9,43.4 L 93.4,38.3 L 97.5,19.8 L 100.8,15.2 L 114,11.5 L 120.3,16.4 L 133.1,14.5 L 151.3,17.6 L 156.4,14.3 L 162.3,14.7 L 168.2,9.2 L 173.4,12 L 195.7,9.1 L 198.3,7.7 L 197.2,2.2 L 202.9,4.9 L 208,0 L 213,4.3 L 233.8,3.8 L 237.7,5.3 L 254.1,2.6 L 259.9,5 L 259.9,8.8 L 264.5,9.2 L 265.3,12 L 269.7,13.1 L 288.9,29.7 L 290,38.7 L 297.1,42.3 L 300.4,47.9 L 309.1,42.1 L 310.6,42.2 L 309.9,46.6 L 314,49.1 L 328.9,45 L 327.6,50 L 332.6,49.5 L 342.6,63.8 L 345.1,77.3 L 349.8,82.2 L 349,89.6 L 353.8,89.2 L 359.4,91.9 L 361.5,100.6 L 371.2,99.2 L 374.9,111.3 L 382.2,118.1 L 377.7,119.2 L 377.4,120.9 L 379.9,123.3 L 385.6,124 L 386.2,129.6 L 391.3,133.2 L 398.9,133.3 L 410.1,140.5 L 413.1,149.7 L 428,160.8 Z';

type CityPin = {
  id: string;
  city: string;
  x: number;
  y: number;
  featured?: boolean;
  showLabel?: boolean;
  labelOffsetY?: number;
};

const CITY_PINS: CityPin[] = [
  { id: 'dakar', city: 'Dakar', x: 103, y: 233, featured: true, showLabel: true, labelOffsetY: -44 },
  { id: 'saint-louis', city: 'Saint-Louis', x: 176, y: 126 },
  { id: 'thies', city: 'Thiès', x: 146, y: 223 },
  { id: 'mbour', city: 'Mbour', x: 142, y: 256 },
  { id: 'touba', city: 'Touba', x: 224, y: 218 },
  { id: 'kaolack', city: 'Kaolack', x: 210, y: 277 },
  { id: 'ziguinchor', city: 'Ziguinchor', x: 194, y: 404, showLabel: true, labelOffsetY: -36 },
  { id: 'kolda', city: 'Kolda', x: 298, y: 378 },
  { id: 'tambacounda', city: 'Tambacounda', x: 398, y: 306 },
];

type HeroMapProps = {
  featuredTitle?: string;
  featuredLocation?: string;
  featuredPriceFcfa?: number;
  directContactLabel?: string;
  availableLabel?: string;
  perMonthLabel?: string;
};

export function SenegalHeroMapIllustration({
  featuredTitle = 'Local commercial',
  featuredLocation = 'Plateau, Dakar',
  featuredPriceFcfa = 35000,
  directContactLabel = 'Contact direct',
  availableLabel = 'Disponible',
  perMonthLabel = '/ mois',
}: HeroMapProps) {
  const navigate = useNavigate();
  const [hoveredCity, setHoveredCity] = useState<string | null>(null);

  return (
    <div className="relative mx-auto w-full max-w-[660px] select-none">
      <svg
        viewBox="0 0 640 480"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Carte interactive du Sénégal illustrant les locaux disponibles et le contact direct"
        className="h-auto w-full overflow-visible"
      >
        <defs>
          <linearGradient id="sp-senegal-fill" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E6F2FE" />
            <stop offset="55%" stopColor="#D4E8FD" />
            <stop offset="100%" stopColor="#BFE0FC" />
          </linearGradient>

          <pattern id="sp-senegal-dots" x="0" y="0" width="8.5" height="8.5" patternUnits="userSpaceOnUse">
            <circle cx="2.5" cy="2.5" r="1.35" fill="#1F7AE0" fillOpacity="0.22" />
          </pattern>

          <filter id="sp-map-shadow" x="-12%" y="-12%" width="128%" height="132%">
            <feDropShadow dx="0" dy="14" stdDeviation="14" floodColor="#0B3D91" floodOpacity="0.14" />
          </filter>

          <filter id="sp-card-shadow" x="-16%" y="-20%" width="136%" height="160%">
            <feDropShadow dx="0" dy="12" stdDeviation="15" floodColor="#0B3D91" floodOpacity="0.12" />
          </filter>

          <filter id="sp-badge-shadow" x="-28%" y="-28%" width="156%" height="168%">
            <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#0B3D91" floodOpacity="0.11" />
          </filter>

          <clipPath id="sp-senegal-clip">
            <path d={SENEGAL_PATH} transform="translate(96 72) scale(0.96)" />
          </clipPath>

          <radialGradient id="sp-dakar-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#3BA7F2" stopOpacity="0.55" />
            <stop offset="65%" stopColor="#3BA7F2" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#3BA7F2" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Soft ambient halo behind Senegal */}
        <ellipse cx="320" cy="252" rx="236" ry="188" fill="#E8F3FE" fillOpacity="0.5" />

        {/* Subtle Atlantic ocean wave lines on left */}
        <g stroke="#B8D4F4" strokeWidth="1.6" strokeLinecap="round" opacity="0.65">
          <path d="M18 190c10-6 18 6 28 0s18 6 28 0" />
          <path d="M26 296c10-6 18 6 28 0s18 6 28 0" />
          <path d="M44 338c9-5 16 5 25 0" />
          <path d="M126 426c11-5 20 5 31 0s17 5 26 0" />
        </g>

        {/* Tiny floating architectural cross/dot accents */}
        <g fill="#B3D4F8" opacity="0.7">
          <circle cx="152" cy="70" r="2.5" />
          <circle cx="574" cy="186" r="2.5" />
          <circle cx="586" cy="202" r="1.8" />
          <circle cx="122" cy="368" r="2" />
        </g>

        {/* Senegal silhouette with shadow, gradient fill, halftone dot texture & crisp border */}
        <g filter="url(#sp-map-shadow)">
          <path
            d={SENEGAL_PATH}
            transform="translate(96 72) scale(0.96)"
            fill="url(#sp-senegal-fill)"
            stroke="#FFFFFF"
            strokeWidth="6"
            strokeLinejoin="round"
          />
        </g>

        {/* Halftone dot pattern clipped inside Senegal */}
        <g clipPath="url(#sp-senegal-clip)">
          <rect x="60" y="50" width="540" height="400" fill="url(#sp-senegal-dots)" />
          {/* Subtle coastal highlight bands */}
          <path
            d="M80 180 C160 150, 260 120, 390 155"
            stroke="#FFFFFF"
            strokeWidth="1.5"
            strokeOpacity="0.65"
            strokeDasharray="4 6"
          />
          <path
            d="M115 260 C210 245, 310 265, 450 230"
            stroke="#FFFFFF"
            strokeWidth="1.5"
            strokeOpacity="0.5"
            strokeDasharray="4 6"
          />
        </g>

        {/* Crisp inner border stroke */}
        <path
          d={SENEGAL_PATH}
          transform="translate(96 72) scale(0.96)"
          fill="none"
          stroke="#98C5F4"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />

        {/* Subtle Gambia river water channel highlight */}
        <path
          d="M168 334 C210 330, 260 325, 326 320"
          stroke="#D7EAFB"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.7"
        />

        {/* Dashed curved route paths linking major hubs across Senegal */}
        <g fill="none" stroke="#1E7BE2" strokeWidth="1.85" strokeDasharray="5 6" strokeLinecap="round" opacity="0.62" className="vitrine-dash-flow">
          {/* Dakar to top-right floating card */}
          <path d="M103 233 C142 162, 232 108, 342 86" />
          {/* Dakar to Ziguinchor */}
          <path d="M103 233 C106 310, 140 368, 194 404" />
          {/* Ziguinchor down to key badge */}
          <path d="M194 404 C162 426, 128 430, 96 420" />
          {/* Ziguinchor to Kolda & Tambacounda & Contact pill */}
          <path d="M194 404 C248 416, 336 418, 418 378" />
        </g>

        {/* Pulsing active glow on Dakar */}
        <g transform="translate(103 233)">
          <circle r="36" fill="url(#sp-dakar-glow)" />
          <circle r="24" fill="#3BA7F2" fillOpacity="0.28" className="vitrine-pulse-ring" />
          <circle r="15" fill="#1F8ED9" fillOpacity="0.22" />
        </g>

        {/* City pins (interactive!) */}
        {CITY_PINS.map((pin) => {
          const isFeatured = Boolean(pin.featured);
          const isHovered = hoveredCity === pin.id;
          const scale = isFeatured ? 1.24 : isHovered ? 1.18 : 0.96;

          return (
            <g
              key={pin.id}
              transform={`translate(${pin.x} ${pin.y})`}
              className="cursor-pointer outline-none"
              role="button"
              tabIndex={0}
              aria-label={`Voir les annonces à ${pin.city}`}
              onMouseEnter={() => setHoveredCity(pin.id)}
              onMouseLeave={() => setHoveredCity(null)}
              onFocus={() => setHoveredCity(pin.id)}
              onBlur={() => setHoveredCity(null)}
              onClick={() => navigate(`/annonces?city=${encodeURIComponent(pin.city)}`)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  navigate(`/annonces?city=${encodeURIComponent(pin.city)}`);
                }
              }}
            >
              <g transform={`scale(${scale})`} className="transition-transform duration-200">
                <path
                  d="M0 0 C-7 -9, -11 -16, -11 -22 A11 11 0 1 1 11 -22 C11 -16, 7 -9, 0 0 Z"
                  fill={isHovered || isFeatured ? '#0B3D91' : '#164AA1'}
                  stroke="#FFFFFF"
                  strokeWidth="1.8"
                />
                <circle cx="0" cy="-22" r="4.2" fill="#FFFFFF" />
              </g>

              {/* Permanent labels for Dakar & Ziguinchor, or hover label for others */}
              {(pin.showLabel || isHovered) && (
                <g transform={`translate(0 ${pin.labelOffsetY ?? -36})`}>
                  <rect
                    x={pin.city.length > 8 ? -44 : -30}
                    y="-19"
                    width={pin.city.length > 8 ? 88 : 60}
                    height="24"
                    rx="12"
                    fill="#FFFFFF"
                    filter="url(#sp-badge-shadow)"
                  />
                  <text
                    x="0"
                    y="-3"
                    textAnchor="middle"
                    fill="#0B3D91"
                    fontSize="12"
                    fontWeight="700"
                    fontFamily="'Plus Jakarta Sans', sans-serif"
                  >
                    {pin.city}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {/* Floating search badge (top-left) */}
        <g transform="translate(46 66)">
          <g className="vitrine-float-slow">
            <rect
              width="52"
              height="52"
              rx="16"
              fill="#FFFFFF"
              filter="url(#sp-badge-shadow)"
            />
            <circle cx="24" cy="24" r="8" stroke="#0B3D91" strokeWidth="2.4" />
            <path d="M30 30L35.5 35.5" stroke="#0B3D91" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        </g>

        {/* Floating key badge (bottom-left) */}
        <g transform="translate(42 394)">
          <g className="vitrine-float">
            <rect
              width="52"
              height="52"
              rx="16"
              fill="#FFFFFF"
              filter="url(#sp-badge-shadow)"
            />
            <circle cx="20" cy="28" r="5.5" stroke="#0B3D91" strokeWidth="2.2" />
            <path d="M24.5 24.5L34.5 16" stroke="#0B3D91" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M31 19L33.8 21.8" stroke="#0B3D91" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M27.8 21.8L30.2 24.2" stroke="#0B3D91" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        </g>

        {/* Floating featured listing card (top-right) */}
        <g transform="translate(332 34)">
          <g className="vitrine-float">
            <rect
              width="278"
              height="96"
              rx="22"
              fill="#FFFFFF"
              filter="url(#sp-card-shadow)"
            />
            <rect x="0.75" y="0.75" width="276.5" height="94.5" rx="21.25" stroke="#E8F0FA" strokeWidth="1.5" />

            {/* Storefront icon box */}
            <rect x="18" y="21" width="54" height="54" rx="14" fill="#E6F2FE" />
            <g transform="translate(33 36)" stroke="#0B3D91" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="8" width="12" height="14" rx="1.8" />
              <rect x="14" y="3" width="8" height="19" rx="1.5" />
              <path d="M6 13H8M6 17H8" />
            </g>

            <text
              x="88"
              y="40"
              fill="#1E2A3B"
              fontSize="14.5"
              fontWeight="700"
              fontFamily="'Plus Jakarta Sans', sans-serif"
            >
              {featuredTitle.length > 21 ? `${featuredTitle.slice(0, 20)}…` : featuredTitle}
            </text>
            <text
              x="88"
              y="59"
              fill="#5E6E80"
              fontSize="12.5"
              fontWeight="500"
              fontFamily="'Plus Jakarta Sans', sans-serif"
            >
              {featuredLocation.length > 26 ? `${featuredLocation.slice(0, 25)}…` : featuredLocation}
            </text>
            <text
              x="88"
              y="80"
              fill="#0B3D91"
              fontSize="14.5"
              fontWeight="800"
              fontFamily="'Plus Jakarta Sans', sans-serif"
            >
              {formatFcfa(featuredPriceFcfa)}{' '}
              <tspan fill="#5E6E80" fontSize="12.5" fontWeight="500">
                {perMonthLabel}
              </tspan>
            </text>
          </g>
        </g>

        {/* Floating "Contact direct" pill (bottom-right) */}
        <g transform="translate(414 348)">
          <g className="vitrine-float-slow">
            <rect
              width="184"
              height="48"
              rx="24"
              fill="#FFFFFF"
              filter="url(#sp-badge-shadow)"
            />
            <circle cx="26" cy="24" r="15" fill="#C9F3EA" />
            <path
              d="M22.2 19.6c.4-.4 1-.4 1.4 0l1.4 1.4c.4.4.4 1 0 1.4l-.8.8a9 9 0 0 0 3.6 3.6l.8-.8c.4-.4 1-.4 1.4 0l1.4 1.4c.4.4.4 1 0 1.4l-.7.7c-.8.8-2 .9-3 .3a14.4 14.4 0 0 1-5.8-5.8c-.6-1-.5-2.2.3-3l.7-.7z"
              fill="#0B6E5F"
            />
            <text
              x="52"
              y="29"
              fill="#1E2A3B"
              fontSize="13.5"
              fontWeight="700"
              fontFamily="'Plus Jakarta Sans', sans-serif"
            >
              {directContactLabel}
            </text>
          </g>
        </g>

        {/* Floating "Disponible" mint pill below */}
        <g transform="translate(442 408)">
          <rect width="128" height="34" rx="17" fill="#D5F6EE" />
          <path
            d="M21 17.5l3.2 3.2 6.6-6.8"
            stroke="#0B6E5F"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text
            x="40"
            y="22"
            fill="#0B6E5F"
            fontSize="13"
            fontWeight="700"
            fontFamily="'Plus Jakarta Sans', sans-serif"
          >
            {availableLabel}
          </text>
        </g>
      </svg>
    </div>
  );
}
