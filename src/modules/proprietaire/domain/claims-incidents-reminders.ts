import type {
  Installment,
  Lease,
  MobileMoneyProvider,
  Occupant,
  Space,
  SupportedLocale,
  TenantId,
} from '@core/contracts/domain-types';

export type PaymentClaimStatus = 'PENDING' | 'CONFIRMED' | 'REJECTED';

export interface PaymentClaimItem {
  id: string;
  occupantName: string;
  occupantPhone: string;
  spaceCode: string;
  periodLabel: string;
  amountFcfa: number;
  provider: MobileMoneyProvider;
  reference: string;
  submittedAt: string;
  status: PaymentClaimStatus;
  ownerResponse?: string;
  resolvedAt?: string;
}

export type IncidentUrgency = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type RepairWorkflowStatus =
  | 'OPEN'
  | 'IN_PROGRESS'
  | 'AWAITING_CONFIRMATION'
  | 'RESOLVED';

export interface RepairTicketItem {
  id: string;
  spaceCode: string;
  occupantName: string;
  occupantPhone: string;
  category: 'INFRASTRUCTURE' | 'SECURITY' | 'CLEANLINESS' | 'DISPUTE';
  title: string;
  description: string;
  urgency: IncidentUrgency;
  status: RepairWorkflowStatus;
  createdAt: string;
  ownerReply?: string;
  occupantConfirmedAt?: string;
}

export interface ReminderSettings {
  enabledBeforeDue: boolean;
  daysBeforeDue: number;
  enabledOverdue: boolean;
  overdueIntervalDays: number;
  stopWhenPaid: boolean;
  channel: 'WHATSAPP' | 'SMS' | 'BOTH';
  language: SupportedLocale;
  beforeDueTemplateFr: string;
  beforeDueTemplateWo: string;
  overdueTemplateFr: string;
  overdueTemplateWo: string;
}

export interface ReminderDispatchLog {
  id: string;
  occupantName: string;
  occupantPhone: string;
  spaceCode: string;
  periodLabel: string;
  amountFcfa: number;
  kind: 'BEFORE_DUE' | 'OVERDUE';
  channel: 'WHATSAPP' | 'SMS';
  language: SupportedLocale;
  sentAt: string;
  status: 'SENT' | 'SKIPPED_PAID';
}

const CLAIMS_PREFIX = 'samaplace:proprietaire:payment-claims:v1:';
const REPAIRS_PREFIX = 'samaplace:proprietaire:repair-tickets:v1:';
const REMINDER_SETTINGS_PREFIX = 'samaplace:proprietaire:reminder-settings:v1:';
const REMINDER_LOGS_PREFIX = 'samaplace:proprietaire:reminder-logs:v1:';

export const DEFAULT_REMINDER_SETTINGS: ReminderSettings = {
  enabledBeforeDue: true,
  daysBeforeDue: 5,
  enabledOverdue: true,
  overdueIntervalDays: 3,
  stopWhenPaid: true,
  channel: 'WHATSAPP',
  language: 'fr',
  beforeDueTemplateFr:
    'Bonjour {{name}}, votre loyer {{space}} ({{amount}}) arrive à échéance dans 5 jours. Merci de régler via Mobile Money.',
  beforeDueTemplateWo:
    'Salaam {{name}}, sa feyu pal {{space}} ({{amount}}) mu ngi wàcc ci 5 fan. Jërëjëf ngir fey ci Mobile Money.',
  overdueTemplateFr:
    'Bonjour {{name}}, votre loyer {{space}} ({{amount}}) est en retard. Merci de régulariser ou de nous contacter.',
  overdueTemplateWo:
    'Salaam {{name}}, sa feyu pal {{space}} ({{amount}}) yeex na. Jërëjëf ngir fey walla jokkoo ak nun.',
};

