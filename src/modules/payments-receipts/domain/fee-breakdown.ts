import type { FcfaAmount } from '@core/contracts/domain-types';
import { addFcfa, calculateFeeFcfa } from '@core/domain-engines/fcfa-money';

export function computeTransparentFeeBreakdown(principalFcfa: FcfaAmount, feeBp: number) {
  const feeFcfa = calculateFeeFcfa(principalFcfa, feeBp);
  return {
    principalFcfa,
    feeFcfa,
    totalChargedFcfa: addFcfa(principalFcfa, feeFcfa),
  };
}
