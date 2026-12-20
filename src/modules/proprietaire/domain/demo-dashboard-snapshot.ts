import type {
  BillingRule,
  Incident,
  Installment,
  Lease,
  Occupant,
  PaymentIntent,
  PayoutConfiguration,
  Site,
  Space,
  TeamMember,
  Zone,
} from '@core/contracts/domain-types';

export type DemoDashboardData = {
  sites: Site[];
  zones: Zone[];
  spaces: Space[];
  billingRule: BillingRule | null;
  payout: PayoutConfiguration | null;
  team: TeamMember[];
  leases: Lease[];
  occupants: Occupant[];
  installments: Installment[];
  payments: PaymentIntent[];
  incidents: Incident[];
};

/**
 * Jeu de données simulées isolé dans `src/modules/proprietaire/` (zéro conflit avec `src/data/`).
 * Permet de visualiser immédiatement l'évolution multi-mois, les sites, l'occupation et les signalements.
 */
export function buildProprietaireDemoSnapshot(tenantId: string): DemoDashboardData {
  const sites: Site[] = [
    { id: 'demo_site_1', tenant_id: tenantId, name: 'Halle Sandaga', city: 'Dakar', archivedAt: null },
    { id: 'demo_site_2', tenant_id: tenantId, name: 'Annexe Tilène', city: 'Dakar', archivedAt: null },
    { id: 'demo_site_3', tenant_id: tenantId, name: 'Galerie Plateau', city: 'Dakar', archivedAt: null },
  ];

  const zones: Zone[] = [
    { id: 'demo_z1', tenant_id: tenantId, siteId: 'demo_site_1', name: 'Allée Centrale', archivedAt: null },
    { id: 'demo_z2', tenant_id: tenantId, siteId: 'demo_site_2', name: 'Cour Nord', archivedAt: null },
    { id: 'demo_z3', tenant_id: tenantId, siteId: 'demo_site_3', name: 'Rez-de-chaussée', archivedAt: null },
  ];

  const spaces: Space[] = [
    // 14 occupés, 4 disponibles, 2 en travaux = 20 locaux
    ...Array.from({ length: 6 }, (_, i) => ({
      id: `demo_sp_1_${i}`,
      tenant_id: tenantId,
      zoneId: 'demo_z1',
      code: `S-${101 + i}`,
      category: 'Boutique',
      monthlyRentFcfa: 75000,
      occupancyStatus: (i < 5 ? 'OCCUPIED' : 'AVAILABLE') as Space['occupancyStatus'],
    })),
    ...Array.from({ length: 7 }, (_, i) => ({
      id: `demo_sp_2_${i}`,
      tenant_id: tenantId,
      zoneId: 'demo_z2',
      code: `T-${201 + i}`,
      category: 'Stand',
      monthlyRentFcfa: 45000,
      occupancyStatus: (i < 5 ? 'OCCUPIED' : i === 5 ? 'AVAILABLE' : 'MAINTENANCE') as Space['occupancyStatus'],
    })),
    ...Array.from({ length: 7 }, (_, i) => ({
      id: `demo_sp_3_${i}`,
      tenant_id: tenantId,
      zoneId: 'demo_z3',
      code: `P-${301 + i}`,
      category: 'Bureau',
      monthlyRentFcfa: 120000,
      occupancyStatus: (i < 4 ? 'OCCUPIED' : i < 6 ? 'AVAILABLE' : 'MAINTENANCE') as Space['occupancyStatus'],
    })),
  ];

  const leases: Lease[] = [
    { id: 'demo_l1', tenant_id: tenantId, occupantId: 'demo_occ_1', spaceId: 'demo_sp_1_0', monthlyRentFcfa: 375000, startDate: '2026-01-01', endDate: null, status: 'ACTIVE', version: 1 },
    { id: 'demo_l2', tenant_id: tenantId, occupantId: 'demo_occ_2', spaceId: 'demo_sp_2_0', monthlyRentFcfa: 225000, startDate: '2026-01-01', endDate: null, status: 'ACTIVE', version: 1 },
    { id: 'demo_l3', tenant_id: tenantId, occupantId: 'demo_occ_3', spaceId: 'demo_sp_3_0', monthlyRentFcfa: 480000, startDate: '2026-01-01', endDate: null, status: 'ACTIVE', version: 1 },
  ];

  const periods = [
    { label: '2026-07', sandagaPaid: 360000, tilenePaid: 205000, plateauPaid: 450000, overdue: false },
    { label: '2026-08', sandagaPaid: 375000, tilenePaid: 215000, plateauPaid: 480000, overdue: false },
    { label: '2026-09', sandagaPaid: 340000, tilenePaid: 195000, plateauPaid: 420000, overdue: true },
    { label: '2026-10', sandagaPaid: 375000, tilenePaid: 225000, plateauPaid: 460000, overdue: false },
    { label: '2026-11', sandagaPaid: 320000, tilenePaid: 185000, plateauPaid: 410000, overdue: true },
    { label: '2026-12', sandagaPaid: 295000, tilenePaid: 165000, plateauPaid: 380000, overdue: true },
  ];

  const installments: Installment[] = [];
  periods.forEach((p, idx) => {
    const dueDate = `${p.label}-05`;
    installments.push(
      {
        id: `demo_inst_1_${idx}`,
        tenant_id: tenantId,
        leaseId: 'demo_l1',
        periodLabel: p.label,
        dueDate,
        dueAmountFcfa: 375000,
        paidAmountFcfa: p.sandagaPaid,
        adjustedAmountFcfa: 0,
        status: p.sandagaPaid >= 375000 ? 'PAID' : p.overdue ? 'OVERDUE' : 'PARTIAL',
        version: 1,
      },
      {
        id: `demo_inst_2_${idx}`,
        tenant_id: tenantId,
        leaseId: 'demo_l2',
        periodLabel: p.label,
        dueDate,
        dueAmountFcfa: 225000,
        paidAmountFcfa: p.tilenePaid,
        adjustedAmountFcfa: 0,
        status: p.tilenePaid >= 225000 ? 'PAID' : p.overdue ? 'OVERDUE' : 'PARTIAL',
        version: 1,
      },
      {
        id: `demo_inst_3_${idx}`,
        tenant_id: tenantId,
        leaseId: 'demo_l3',
        periodLabel: p.label,
        dueDate,
        dueAmountFcfa: 480000,
        paidAmountFcfa: p.plateauPaid,
        adjustedAmountFcfa: 0,
        status: p.plateauPaid >= 480000 ? 'PAID' : p.overdue ? 'OVERDUE' : 'PARTIAL',
        version: 1,
      }
    );
  });

  const payments: PaymentIntent[] = [
    {
      id: 'demo_pay_1',
      tenant_id: tenantId,
      installmentId: 'demo_inst_1_5',
      idempotencyKey: 'demo_key_1',
      provider: 'WAVE',
      principalFcfa: 75000,
      feeFcfa: 750,
      totalChargedFcfa: 75750,
      payerPhone: '+221771234567',
      initiatedByRole: 'OCCUPANT',
      status: 'PENDING_24H',
      externalTxRef: 'WV-DEMO-01',
      failureReason: null,
      createdAt: '2026-12-19T11:20:00Z',
      updatedAt: '2026-12-19T11:20:00Z',
    },
    {
      id: 'demo_pay_2',
      tenant_id: tenantId,
      installmentId: 'demo_inst_3_5',
      idempotencyKey: 'demo_key_2',
      provider: 'ORANGE_MONEY',
      principalFcfa: 120000,
      feeFcfa: 1200,
      totalChargedFcfa: 121200,
      payerPhone: '+221775551122',
      initiatedByRole: 'OCCUPANT',
      status: 'PENDING_24H',
      externalTxRef: 'OM-DEMO-02',
      failureReason: null,
      createdAt: '2026-12-19T14:05:00Z',
      updatedAt: '2026-12-19T14:05:00Z',
    },
  ];

  const incidents: Incident[] = [
    {
      id: 'demo_inc_1',
      tenant_id: tenantId,
      spaceId: 'demo_sp_1_1',
      reporterUserId: 'demo_occ_1',
      category: 'INFRASTRUCTURE',
      description: 'Panne d’éclairage dans le couloir principal de la Halle Sandaga',
      mediaBlobId: null,
      status: 'OPEN',
      createdAt: '2026-12-20T01:15:00Z',
    },
    {
      id: 'demo_inc_2',
      tenant_id: tenantId,
      spaceId: 'demo_sp_2_2',
      reporterUserId: 'demo_occ_2',
      category: 'SECURITY',
      description: 'Serrure de la grille d’entrée nord endommagée',
      mediaBlobId: null,
      status: 'IN_PROGRESS',
      createdAt: '2026-12-19T16:40:00Z',
    },
    {
      id: 'demo_inc_3',
      tenant_id: tenantId,
      spaceId: 'demo_sp_3_1',
      reporterUserId: 'demo_occ_3',
      category: 'CLEANING',
      description: 'Évacuation des déchets en attente côté cour',
      mediaBlobId: null,
      status: 'RESOLVED',
      createdAt: '2026-12-18T10:10:00Z',
    },
    {
      id: 'demo_inc_4',
      tenant_id: tenantId,
      spaceId: 'demo_sp_1_3',
      reporterUserId: 'demo_occ_1',
      category: 'DISPUTE',
      description: 'Paiement Wave débité mais non encore rapproché',
      mediaBlobId: null,
      status: 'OPEN',
      createdAt: '2026-12-17T09:30:00Z',
    },
    {
      id: 'demo_inc_5',
      tenant_id: tenantId,
      spaceId: 'demo_sp_2_0',
      reporterUserId: 'demo_occ_2',
      category: 'INFRASTRUCTURE',
      description: 'Fuite d’eau signalée près du compteur',
      mediaBlobId: null,
      status: 'RESOLVED',
      createdAt: '2026-12-15T14:00:00Z',
    },
    {
      id: 'demo_inc_6',
      tenant_id: tenantId,
      spaceId: 'demo_sp_3_2',
      reporterUserId: 'demo_occ_3',
      category: 'CLEANING',
      description: 'Nettoyage complet des escaliers effectué',
      mediaBlobId: null,
      status: 'RESOLVED',
      createdAt: '2026-12-12T08:45:00Z',
    },
    {
      id: 'demo_inc_7',
      tenant_id: tenantId,
      spaceId: 'demo_sp_1_2',
      reporterUserId: 'demo_occ_1',
      category: 'SECURITY',
      description: 'Caméra d’angle à réorienter sur l’allée B',
      mediaBlobId: null,
      status: 'RESOLVED',
      createdAt: '2026-12-10T11:20:00Z',
    },
    {
      id: 'demo_inc_8',
      tenant_id: tenantId,
      spaceId: 'demo_sp_2_4',
      reporterUserId: 'demo_occ_2',
      category: 'INFRASTRUCTURE',
      description: 'Prise électrique défectueuse dans le stand T-205',
      mediaBlobId: null,
      status: 'IN_PROGRESS',
      createdAt: '2026-12-08T15:50:00Z',
    },
  ];

  return {
    sites,
    zones,
    spaces,
    billingRule: {
      id: 'demo_rule',
      tenant_id: tenantId,
      periodicity: 'MONTHLY',
      dueDayOfMonth: 5,
      gracePeriodDays: 3,
      prorataMode: 'EXACT_DAYS_CEIL',
      aggregatorFeePercentBp: 100,
      latePenaltyPercentBp: 500,
    },
    payout: {
      id: 'demo_payout',
      tenant_id: tenantId,
      provider: 'WAVE',
      accountHolder: 'Marché Sandaga',
      accountLast4: '4567',
      status: 'VERIFIED',
      updatedAt: '2026-12-01T10:00:00Z',
      verifiedAt: '2026-12-01T10:05:00Z',
    },
    team: [],
    leases,
    occupants: [],
    installments,
    payments,
    incidents,
  };
}
