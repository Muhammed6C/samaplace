import type { FcfaAmount } from '@core/contracts/domain-types';
import { addFcfa, assertIntegerFcfa, calculateFeeFcfa } from '@core/domain-engines/fcfa-money';
export interface DetailFraisPaiement { montantDu: FcfaAmount; fraisOperateur: FcfaAmount; totalADebiter: FcfaAmount; }
export function calculerFraisPaiement(montantDu: FcfaAmount, fraisEnPointsDeBase: number): DetailFraisPaiement { const principal = assertIntegerFcfa(montantDu, 'montant dû'); const fraisOperateur = calculateFeeFcfa(principal, fraisEnPointsDeBase); return { montantDu: principal, fraisOperateur, totalADebiter: addFcfa(principal, fraisOperateur) }; }