export function loadPaymentClaims(tenantId: TenantId): PaymentClaimItem[] {
  const key = `${CLAIMS_PREFIX}${tenantId}`;
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw) as PaymentClaimItem[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // fallback
    }
  }
  const seed: PaymentClaimItem[] = [
    {
      id: 'claim_1',
      occupantName: 'Aminata Fall',
      occupantPhone: '+221 77 123 45 67',
      spaceCode: 'A-101',
      periodLabel: '2026-12',
      amountFcfa: 45000,
      provider: 'WAVE',
      reference: 'WV-202612-88412',
      submittedAt: new Date(Date.now() - 3600_000 * 5).toISOString(),
      status: 'PENDING',
    },
    {
      id: 'claim_2',
      occupantName: 'Mamadou Diop',
      occupantPhone: '+221 78 456 12 34',
      spaceCode: 'B-204',
      periodLabel: '2026-12',
      amountFcfa: 15000,
      provider: 'ORANGE_MONEY',
      reference: 'OM-99402175',
      submittedAt: new Date(Date.now() - 86400_000 * 1).toISOString(),
      status: 'PENDING',
    },
    {
      id: 'claim_3',
      occupantName: 'Ibrahima Sarr',
      occupantPhone: '+221 76 320 11 09',
      spaceCode: 'C-105',
      periodLabel: '2026-11',
      amountFcfa: 35000,
      provider: 'FREE_MONEY',
      reference: 'FM-774120',
      submittedAt: new Date(Date.now() - 86400_000 * 4).toISOString(),
      status: 'CONFIRMED',
      ownerResponse: 'Référence vérifiée sur le relevé Free Money.',
      resolvedAt: new Date(Date.now() - 86400_000 * 3).toISOString(),
    },
  ];
  savePaymentClaims(tenantId, seed);
  return seed;
}

export function savePaymentClaims(tenantId: TenantId, claims: PaymentClaimItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${CLAIMS_PREFIX}${tenantId}`, JSON.stringify(claims));
  } catch {
    // ignore
  }
}

export function loadRepairTickets(tenantId: TenantId): RepairTicketItem[] {
  const key = `${REPAIRS_PREFIX}${tenantId}`;
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw) as RepairTicketItem[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // fallback
    }
  }
  const seed: RepairTicketItem[] = [
    {
      id: 'rep_1',
      spaceCode: 'A-101',
      occupantName: 'Aminata Fall',
      occupantPhone: '+221 77 123 45 67',
      category: 'INFRASTRUCTURE',
      title: 'Panne d’éclairage dans le couloir principal',
      description: 'Deux néons clignotent et s’éteignent devant la boutique depuis hier soir.',
      urgency: 'HIGH',
      status: 'OPEN',
      createdAt: new Date(Date.now() - 3600_000 * 8).toISOString(),
    },
    {
      id: 'rep_2',
      spaceCode: 'B-204',
      occupantName: 'Mamadou Diop',
      occupantPhone: '+221 78 456 12 34',
      category: 'SECURITY',
      title: 'Serrure de la grille d’entrée nord endommagée',
      description: 'Le cadenas ferme difficilement le soir, besoin d’un serrurier.',
      urgency: 'URGENT',
      status: 'IN_PROGRESS',
      createdAt: new Date(Date.now() - 86400_000 * 1).toISOString(),
      ownerReply: 'Serrurier programmé demain matin à 9h.',
    },
    {
      id: 'rep_3',
      spaceCode: 'C-105',
      occupantName: 'Ibrahima Sarr',
      occupantPhone: '+221 76 320 11 09',
      category: 'CLEANLINESS',
      title: 'Évacuation des déchets près de la rampe',
      description: 'Les bacs sont pleins depuis deux jours.',
      urgency: 'MEDIUM',
      status: 'AWAITING_CONFIRMATION',
      createdAt: new Date(Date.now() - 86400_000 * 3).toISOString(),
      ownerReply: 'Nettoyage effectué ce matin. Merci de confirmer que c’est bon.',
    },
  ];
  saveRepairTickets(tenantId, seed);
  return seed;
}

export function saveRepairTickets(tenantId: TenantId, tickets: RepairTicketItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${REPAIRS_PREFIX}${tenantId}`, JSON.stringify(tickets));
  } catch {
    // ignore
  }
}

