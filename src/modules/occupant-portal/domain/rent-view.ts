import type {
  Installment,
  Lease,
  Receipt,
  Site,
  Space,
  Zone,
} from '@core/contracts/domain-types';
import { addFcfa, calculateFeeFcfa, subtractFcfa } from '@core/domain-engines/fcfa-money';

export type RentStatus = 'UPCOMING' | 'DUE' | 'OVERDUE' | 'PAID';
export type BadgeStatut = 'nouveau' | 'attente' | 'retard' | 'paye';

export interface InstallmentView {
  installment: Installment;
  dueDate: Date;
  /** Montant total dû pour la période (loyer + ajustements). */
  dueTotalFcfa: number;
  paidFcfa: number;
  remainingFcfa: number;
  status: RentStatus;
  badge: BadgeStatut;
  daysUntilDue: number;
}

export interface ReminderView {
  id: string;
  kind: 'upcoming' | 'overdue';
  installment: InstallmentView;
  daysUntil: number;
}

export interface PortalLeaseView {
  lease: Lease;
  space: Space;
  site: Site | null;
  zone: Zone | null;
  installments: InstallmentView[];
  /** L'échéance à montrer en premier : la plus urgente non soldée, sinon la dernière payée. */
  current: InstallmentView | null;
  currentReceipt: Receipt | null;
  receipts: Receipt[];
  reminders: ReminderView[];
}

export interface PaymentBreakdown {
  principalFcfa: number;
  feeFcfa: number;
  totalFcfa: number;
}

const MONTHS_FR = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
];

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** Interprète une date ISO sans heure (AAAA-MM-JJ) dans le fuseau local, pas en UTC. */
export function parseDateOnly(value: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return new Date(value);
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  return new Date(year, month - 1, day);
}

export function daysBetween(from: Date, to: Date): number {
  const ms = startOfDay(to).getTime() - startOfDay(from).getTime();
  return Math.round(ms / 86_400_000);
}

export function computeDueTotal(inst: Installment): number {
  return addFcfa(inst.dueAmountFcfa, inst.adjustedAmountFcfa);
}

export function computeRemaining(inst: Installment): number {
  return Math.max(0, subtractFcfa(computeDueTotal(inst), inst.paidAmountFcfa));
}

export function deriveRentStatus(inst: Installment, remaining: number, now: Date): RentStatus {
  if (remaining <= 0) return 'PAID';
  const due = startOfDay(parseDateOnly(inst.dueDate));
  const today = startOfDay(now);
  if (due.getTime() < today.getTime()) return 'OVERDUE';
  if (due.getTime() === today.getTime()) return 'DUE';
  return 'UPCOMING';
}

export function badgeForStatus(status: RentStatus): BadgeStatut {
  switch (status) {
    case 'PAID':
      return 'paye';
    case 'DUE':
      return 'attente';
    case 'OVERDUE':
      return 'retard';
    case 'UPCOMING':
      return 'nouveau';
  }
}

export function buildInstallmentView(inst: Installment, now: Date): InstallmentView {
  const dueTotalFcfa = computeDueTotal(inst);
  const remainingFcfa = Math.max(0, subtractFcfa(dueTotalFcfa, inst.paidAmountFcfa));
  const status = deriveRentStatus(inst, remainingFcfa, now);
  const dueDate = parseDateOnly(inst.dueDate);
  return {
    installment: inst,
    dueDate,
    dueTotalFcfa,
    paidFcfa: inst.paidAmountFcfa,
    remainingFcfa,
    status,
    badge: badgeForStatus(status),
    daysUntilDue: daysBetween(now, dueDate),
  };
}

function compareDueAsc(a: InstallmentView, b: InstallmentView): number {
  const delta = a.dueDate.getTime() - b.dueDate.getTime();
  return delta !== 0 ? delta : a.installment.id.localeCompare(b.installment.id);
}

export function pickCurrentInstallment(views: InstallmentView[]): InstallmentView | null {
  const unpaid = views.filter((view) => view.remainingFcfa > 0).sort(compareDueAsc);
  if (unpaid.length > 0) return unpaid[0] ?? null;
  const paid = views.filter((view) => view.remainingFcfa <= 0).sort((a, b) => compareDueAsc(b, a));
  return paid[0] ?? null;
}

/** Un rappel naît 5 jours avant l'échéance et disparaît dès que le loyer est soldé. */
export function buildReminders(views: InstallmentView[], now: Date, horizonDays = 5): ReminderView[] {
  const today = startOfDay(now);
  const reminders: ReminderView[] = [];

  for (const view of views) {
    if (view.remainingFcfa <= 0) continue;
    const days = daysBetween(now, view.dueDate);
    if (view.dueDate.getTime() < today.getTime()) {
      reminders.push({
        id: `overdue-${view.installment.id}`,
        kind: 'overdue',
        installment: view,
        daysUntil: days,
      });
    } else if (days <= horizonDays) {
      reminders.push({
        id: `upcoming-${view.installment.id}`,
        kind: 'upcoming',
        installment: view,
        daysUntil: days,
      });
    }
  }

  reminders.sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === 'overdue' ? -1 : 1;
    return compareDueAsc(a.installment, b.installment);
  });
  return reminders;
}

export function computePaymentBreakdown(principalFcfa: number, feeBp: number): PaymentBreakdown {
  const principal = Number.isFinite(principalFcfa) ? Math.max(0, Math.trunc(principalFcfa)) : 0;
  const feeFcfa = calculateFeeFcfa(principal, feeBp);
  return { principalFcfa: principal, feeFcfa, totalFcfa: addFcfa(principal, feeFcfa) };
}

/** « 2026-12 » -> « décembre ». Renvoie null si le libellé n'est pas une période mensuelle. */
export function periodMonthLabel(periodLabel: string): string | null {
  const match = /^(\d{4})-(\d{2})$/.exec(periodLabel);
  if (!match) return null;
  const month = Number(match[2]);
  if (!Number.isInteger(month) || month < 1 || month > 12) return null;
  return MONTHS_FR[month - 1] ?? null;
}

export function firstName(fullName: string): string {
  const first = fullName.trim().split(/\s+/)[0];
  return first || fullName;
}

const shortDateFormat = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' });
const longDateFormat = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

export function formatShortDate(date: Date): string {
  return shortDateFormat.format(date).replace(/\u202f/g, ' ');
}

export function formatLongDate(date: Date): string {
  return longDateFormat.format(date).replace(/\u202f/g, ' ');
}
