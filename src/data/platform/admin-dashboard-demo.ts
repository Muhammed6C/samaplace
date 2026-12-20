import type { Tenant, TenantSubscription, User } from '@core/contracts/domain-types';

export type DemoRevenueMonth = {
  monthKey: string;
  collectedFcfa: number;
  successfulPayments: number;
  failedPayments: number;
};

/** Totaux fictifs en FCFA pour enrichir les tendances du backoffice sans simuler de vrais encaissements. */
export const adminDashboardDemoRevenue: DemoRevenueMonth[] = [
  { monthKey: '2026-01', collectedFcfa: 1_280_000, successfulPayments: 74, failedPayments: 8 },
  { monthKey: '2026-02', collectedFcfa: 1_460_000, successfulPayments: 82, failedPayments: 11 },
  { monthKey: '2026-03', collectedFcfa: 1_390_000, successfulPayments: 79, failedPayments: 14 },
  { monthKey: '2026-04', collectedFcfa: 1_720_000, successfulPayments: 96, failedPayments: 9 },
  { monthKey: '2026-05', collectedFcfa: 1_940_000, successfulPayments: 108, failedPayments: 12 },
  { monthKey: '2026-06', collectedFcfa: 1_810_000, successfulPayments: 103, failedPayments: 16 },
  { monthKey: '2026-07', collectedFcfa: 2_260_000, successfulPayments: 127, failedPayments: 13 },
  { monthKey: '2026-08', collectedFcfa: 2_080_000, successfulPayments: 119, failedPayments: 18 },
  { monthKey: '2026-09', collectedFcfa: 2_570_000, successfulPayments: 145, failedPayments: 12 },
  { monthKey: '2026-10', collectedFcfa: 2_930_000, successfulPayments: 163, failedPayments: 15 },
  { monthKey: '2026-11', collectedFcfa: 3_180_000, successfulPayments: 176, failedPayments: 19 },
  { monthKey: '2026-12', collectedFcfa: 2_410_000, successfulPayments: 137, failedPayments: 17 },
];

type DemoClient = {
  name: string;
  slug: string;
  region: string;
  type: Tenant['type'];
  plan: Tenant['plan'];
  status: Tenant['status'];
  subscriptionStatus: TenantSubscription['status'];
  month: number;
  day: number;
};

