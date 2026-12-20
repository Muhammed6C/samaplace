import type { SubscriptionPlan, SupportedLocale, UserRole } from '@core/contracts/domain-types';
import { db } from '@core/persistence/indexeddb/schema';

export interface PortalSpaceMembership {
  tenantId: string;
  spaceName: string;
  city: string;
  role: UserRole;
  route: string;
}

export interface PortalAccount {
  id: string;
  fullName: string;
  phone: string;
  loginId: string;
  password: string;
  mustChangePassword: boolean;
  selectedPlanId?: string;
  selectedPlanName?: string;
  role: UserRole;
  demoLoginPhone: string;
  spaces: PortalSpaceMembership[];
}

export interface PortalDeviceSession {
  id: string;
  deviceName: string;
  platform: string;
  location: string;
  lastActiveAt: string;
  current: boolean;
  revoked: boolean;
}

export interface OtpChallengeState {
  phone: string;
  code: string;
  expiresAt: number;
  attemptsLeft: number;
  lockedUntil: number | null;
}

const MAX_OTP_ATTEMPTS = 5;
const LOCKOUT_MS = 5 * 60 * 1000; // 5 minutes de blocage anti-piratage
const OTP_TTL_MS = 5 * 60 * 1000;

const ACCOUNTS_KEY = 'samaplace:auth-portal:accounts:v1';
const DEVICES_KEY = 'samaplace:auth-portal:devices:v1';
const LOCKS_KEY = 'samaplace:auth-portal:locks:v1';

export const DEMO_ACCOUNTS: PortalAccount[] = [
  {
    id: 'acc_saas_admin',
    fullName: 'Administrateur SaaS SamaPlace',
    phone: '+221 77 000 00 01',
    loginId: 'SP-ADM-0001',
    password: 'Sama@2026',
    mustChangePassword: false,
    role: 'SAMAPLACE_ADMIN',
    demoLoginPhone: '+221770000001',
    spaces: [
      {
        tenantId: 'PLATFORM',
        spaceName: 'Console SaaS SamaPlace',
        city: 'Dakar',
        role: 'SAMAPLACE_ADMIN',
        route: '/saas',
      },
    ],
  },
  {
    id: 'acc_owner_sandaga',
    fullName: 'Fatou Ndiaye (Propriétaire)',
    phone: '+221 77 000 00 02',
    loginId: 'SP-PRO-0002',
    password: 'Sama@0002',
    mustChangePassword: true,
    role: 'INSTITUTION_ADMIN',
    demoLoginPhone: '+221770000002',
    spaces: [
      {
        tenantId: 'tenant_sandaga',
        spaceName: 'Halle Principale Sandaga',
        city: 'Dakar',
        role: 'INSTITUTION_ADMIN',
        route: '/proprietaire',
      },
    ],
  },
  {
    id: 'acc_occupant_multi',
    fullName: 'Aminata Fall (Occupant)',
    phone: '+221 77 123 45 67',
    loginId: 'SP-OCC-4567',
    password: 'Sama@4567',
    mustChangePassword: true,
    role: 'OCCUPANT',
    demoLoginPhone: '+221771234567',
    spaces: [
      {
        tenantId: 'tenant_sandaga',
        spaceName: 'Marché Sandaga · Boutique A-101',
        city: 'Dakar',
        role: 'OCCUPANT',
        route: '/occupant',
      },
      {
        tenantId: 'tenant_tilene',
        spaceName: 'Marché Tilène · Étal B-12',
        city: 'Dakar',
        role: 'OCCUPANT',
        route: '/occupant',
      },
    ],
  },
];

export const DEFAULT_DEVICES: PortalDeviceSession[] = [
  {
    id: 'dev_current',
    deviceName: 'Navigateur actuel (cet appareil)',
    platform: 'Web · Chrome',
    location: 'Dakar, Sénégal',
    lastActiveAt: new Date().toISOString(),
    current: true,
    revoked: false,
  },
  {
    id: 'dev_samsung',
    deviceName: 'Samsung Galaxy A54',
    platform: 'Android · App mobile',
    location: 'Pikine, Sénégal',
    lastActiveAt: new Date(Date.now() - 3600_000 * 4).toISOString(),
    current: false,
    revoked: false,
  },
  {
    id: 'dev_iphone',
    deviceName: 'iPhone 13',
    platform: 'iOS · Safari',
    location: 'Thiès, Sénégal',
    lastActiveAt: new Date(Date.now() - 86400_000 * 2).toISOString(),
    current: false,
    revoked: false,
  },
];

