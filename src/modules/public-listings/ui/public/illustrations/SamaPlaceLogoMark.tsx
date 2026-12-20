export function SamaPlaceLogoMark({ size = 38 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="40" height="40" rx="11" fill="#0B3D91" />
      <rect x="0.75" y="0.75" width="38.5" height="38.5" rx="10.25" stroke="rgba(255,255,255,0.14)" strokeWidth="1.5" />
      <path
        d="M11 19.2L20 11.8L29 19.2"
        stroke="#FFFFFF"
        strokeWidth="2.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.5 18.2V26.4C13.5 27.2837 14.2163 28 15.1 28H24.9C25.7837 28 26.5 27.2837 26.5 26.4V18.2"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.3 28V22.9C17.3 21.8507 18.1507 21 19.2 21H20.8C21.8493 21 22.7 21.8507 22.7 22.9V28"
        fill="#7FE7D6"
        stroke="#FFFFFF"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}
