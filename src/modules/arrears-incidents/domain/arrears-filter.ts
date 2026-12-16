import type { Installment } from '@core/contracts/domain-types';

export function filterOverdueInstallments(installments: Installment[]): Installment[] {
  return installments.filter((i) => i.status === 'OVERDUE' || i.status === 'PARTIAL');
}
