import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Building2, CalendarClock, LayoutDashboard, Receipt } from 'lucide-react';
import './owner-liquid-nav.css';

export type OwnerPrimaryTabId = 'dashboard' | 'biens' | 'loyers' | 'retards';

export const OWNER_PRIMARY_TABS: Array<{
  id: OwnerPrimaryTabId;
  icon: LucideIcon;
  shortLabelFr: string;
  shortLabelWo: string;
}> = [
  { id: 'dashboard', icon: LayoutDashboard, shortLabelFr: 'Accueil', shortLabelWo: 'Dalal' },
  { id: 'biens', icon: Building2, shortLabelFr: 'Biens', shortLabelWo: 'Pal yi' },
  { id: 'loyers', icon: Receipt, shortLabelFr: 'Loyers', shortLabelWo: 'Fey yi' },
  { id: 'retards', icon: CalendarClock, shortLabelFr: 'Retards', shortLabelWo: 'Bor yi' },
];

export interface OwnerLiquidNavProps {
  activeSection: string;
  locale: 'fr' | 'wo';
  ariaLabel: string;
  onSelect: (id: OwnerPrimaryTabId) => void;
}

export function OwnerLiquidNav({
  activeSection,
  locale,
  ariaLabel,
  onSelect,
}: OwnerLiquidNavProps) {
  const activeIndex = OWNER_PRIMARY_TABS.findIndex((tab) => tab.id === activeSection);
  const hasPrimaryActive = activeIndex >= 0;
  const safeIndex = hasPrimaryActive ? activeIndex : 0;

  const prevIndexRef = useRef(safeIndex);
  const [gliding, setGliding] = useState(false);

  useEffect(() => {
    if (hasPrimaryActive && prevIndexRef.current !== safeIndex) {
      prevIndexRef.current = safeIndex;
      setGliding(true);
      const timer = window.setTimeout(() => setGliding(false), 260);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [safeIndex, hasPrimaryActive]);

  return (
    <nav
      className="pr-lg-nav"
      aria-label={ariaLabel}
      style={{ '--i': safeIndex } as CSSProperties}
    >
      <span
        className={`pr-lg-indicator ${gliding ? 'pr-lg-indicator--gliding' : ''} ${
          !hasPrimaryActive ? 'pr-lg-indicator--hidden' : ''
        }`}
        aria-hidden="true"
      />
      {OWNER_PRIMARY_TABS.map((tab) => {
        const TabIcon = tab.icon;
        const isCurrent = tab.id === activeSection;
        const label = locale === 'wo' ? tab.shortLabelWo : tab.shortLabelFr;
        return (
          <button
            key={tab.id}
            type="button"
            className="pr-lg-item"
            aria-current={isCurrent ? 'page' : undefined}
            onClick={() => onSelect(tab.id)}
          >
            <TabIcon size={21} strokeWidth={2} aria-hidden="true" />
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