/** Jeu de démonstration fictif, ancré dans des villes et marchés du Sénégal. */
const clients: DemoClient[] = [
  { name: 'Marché de Tilène · Démo', slug: 'demo-tilene', region: 'Dakar · Médina', type: 'MARKET', plan: 'PRO', status: 'ACTIVE', subscriptionStatus: 'ACTIVE', month: 0, day: 12 },
  { name: 'Coopérative des commerçants de Colobane · Démo', slug: 'demo-colobane', region: 'Dakar · Colobane', type: 'MARKET', plan: 'PRO', status: 'ACTIVE', subscriptionStatus: 'ACTIVE', month: 0, day: 24 },
  { name: 'Centre commercial de Thiès · Démo', slug: 'demo-thies', region: 'Thiès', type: 'MALL', plan: 'ENTERPRISE', status: 'ACTIVE', subscriptionStatus: 'ACTIVE', month: 1, day: 5 },
  { name: 'Espaces marchands de Pikine · Démo', slug: 'demo-pikine', region: 'Dakar · Pikine', type: 'MUNICIPALITY', plan: 'STARTER', status: 'ACTIVE', subscriptionStatus: 'ACTIVE', month: 1, day: 18 },
  { name: 'Marché central de Kaolack · Démo', slug: 'demo-kaolack', region: 'Kaolack', type: 'MARKET', plan: 'PRO', status: 'ACTIVE', subscriptionStatus: 'ACTIVE', month: 2, day: 3 },
  { name: 'Pôle commercial de Mbour · Démo', slug: 'demo-mbour', region: 'Thiès · Mbour', type: 'MALL', plan: 'PRO', status: 'ACTIVE', subscriptionStatus: 'ACTIVE', month: 2, day: 22 },
  { name: 'Marché Sor de Saint-Louis · Démo', slug: 'demo-sor', region: 'Saint-Louis', type: 'MARKET', plan: 'STARTER', status: 'ACTIVE', subscriptionStatus: 'ACTIVE', month: 3, day: 9 },
  { name: 'Village artisanal de Ziguinchor · Démo', slug: 'demo-ziguinchor', region: 'Ziguinchor', type: 'AGENCY', plan: 'PRO', status: 'ACTIVE', subscriptionStatus: 'ACTIVE', month: 3, day: 27 },
  { name: 'Marché Ocass de Touba · Démo', slug: 'demo-touba', region: 'Diourbel · Touba', type: 'MARKET', plan: 'ENTERPRISE', status: 'ACTIVE', subscriptionStatus: 'ACTIVE', month: 4, day: 7 },
  { name: 'Galerie marchande de Rufisque · Démo', slug: 'demo-rufisque', region: 'Dakar · Rufisque', type: 'MALL', plan: 'PRO', status: 'ACTIVE', subscriptionStatus: 'ACTIVE', month: 4, day: 19 },
  { name: 'Marché central de Louga · Démo', slug: 'demo-louga', region: 'Louga', type: 'MARKET', plan: 'STARTER', status: 'ACTIVE', subscriptionStatus: 'ACTIVE', month: 5, day: 2 },
  { name: 'Campus universitaire de Bambey · Démo', slug: 'demo-bambey', region: 'Diourbel · Bambey', type: 'CAMPUS', plan: 'PRO', status: 'ACTIVE', subscriptionStatus: 'ACTIVE', month: 5, day: 16 },
  { name: 'Marché central de Kolda · Démo', slug: 'demo-kolda', region: 'Kolda', type: 'MARKET', plan: 'PRO', status: 'ACTIVE', subscriptionStatus: 'ACTIVE', month: 6, day: 4 },
  { name: 'Zone commerciale de Diamniadio · Démo', slug: 'demo-diamniadio', region: 'Dakar · Diamniadio', type: 'MUNICIPALITY', plan: 'ENTERPRISE', status: 'ACTIVE', subscriptionStatus: 'ACTIVE', month: 6, day: 21 },
  { name: 'Marché central de Fatick · Démo', slug: 'demo-fatick', region: 'Fatick', type: 'MARKET', plan: 'STARTER', status: 'ACTIVE', subscriptionStatus: 'ACTIVE', month: 7, day: 8 },
  { name: 'Espaces marchands de Guédiawaye · Démo', slug: 'demo-guediawaye', region: 'Dakar · Guédiawaye', type: 'MUNICIPALITY', plan: 'PRO', status: 'ACTIVE', subscriptionStatus: 'ACTIVE', month: 7, day: 25 },
  { name: 'Marché central de Tambacounda · Démo', slug: 'demo-tamba', region: 'Tambacounda', type: 'MARKET', plan: 'PRO', status: 'ACTIVE', subscriptionStatus: 'ACTIVE', month: 8, day: 6 },
  { name: 'Résidences universitaires de l’UGB · Démo', slug: 'demo-ugb', region: 'Saint-Louis', type: 'CAMPUS', plan: 'ENTERPRISE', status: 'ACTIVE', subscriptionStatus: 'ACTIVE', month: 8, day: 17 },
  { name: 'Marché central de Diourbel · Démo', slug: 'demo-diourbel', region: 'Diourbel', type: 'MARKET', plan: 'STARTER', status: 'ACTIVE', subscriptionStatus: 'ACTIVE', month: 9, day: 2 },
  { name: 'Galerie commerçante de Saly · Démo', slug: 'demo-saly', region: 'Thiès · Saly', type: 'MALL', plan: 'PRO', status: 'ACTIVE', subscriptionStatus: 'ACTIVE', month: 9, day: 14 },
  { name: 'Marché central de Kaffrine · Démo', slug: 'demo-kaffrine', region: 'Kaffrine', type: 'MARKET', plan: 'STARTER', status: 'ACTIVE', subscriptionStatus: 'ACTIVE', month: 9, day: 26 },
  { name: 'Centre artisanal de Sédhiou · Démo', slug: 'demo-sedhiou', region: 'Sédhiou', type: 'AGENCY', plan: 'PRO', status: 'ACTIVE', subscriptionStatus: 'ACTIVE', month: 10, day: 5 },
  { name: 'Marché central de Matam · Démo', slug: 'demo-matam', region: 'Matam', type: 'MARKET', plan: 'STARTER', status: 'ACTIVE', subscriptionStatus: 'ACTIVE', month: 10, day: 18 },
  { name: 'Espaces professionnels de Diamaguène · Démo', slug: 'demo-diamaguene', region: 'Dakar · Pikine', type: 'AGENCY', plan: 'PRO', status: 'ACTIVE', subscriptionStatus: 'ACTIVE', month: 10, day: 29 },
  { name: 'Pôle marchand de Kédougou · Démo', slug: 'demo-kedougou', region: 'Kédougou', type: 'MARKET', plan: 'STARTER', status: 'ACTIVE', subscriptionStatus: 'ACTIVE', month: 11, day: 3 },
  { name: 'Marché municipal de Yeumbeul · Démo', slug: 'demo-yeumbeul', region: 'Dakar · Yeumbeul', type: 'MUNICIPALITY', plan: 'PRO', status: 'ACTIVE', subscriptionStatus: 'ACTIVE', month: 11, day: 3 },
  { name: 'Commerces du campus de Thiès · Démo', slug: 'demo-campus-thies', region: 'Thiès', type: 'CAMPUS', plan: 'PRO', status: 'ACTIVE', subscriptionStatus: 'TRIAL', month: 11, day: 8 },
  { name: 'Marché de Grand-Yoff · Démo', slug: 'demo-grand-yoff', region: 'Dakar · Grand-Yoff', type: 'MARKET', plan: 'STARTER', status: 'ACTIVE', subscriptionStatus: 'TRIAL', month: 11, day: 11 },
  { name: 'Galerie des commerçants de Mermoz · Démo', slug: 'demo-mermoz', region: 'Dakar · Mermoz', type: 'MALL', plan: 'PRO', status: 'ACTIVE', subscriptionStatus: 'TRIAL', month: 11, day: 14 },
  { name: 'Marché de Liberté 6 · Démo', slug: 'demo-liberte6', region: 'Dakar · Liberté 6', type: 'MARKET', plan: 'STARTER', status: 'ACTIVE', subscriptionStatus: 'TRIAL', month: 11, day: 16 },
  { name: 'Espace commercial de Ngor · Démo', slug: 'demo-ngor', region: 'Dakar · Ngor', type: 'MALL', plan: 'PRO', status: 'ACTIVE', subscriptionStatus: 'TRIAL', month: 11, day: 18 },
  { name: 'Marché de Grand-Médine · Démo', slug: 'demo-grand-medine', region: 'Dakar · Parcelles Assainies', type: 'MARKET', plan: 'STARTER', status: 'ACTIVE', subscriptionStatus: 'EXPIRED', month: 8, day: 11 },
  { name: 'Pôle marchand de Bignona · Démo', slug: 'demo-bignona', region: 'Ziguinchor · Bignona', type: 'MARKET', plan: 'PRO', status: 'ACTIVE', subscriptionStatus: 'EXPIRED', month: 6, day: 13 },
  { name: 'Centre commercial de Tivaouane · Démo', slug: 'demo-tivaouane', region: 'Thiès · Tivaouane', type: 'MALL', plan: 'PRO', status: 'SUSPENDED', subscriptionStatus: 'SUSPENDED', month: 4, day: 23 },
  { name: 'Marché de Dalifort · Démo', slug: 'demo-dalifort', region: 'Dakar · Dalifort', type: 'MARKET', plan: 'STARTER', status: 'SUSPENDED', subscriptionStatus: 'SUSPENDED', month: 2, day: 28 },
];

