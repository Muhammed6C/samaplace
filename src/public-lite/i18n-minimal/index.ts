import type { SupportedLocale } from '@core/contracts/domain-types';

const DICT = {
  fr: {
    title: 'SamaPlace Express',
    sandbox: 'MODE BAC À SABLE — Paiement simulé sans débit réel',
    payHeading: 'Paiement rapide par lien SMS',
    verifyHeading: 'Vérification d’authenticité de reçu',
    rent: 'Loyer dû',
    fees: 'Frais Mobile Money',
    total: 'Total à payer',
    payBtn: 'Simuler le paiement',
    validReceipt: 'Reçu authentique et vérifié',
    invalidReceipt: 'Reçu introuvable ou empreinte invalide',
    switchLang: 'Wolof',
  },
  wo: {
    title: 'SamaPlace Express',
    sandbox: 'MODE TEST — Amul xaalis bu dëggu',
    payHeading: 'Fey gu gaaw ci lëkkalekaay SMS',
    verifyHeading: 'Seet ndax kayit bi dëggu na',
    rent: 'Loyer bi',
    fees: 'Frais Mobile Money',
    total: 'Mboolem xaalis bi',
    payBtn: 'Nataal fey gi',
    validReceipt: 'Kayit bi dëggu na te wér na',
    invalidReceipt: 'Kayit bi gisuñu ko walla baaxul',
    switchLang: 'Français',
  },
} as const;

export function getLiteText(locale: SupportedLocale) {
  return DICT[locale];
}
