import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import type { SupportedLocale } from '@core/contracts/domain-types';
import { localPrefs } from '@core/persistence/local-storage';
import { commonFr, commonWo } from './common-dictionaries';

const coreResources = {
  fr: {
    common: commonFr,
  },
  wo: {
    common: commonWo,
  },
};

function syncDocumentLocale(locale: SupportedLocale): void {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = locale;
  }
}

export function initCoreI18n(): typeof i18n {
  const initialLocale = localPrefs.getLocale();
  syncDocumentLocale(initialLocale);

  if (!i18n.isInitialized) {
    void i18n.use(initReactI18next).init({
      resources: coreResources,
      lng: initialLocale,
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

export function getActiveLocale(): SupportedLocale {
  const current = i18n.language;
  return current?.startsWith('wo') ? 'wo' : 'fr';
}

export function switchAppLocale(next: SupportedLocale): void {
  localPrefs.setLocale(next);
  syncDocumentLocale(next);
  void i18n.changeLanguage(next);
}

/**
 * Formate une date selon la langue active (fallback `fr-SN` car `wo-SN`
 * n'est pas toujours pris en charge par les moteurs Intl navigateur).
 */
export function formatLocalizedDate(
  value: string | Date,
  options: Intl.DateTimeFormatOptions = { dateStyle: 'medium' },
  locale: SupportedLocale = getActiveLocale()
): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return typeof value === 'string' ? value : '';
  const tag = locale === 'wo' ? 'wo-SN' : 'fr-SN';
  try {
    return new Intl.DateTimeFormat(tag, options).format(date);
  } catch {
    return new Intl.DateTimeFormat('fr-SN', options).format(date);
  }
}