const planIds: Record<Tenant['plan'], string> = {
  STARTER: 'plan_starter', PRO: 'plan_pro', ENTERPRISE: 'plan_enterprise',
};

const enabledModules: Tenant['enabledModules'] = [
  'institution-setup', 'occupants-leases', 'payments-receipts', 'arrears-incidents', 'analytics-reconciliation',
];

function dateAt(month: number, day: number) {
  return new Date(Date.UTC(2026, month, day, 9)).toISOString();
}

export const adminDashboardDemoTenants: Tenant[] = clients.map((client, index) => {
  const createdAt = dateAt(client.month, client.day);
  const quotas = client.plan === 'ENTERPRISE' ? { spaces: 2500, agents: 100 }
    : client.plan === 'PRO' ? { spaces: 500, agents: 20 }
      : { spaces: 150, agents: 5 };
  return {
    id: `ten_demo_${String(index + 1).padStart(2, '0')}`,
    slug: client.slug,
    name: client.name,
    region: client.region,
    type: client.type,
    status: client.status,
    plan: client.plan,
    maxSpacesQuota: quotas.spaces,
    maxAgentsQuota: quotas.agents,
    enabledModules: enabledModules.slice(),
    createdAt,
  };
});

export const adminDashboardDemoSubscriptions: TenantSubscription[] = clients.map((client, index) => {
  const startsAt = dateAt(client.month, client.day);
  const isTrial = client.subscriptionStatus === 'TRIAL';
  const isExpired = client.subscriptionStatus === 'EXPIRED';
  return {
    id: `sub_demo_${String(index + 1).padStart(2, '0')}`,
    tenant_id: `ten_demo_${String(index + 1).padStart(2, '0')}`,
    planId: planIds[client.plan],
    status: client.subscriptionStatus,
    startsAt,
    endsAt: isTrial ? dateAt(11, Math.min(client.day + 14, 31)) : isExpired ? dateAt(client.month, Math.min(client.day + 14, 28)) : null,
    createdAt: startsAt,
  };
});

