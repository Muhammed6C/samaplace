import type { FcfaAmount, Installment } from '@core/contracts/domain-types';
import { addFcfa, subtractFcfa } from '@core/domain-engines/fcfa-money';

export function computeRemainingInstallmentFcfa(inst: Installment): FcfaAmount {
  const effectiveDue = addFcfa(inst.dueAmountFcfa, inst.adjustedAmountFcfa);
  return Math.max(0, subtractFcfa(effectiveDue, inst.paidAmountFcfa));
}
