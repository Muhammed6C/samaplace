import type { Installment } from '@core/contracts/domain-types';

/**
 * Trie les échéances de tournée par priorité décroissante (OVERDUE d'abord, puis date la plus ancienne).
 */
export function prioritizeInstallmentsForTour(installments: Installment[]): Installment[] {
  return [...installments]
    .filter((i) => i.status !== 'PAID')
    .sort((a, b) => {
      if (a.status === 'OVERDUE' && b.status !== 'OVERDUE') return -1;
      if (b.status === 'OVERDUE' && a.status !== 'OVERDUE') return 1;
      return a.dueDate.localeCompare(b.dueDate);
    });
}
