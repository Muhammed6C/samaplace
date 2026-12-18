import type { AuthSession, SupportedLocale } from '@core/contracts/domain-types';

const KEYS = {
  SESSION: 'samaplace:l1:session',
  LOCALE: 'samaplace:l1:locale',
  SEEDED: 'samaplace:l1:seeded_v4',
  PREVIOUS_SEEDED: 'samaplace:l1:seeded_v3',
  LEGACY_SEEDED: 'samaplace:l1:seeded_v2',
  NETWORK_PROFILE: 'samaplace:l1:network_profile',
} as const;

export const localPrefs = {
  getSession(): AuthSession | null {
    try {
      const raw = localStorage.getItem(KEYS.SESSION);
      return raw ? (JSON.parse(raw) as AuthSession) : null;
    } catch {
      return null;
    }
  },
  setSession(session: AuthSession | null): void {
    if (!session) {
      localStorage.removeItem(KEYS.SESSION);
      return;
    }
    localStorage.setItem(KEYS.SESSION, JSON.stringify(session));
  },
  getLocale(): SupportedLocale {
    const val = localStorage.getItem(KEYS.LOCALE);
    return val === 'wo' ? 'wo' : 'fr';
  },
  setLocale(locale: SupportedLocale): void {
    localStorage.setItem(KEYS.LOCALE, locale);
  },
  isSeeded(): boolean {
    return localStorage.getItem(KEYS.SEEDED) === 'true';
  },
  wasSeededBeforePayouts(): boolean {
    return localStorage.getItem(KEYS.LEGACY_SEEDED) === 'true' || localStorage.getItem(KEYS.PREVIOUS_SEEDED) === 'true';
  },
  hadPayoutSeed(): boolean {
    return localStorage.getItem(KEYS.PREVIOUS_SEEDED) === 'true';
  },
  markSeeded(): void {
    localStorage.setItem(KEYS.SEEDED, 'true');
  },
  clearSeeded(): void {
    localStorage.removeItem(KEYS.SEEDED);
    localStorage.removeItem(KEYS.LEGACY_SEEDED);
    localStorage.removeItem(KEYS.PREVIOUS_SEEDED);
  },
};
