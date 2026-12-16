import type { FcfaAmount } from '@core/contracts/domain-types';

/**
 * Moteur de calcul financier pur en entiers FCFA.
 * Garantit l'absence totale d'erreurs d'arrondi flottant.
 */

export function assertIntegerFcfa(value: number, label = 'montant'): FcfaAmount {
  if (!Number.isFinite(value) || !Number.isInteger(value)) {
    throw new Error(`Invariant FCFA violé : ${label} doit être un entier (reçu: ${value})`);
  }
  return value;
}

export function addFcfa(a: FcfaAmount, b: FcfaAmount): FcfaAmount {
  return assertIntegerFcfa(a, 'a') + assertIntegerFcfa(b, 'b');
}

export function subtractFcfa(a: FcfaAmount, b: FcfaAmount): FcfaAmount {
  return assertIntegerFcfa(a, 'a') - assertIntegerFcfa(b, 'b');
}

/**
 * Calcule des frais en points de base (ex: 100 bp = 1%) avec arrondi entier au franc supérieur.
 */
export function calculateFeeFcfa(principalFcfa: FcfaAmount, basisPoints: number): FcfaAmount {
  const principal = assertIntegerFcfa(principalFcfa, 'principal');
  if (principal <= 0 || basisPoints <= 0) return 0;
  return Math.ceil((principal * basisPoints) / 10_000);
}

/**
 * Calcule un prorata mensuel en entiers FCFA (arrondi au franc supérieur).
 */
export function calculateMonthlyProrataFcfa(
  monthlyRentFcfa: FcfaAmount,
  occupiedDays: number,
  totalDaysInMonth: number
): FcfaAmount {
  const rent = assertIntegerFcfa(monthlyRentFcfa, 'loyer mensuel');
  if (totalDaysInMonth <= 0 || occupiedDays <= 0) return 0;
  if (occupiedDays >= totalDaysInMonth) return rent;
  return Math.ceil((rent * occupiedDays) / totalDaysInMonth);
}

export function formatFcfa(amount: FcfaAmount, locale: 'fr' | 'wo' = 'fr'): string {
  const safe = Math.trunc(amount);
  const formatted = new Intl.NumberFormat(locale === 'fr' ? 'fr-SN' : 'fr-SN', {
    maximumFractionDigits: 0,
  }).format(safe);
  return `${formatted} FCFA`;
}