export function normalizePhone221(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 9 && /^7[05678]/.test(digits)) {
    return `+221 ${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5, 7)} ${digits.slice(7, 9)}`;
  }
  if (digits.length === 12 && /^2217[05678]/.test(digits)) {
    const local = digits.slice(3);
    return `+221 ${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5, 7)} ${local.slice(7, 9)}`;
  }
  return raw.trim();
}

export function isValidPhone221(raw: string): boolean {
  const digits = raw.replace(/\D/g, '');
  return (
    (digits.length === 9 && /^7[05678]\d{7}$/.test(digits)) ||
    (digits.length === 12 && /^2217[05678]\d{7}$/.test(digits))
  );
}

export function phoneKey(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  return digits.length === 12 && digits.startsWith('221') ? digits.slice(3) : digits;
}

function buildDefaultCredentials(role: UserRole, phone: string): { loginId: string; password: string } {
  const digits = phone.replace(/\D/g, '');
  const tail = digits.slice(-4) || String(Math.floor(1000 + Math.random() * 9000));
  const prefix = role === 'INSTITUTION_ADMIN' ? 'SP-PRO' : role === 'OCCUPANT' ? 'SP-OCC' : 'SP-ADM';
  return {
    loginId: `${prefix}-${tail}`,
    password: `Sama@${tail}`,
  };
}

export function verifyPasswordLogin(
  accounts: PortalAccount[],
  identifier: string,
  password: string
): PortalAccount | null {
  const cleanId = identifier.trim().toLowerCase();
  const cleanPhone = phoneKey(identifier);
  return (
    accounts.find((acc) => {
      const idMatch =
        acc.loginId.toLowerCase() === cleanId ||
        (cleanPhone.length >= 9 && phoneKey(acc.phone) === cleanPhone);
      return idMatch && acc.password === password;
    }) ?? null
  );
}

export function updateAccountPassword(
  accounts: PortalAccount[],
  accountId: string,
  currentPassword: string,
  newPassword: string
): { accounts: PortalAccount[]; updated: PortalAccount } {
  const target = accounts.find((a) => a.id === accountId);
  if (!target) throw new Error('ACCOUNT_NOT_FOUND');
  if (target.password !== currentPassword) throw new Error('INVALID_CURRENT_PASSWORD');
  if (newPassword.trim().length < 6) throw new Error('PASSWORD_TOO_SHORT');

  const updated: PortalAccount = {
    ...target,
    password: newPassword.trim(),
    mustChangePassword: false,
  };
  const next = accounts.map((a) => (a.id === accountId ? updated : a));
  savePortalAccounts(next);
  return { accounts: next, updated };
}

export function setActivePortalAccountId(accountId: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem('samaplace:auth-portal:active-account-id', accountId);
  } catch {
    // ignore
  }
}

export function getActivePortalAccount(): PortalAccount | null {
  if (typeof window === 'undefined') return null;
  const accounts = loadPortalAccounts();
  const activeId = window.localStorage.getItem('samaplace:auth-portal:active-account-id');
  if (activeId) {
    const found = accounts.find((a) => a.id === activeId);
    if (found) return found;
  }
  return accounts.find((a) => a.role === 'INSTITUTION_ADMIN') ?? null;
}

export function loadPortalAccounts(): PortalAccount[] {
  if (typeof window === 'undefined') return DEMO_ACCOUNTS;
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return DEMO_ACCOUNTS;
    const saved = JSON.parse(raw) as PortalAccount[];
    if (!Array.isArray(saved) || saved.length === 0) return DEMO_ACCOUNTS;
    return saved.map((acc) => {
      if (acc.loginId && acc.password) return acc;
      const creds = buildDefaultCredentials(acc.role, acc.phone);
      return {
        ...acc,
        loginId: acc.loginId || creds.loginId,
        password: acc.password || creds.password,
        mustChangePassword: acc.mustChangePassword ?? true,
      };
    });
  } catch {
    return DEMO_ACCOUNTS;
  }
}

export function savePortalAccounts(accounts: PortalAccount[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // ignore quota errors
  }
}

export function findAccountByPhone(accounts: PortalAccount[], phone: string): PortalAccount | null {
  const key = phoneKey(phone);
  if (!key) return null;
  return accounts.find((acc) => phoneKey(acc.phone) === key) ?? null;
}