const ownerNames = [
  'Awa Diouf', 'Mamadou Ba', 'Khady Fall', 'Ousmane Ndiaye', 'Mariama Sarr', 'Ibrahima Diallo',
  'Fatou Cissé', 'Abdoulaye Kane', 'Ndeye Sokhna Seck', 'Alioune Faye', 'Aminata Gaye', 'Cheikh Mbaye',
  'Rokhaya Sy', 'Moussa Thiam', 'Bineta Diop', 'Babacar Guèye', 'Astou Sow', 'Pape Sène',
  'Mame Aïssatou Camara', 'Moustapha Niang', 'Yacine Dieng', 'Modou Lô', 'Seynabou Ba', 'El Hadji Ndiour',
  'Aïda Samb', 'Serigne Fallou Diop', 'Mame Diarra Kane', 'Abdou Aziz Cissé', 'Coumba Touré', 'Lamine Mbodj',
  'Adama Dramé', 'Matar Sylla', 'Mbayang Thiaw', 'Penda Dia',
];

export const adminDashboardDemoUsers: User[] = adminDashboardDemoTenants.map((tenant, index) => ({
  id: `usr_demo_owner_${String(index + 1).padStart(2, '0')}`,
  phone: `+22177010${String(index + 1).padStart(4, '0')}`,
  fullName: `${ownerNames[index] ?? `Gestionnaire démo ${index + 1}`} · Démo`,
  role: 'INSTITUTION_ADMIN',
  tenantId: tenant.id,
  preferredLocale: index % 5 === 0 ? 'wo' : 'fr',
  status: 'ACTIVE',
}));