export function loadReminderSettings(tenantId: TenantId): ReminderSettings {
  if (typeof window === 'undefined') return DEFAULT_REMINDER_SETTINGS;
  try {
    const raw = window.localStorage.getItem(`${REMINDER_SETTINGS_PREFIX}${tenantId}`);
    if (!raw) return DEFAULT_REMINDER_SETTINGS;
    return { ...DEFAULT_REMINDER_SETTINGS, ...(JSON.parse(raw) as Partial<ReminderSettings>) };
  } catch {
    return DEFAULT_REMINDER_SETTINGS;
  }
}

export function saveReminderSettings(tenantId: TenantId, settings: ReminderSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${REMINDER_SETTINGS_PREFIX}${tenantId}`, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export function loadReminderLogs(tenantId: TenantId): ReminderDispatchLog[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(`${REMINDER_LOGS_PREFIX}${tenantId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ReminderDispatchLog[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveReminderLogs(tenantId: TenantId, logs: ReminderDispatchLog[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${REMINDER_LOGS_PREFIX}${tenantId}`, JSON.stringify(logs));
  } catch {
    // ignore
  }
}

/**
 * Simule un cycle d'envoi de rappels en respectant strictement l'arrêt automatique
 * dès que le loyer est payé (`status === 'PAID'`).
 */
export function runReminderDispatchCycle(params: {
  tenantId: TenantId;
  settings: ReminderSettings;
  installments: Installment[];
  leases: Lease[];
  occupants: Occupant[];
  spaces: Space[];
  existingLogs: ReminderDispatchLog[];
}): { sentCount: number; skippedPaidCount: number; logs: ReminderDispatchLog[] } {
  const { tenantId, settings, installments, leases, occupants, spaces, existingLogs } = params;
  const leaseById = new Map(leases.map((l) => [l.id, l]));
  const occupantById = new Map(occupants.map((o) => [o.id, o]));
  const spaceById = new Map(spaces.map((s) => [s.id, s]));

  const created: ReminderDispatchLog[] = [];
  let sentCount = 0;
  let skippedPaidCount = 0;

  for (const inst of installments) {
    const lease = leaseById.get(inst.leaseId);
    if (!lease || lease.status !== 'ACTIVE') continue;
    const occupant = occupantById.get(lease.occupantId);
    const space = spaceById.get(lease.spaceId);
    if (!occupant || !space) continue;

    const remaining = Math.max(0, inst.dueAmountFcfa + inst.adjustedAmountFcfa - inst.paidAmountFcfa);
    if (inst.status === 'PAID' || remaining === 0) {
      if (settings.stopWhenPaid) {
        skippedPaidCount += 1;
        continue;
      }
    }

    const isOverdue = inst.status === 'OVERDUE' || inst.status === 'PARTIAL';
    if (isOverdue && !settings.enabledOverdue) continue;
    if (!isOverdue && !settings.enabledBeforeDue) continue;

    const channel: 'WHATSAPP' | 'SMS' = settings.channel === 'SMS' ? 'SMS' : 'WHATSAPP';
    created.push({
      id: `rem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      occupantName: occupant.fullName,
      occupantPhone: occupant.phone,
      spaceCode: space.code,
      periodLabel: inst.periodLabel,
      amountFcfa: remaining,
      kind: isOverdue ? 'OVERDUE' : 'BEFORE_DUE',
      channel,
      language: settings.language,
      sentAt: new Date().toISOString(),
      status: 'SENT',
    });
    sentCount += 1;
  }

  const nextLogs = [...created, ...existingLogs].slice(0, 50);
  saveReminderLogs(tenantId, nextLogs);
  return { sentCount, skippedPaidCount, logs: nextLogs };
}
