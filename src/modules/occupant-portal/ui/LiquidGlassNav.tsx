import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';

export type NavTabId = 'accueil' | 'payer' | 'recus' | 'signaler';

const TABS: Array<{ id: NavTabId; key: string }> = [
  { id: 'accueil', key: 'nav.home' },
  { id: 'payer', key: 'nav.pay' },
  { id: 'recus', key: 'nav.receipts' },
  { id: 'signaler', key: 'nav.report' },
];

export function NavSvgIcon({ id, size = 24 }: { id: NavTabId | 'rappels'; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };

  switch (id) {
    case 'accueil':
      return (
        <svg {...common}>
          <path d="M3.5 10.5 12 3.5l8.5 7" />
          <path d="M5.5 9.5V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5" />
          <path d="M9.5 21v-6h5v6" />
        </svg>
      );
    case 'payer':
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="14" rx="2.5" />
          <path d="M3 10h18" />
          <path d="M7.5 15h3.5" />
        </svg>
      );
    case 'recus':
      return (
        <svg {...common}>
          <path d="M6 3.5h12v17l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4z" />
          <path d="M9 8.5h6M9 12h6M9 15.5h3.5" />
        </svg>
      );
    case 'rappels':
      return (
        <svg {...common}>
          <path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z" />
          <path d="M10 20.5a2.2 2.2 0 0 0 4 0" />
        </svg>
      );
    case 'signaler':
      return (
        <svg {...common}>
          <path d="M5 21V4.5" />
          <path d="M5 5h11.5l-2 4 2 4H5" />
        </svg>
      );
  }
}

export function LiquidGlassNav({
  active,
  onSelect,
}: {
  active: NavTabId;
  onSelect: (id: NavTabId) => void;
}) {
  const { t } = useTranslation('occupant-portal');
  const activeIndex = Math.max(
    0,
    TABS.findIndex((tab) => tab.id === active)
  );
  const prevIndexRef = useRef(activeIndex);
  const [gliding, setGliding] = useState(false);

  useEffect(() => {
    if (prevIndexRef.current !== activeIndex) {
      prevIndexRef.current = activeIndex;
      setGliding(true);
      const timer = window.setTimeout(() => setGliding(false), 260);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [activeIndex]);

  return (
    <nav
      className="op-lg-nav"
      aria-label={t('nav.ariaLabel')}
      style={{ '--i': activeIndex } as CSSProperties}
    >
      <span
        className={`op-lg-indicator ${gliding ? 'op-lg-indicator--gliding' : ''}`}
        aria-hidden="true"
      />
      {TABS.map((tab) => {
        const isCurrent = tab.id === active;
        return (
          <button
            key={tab.id}
            type="button"
            className="op-lg-item"
            aria-current={isCurrent ? 'page' : undefined}
            onClick={() => onSelect(tab.id)}
          >
            <NavSvgIcon id={tab.id} size={24} />
            <span>{t(tab.key)}</span>
          </button>
        );
      })}
    </nav>
  );
}
