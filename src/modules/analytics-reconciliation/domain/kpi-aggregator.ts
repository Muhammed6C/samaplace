import type { FcfaAmount, Installment } from '@core/contracts/domain-types';
import { addFcfa, subtractFcfa } from '@core/domain-engines/fcfa-money';

export interface TenantDashboardKpis {
  totalDueFcfa: FcfaAmount;
  totalCollectedFcfa: FcfaAmount;
  totalArrearsFcfa: FcfaAmount;
  collectionRatePercent: number;
}

export function computeDashboardKpis(installments: Installment[]): TenantDashboardKpis {
  let totalDueFcfa = 0;
  let totalCollectedFcfa = 0;

  for (const inst of installments) {
    totalDueFcfa = addFcfa(totalDueFcfa, addFcfa(inst.dueAmountFcfa, inst.adjustedAmountFcfa));
    totalCollectedFcfa = addFcfa(totalCollectedFcfa, inst.paidAmountFcfa);
  }

  const totalArrearsFcfa = Math.max(0, subtractFcfa(totalDueFcfa, totalCollectedFcfa));
  const collectionRatePercent =
    totalDueFcfa > 0 ? Math.round((totalCollectedFcfa * 100) / totalDueFcfa) : 100;

  return { totalDueFcfa, totalCollectedFcfa, totalArrearsFcfa, collectionRatePercent };
}