function loadLockMap(): Record<string, number> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(LOCKS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, number>) : {};
  } catch {
    return {};
  }
}

function saveLockMap(map: Record<string, number>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCKS_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function getPhoneLockUntil(phone: string): number | null {
  const key = phoneKey(phone);
  if (!key) return null;
  const locks = loadLockMap();
  const until = locks[key];
  if (!until || until <= Date.now()) return null;
  return until;
}

export function setPhoneLock(phone: string, until: number): void {
  const key = phoneKey(phone);
  if (!key) return;
  const locks = loadLockMap();
  locks[key] = until;
  saveLockMap(locks);
}

export function createSmsOtpChallenge(phone: string): OtpChallengeState {
  const normalized = normalizePhone221(phone);
  const lockedUntil = getPhoneLockUntil(normalized);
  const code = String(Math.floor(100000 + Math.random() * 900000));
  return {
    phone: normalized,
    code,
    expiresAt: Date.now() + OTP_TTL_MS,
    attemptsLeft: MAX_OTP_ATTEMPTS,
    lockedUntil,
  };
}

export function verifySmsOtpCode(
  challenge: OtpChallengeState,
  enteredCode: string
): {
  ok: boolean;
  reason?: 'LOCKED' | 'EXPIRED' | 'INVALID';
  nextChallenge: OtpChallengeState;
} {
  const now = Date.now();
  if (challenge.lockedUntil && challenge.lockedUntil > now) {
    return { ok: false, reason: 'LOCKED', nextChallenge: challenge };
  }
  if (now > challenge.expiresAt) {
    return { ok: false, reason: 'EXPIRED', nextChallenge: challenge };
  }
  if (enteredCode.trim() === challenge.code) {
    return { ok: true, nextChallenge: challenge };
  }

  const remaining = Math.max(0, challenge.attemptsLeft - 1);
  if (remaining === 0) {
    const lockedUntil = now + LOCKOUT_MS;
    setPhoneLock(challenge.phone, lockedUntil);
    return {
      ok: false,
      reason: 'LOCKED',
      nextChallenge: { ...challenge, attemptsLeft: 0, lockedUntil },
    };
  }

  return {
    ok: false,
    reason: 'INVALID',
    nextChallenge: { ...challenge, attemptsLeft: remaining },
  };
}

export const FALLBACK_SAAS_PLANS: Array<{
  id: string;
  name: string;
  description: string;
  priceFcfa: number;
  maxSpaces: number;
}> = [
  {
    id: 'plan_essentiel',
    name: 'Essentiel',
    description: 'Idéal pour un premier immeuble ou marché.',
    priceFcfa: 15000,
    maxSpaces: 25,
  },
  {
    id: 'plan_pro',
    name: 'Pro',
    description: 'Multi-sites, rappels automatiques et exports.',
    priceFcfa: 35000,
    maxSpaces: 150,
  },
  {
    id: 'plan_entreprise',
    name: 'Entreprise',
    description: 'Patrimoine étendu et gestion d’équipe avancée.',
    priceFcfa: 75000,
    maxSpaces: 1000,
  },
];

export interface PortalSaasOffer {
  id: string;
  name: string;
  description: string;
  priceFcfa: number;
  maxSpaces: number;
}

export async function loadActiveSaasOffers(): Promise<PortalSaasOffer[]> {
  try {
    const plans: SubscriptionPlan[] = await db.subscriptionPlans.toArray();
    const active = plans.filter((p) => p.status === 'ACTIVE');
    if (active.length > 0) {
      return active.map((p) => ({
        id: p.id,
        name: p.name,
        description: p.description,
        priceFcfa: p.priceFcfa,
        maxSpaces: p.limits.maxSpaces,
      }));
    }
  } catch {
    // fallback below
  }
  return FALLBACK_SAAS_PLANS;
}

/** #2 — Inscription du Propriétaire avec choix d'offre SaaS et mot de passe choisi */
export function registerOwnerWithSaasPlan(
  accounts: PortalAccount[],
  input: {
    planId: string;
    planName: string;
    fullName: string;
    phone: string;
    spaceName?: string;
    city?: string;
    password: string;
  }
): { account: PortalAccount; accounts: PortalAccount[] } {
  const fullName = input.fullName.trim();
  const phone = normalizePhone221(input.phone);
  const spaceName = (input.spaceName ?? '').trim() || `Espace ${fullName}`;
  const city = (input.city ?? '').trim() || 'Dakar';
  const password = input.password.trim();

  if (!input.planId) throw new Error('PLAN_REQUIRED');
  if (!fullName || !isValidPhone221(phone)) {
    throw new Error('INVALID_FORM');
  }
  if (password.length < 6) {
    throw new Error('PASSWORD_TOO_SHORT');
  }

  const existing = findAccountByPhone(accounts, phone);
  if (existing) throw new Error('PHONE_EXISTS');

  const creds = buildDefaultCredentials('INSTITUTION_ADMIN', phone);
  const account: PortalAccount = {
    id: `acc_owner_${Date.now()}`,
    fullName,
    phone,
    loginId: creds.loginId,
    password,
    mustChangePassword: false,
    selectedPlanId: input.planId,
    selectedPlanName: input.planName,
    role: 'INSTITUTION_ADMIN',
    demoLoginPhone: '+221770000002',
    spaces: [
      {
        tenantId: `tenant_${Date.now()}`,
        spaceName,
        city,
        role: 'INSTITUTION_ADMIN',
        route: '/proprietaire',
      },
    ],
  };

  const next = [account, ...accounts];
  savePortalAccounts(next);
  return { account, accounts: next };
}

/** #3 — Inscription de l'Occupant avec code d'invitation du Propriétaire */
export function registerOccupantWithSpaceCode(
  accounts: PortalAccount[],
  input: {
    fullName: string;
    phone: string;
    inviteCode: string;
  }
): { account: PortalAccount; accounts: PortalAccount[] } {
  const fullName = input.fullName.trim();
  const phone = normalizePhone221(input.phone);
  const code = input.inviteCode.trim().toUpperCase();

  if (!fullName || !isValidPhone221(phone)) throw new Error('INVALID_FORM');
  if (!/^SP-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code) && code.length < 6) {
    throw new Error('INVALID_SPACE_CODE');
  }

  const existing = findAccountByPhone(accounts, phone);
  const newMembership: PortalSpaceMembership = {
    tenantId: `tenant_${code}`,
    spaceName: `Espace ${code}`,
    city: 'Dakar',
    role: 'OCCUPANT',
    route: '/occupant',
  };

  if (existing) {
    const updated: PortalAccount = {
      ...existing,
      spaces: existing.spaces.some((s) => s.tenantId === newMembership.tenantId)
        ? existing.spaces
        : [...existing.spaces, newMembership],
    };
    const next = accounts.map((a) => (a.id === existing.id ? updated : a));
    savePortalAccounts(next);
    return { account: updated, accounts: next };
  }

  const creds = buildDefaultCredentials('OCCUPANT', phone);
  const account: PortalAccount = {
    id: `acc_occ_${Date.now()}`,
    fullName,
    phone,
    loginId: creds.loginId,
    password: creds.password,
    mustChangePassword: true,
    role: 'OCCUPANT',
    demoLoginPhone: '+221771234567',
    spaces: [newMembership],
  };
  const next = [account, ...accounts];
  savePortalAccounts(next);
  return { account, accounts: next };
}

