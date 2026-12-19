import type { FcfaAmount, Installment } from '@core/contracts/domain-types';
import { computeRemainingInstallmentFcfa } from '@modules/occupants-leases/domain/installment-balance';

export type PaymentReminderKind = 'DUE_SOON' | 'OVERDUE';

export interface PaymentReminder {
  installmentId: string;
  periodLabel: string;
  spaceLabel?: string;
  dueDate: string;
  remainingAmountFcfa: FcfaAmount;
  kind: PaymentReminderKind;
  daysUntilDue: number;
  daysOverdue: number;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function toUtcMidnightMs(isoDate: string): number {
  const datePart = isoDate.slice(0, 10);
  const [year, month, day] = datePart.split('-').map(Number);
  return Date.UTC(year || 1970, (month || 1) - 1, day || 1);
}

/**
 * Calcule les notifications de rappel de paiement pour un occupant :
 * - Aucun rappel si l'échéance est payée (`PAID`) ou si une réclamation est en cours (`claimedInstallmentIds`).
 * - `DUE_SOON` entre 0 et 5 jours avant `dueDate` (J-5 inclus).
 * - `OVERDUE` si `status === 'OVERDUE'` ou si `dueDate` est dépassée.
 */
export function computePaymentReminders(
  installments: Installment[],
  today: Date = new Date(),
  claimedInstallmentIds: Set<string> = new Set<string>(),
  spaceLabelByLeaseId?: Map<string, string>,
): PaymentReminder[] {
  const todayUtcMs = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  const reminders: PaymentReminder[] = [];

  for (const inst of installments) {
    if (inst.status === 'PAID' || claimedInstallmentIds.has(inst.id)) {
      continue;
    }

    const remainingAmountFcfa = computeRemainingInstallmentFcfa(inst);
    if (remainingAmountFcfa <= 0) {
      continue;
    }

    const dueUtcMs = toUtcMidnightMs(inst.dueDate);
    const diffDays = Math.round((dueUtcMs - todayUtcMs) / MS_PER_DAY);

    const spaceLabel = spaceLabelByLeaseId?.get(inst.leaseId);

    if (inst.status === 'OVERDUE' || diffDays < 0) {
      reminders.push({
        installmentId: inst.id,
        periodLabel: inst.periodLabel,
        spaceLabel,
        dueDate: inst.dueDate,
        remainingAmountFcfa,
        kind: 'OVERDUE',
        daysUntilDue: 0,
        daysOverdue: Math.max(1, -diffDays),
      });
    } else if (diffDays >= 0 && diffDays <= 5) {
      reminders.push({
        installmentId: inst.id,
        periodLabel: inst.periodLabel,
        spaceLabel,
        dueDate: inst.dueDate,
        remainingAmountFcfa,
        kind: 'DUE_SOON',
        daysUntilDue: diffDays,
        daysOverdue: 0,
      });
    }
  }

  return reminders;
}
