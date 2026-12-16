import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import type { SupportedLocale } from '@core/contracts/domain-types';
import { localPrefs } from '@core/persistence/local-storage';

const coreResources = {
  fr: {
    common: {
      sandboxBanner: 'MODE BAC À SABLE (L1) — Aucun flux financier réel — Données locales simulées',
      offlineBanner: 'Mode hors-ligne actif — Synchronisation différée',
      readOnlyBanner: 'Mode lecture seule actif (Audit / Décideur)',
      switchLang: 'Wolof',
      loading: 'Chargement...',
      save: 'Enregistrer',
      cancel: 'Annuler',
    },
  },
  wo: {
    common: {
      sandboxBanner: 'MODE TEST (L1) — Amul xaalis bu dëggu — Ay nataal yu nekk ci biir jumtukaay bi',
      offlineBanner: 'Internet bi dafa dog — Dina ko yónnee bu ñëwaatee',
      readOnlyBanner: 'Seet rekk nga mëna def (Read-only)',
      switchLang: 'Français',
      loading: 'Mi ngi ubbi...',
      save: 'Denc',
      cancel: 'Neenal',
    },
  },
};

export function initCoreI18n(): typeof i18n {
  if (!i18n.isInitialized) {
    void i18n.use(initReactI18next).init({
      resources: coreResources,
      lng: localPrefs.getLocale(),
      fallbackLng: 'fr',
      defaultNS: 'common',
      interpolation: { escapeValue: false },
    });
  }
  return i18n;
}

export function registerModuleTranslations(
  namespace: string,
  frDict: Record<string, unknown>,
  woDict: Record<string, unknown>
): void {
  if (!i18n.isInitialized) initCoreI18n();
  i18n.addResourceBundle('fr', namespace, frDict, true, true);
  i18n.addResourceBundle('wo', namespace, woDict, true, true);
}

export function switchAppLocale(next: SupportedLocale): void {
  localPrefs.setLocale(next);
  void i18n.changeLanguage(next);
}