/** #5 — Gestion des appareils connectés */
export function loadPortalDevices(): PortalDeviceSession[] {
  if (typeof window === 'undefined') return DEFAULT_DEVICES;
  try {
    const raw = window.localStorage.getItem(DEVICES_KEY);
    if (!raw) return DEFAULT_DEVICES;
    const parsed = JSON.parse(raw) as PortalDeviceSession[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_DEVICES;
  } catch {
    return DEFAULT_DEVICES;
  }
}

export function savePortalDevices(devices: PortalDeviceSession[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DEVICES_KEY, JSON.stringify(devices));
  } catch {
    // ignore
  }
}

export function getInitialQueryInviteParams(): {
  occupantCode: string;
  ownerToken: string;
  localeHint: SupportedLocale | null;
} {
  if (typeof window === 'undefined') {
    return { occupantCode: '', ownerToken: '', localeHint: null };
  }
  const params = new URLSearchParams(window.location.search);
  const occupantCode = (params.get('invite') ?? params.get('code') ?? '').trim().toUpperCase();
  const ownerToken = (params.get('ownerInvite') ?? params.get('token') ?? '').trim();
  const lang = params.get('lang');
  const localeHint: SupportedLocale | null = lang === 'wo' ? 'wo' : lang === 'fr' ? 'fr' : null;
  return { occupantCode, ownerToken, localeHint };
}
