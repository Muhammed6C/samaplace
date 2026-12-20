import type { PlatformSetting, PlatformSettingCategory } from '@core/contracts/domain-types';
import type { PlatformSettingsPort } from '@core/contracts/ports';
import { assertAnyPlatformPermission, assertPlatformPermission } from '@core/domain-engines/platform-rbac';
import { auditService } from '@core/audit';
import { useAuthStore } from '@modules/auth/application/useAuthStore';
import { simulateNetworkLatency } from '@core/sandbox';

const STORAGE_KEY = 'samaplace:platform:settings:v1';
const DEFAULTS: Omit<PlatformSetting, 'updatedAt' | 'updatedByUserId'>[] = [
  { key: 'identity.name', category: 'IDENTITY', value: 'SamaPlace' },
  { key: 'identity.supportPhone', category: 'IDENTITY', value: '+221770000001' },
  { key: 'billing.currencyCode', category: 'BILLING', value: 'XOF' },
  { key: 'billing.timezone', category: 'BILLING', value: 'Africa/Dakar' },
  { key: 'notifications.paymentFailureSms', category: 'NOTIFICATIONS', value: true },
  { key: 'notifications.renewalReminderDays', category: 'NOTIFICATIONS', value: 3 },
  { key: 'security.trialDurationDays', category: 'SECURITY', value: 14 },
];
const systemActor = 'system';

export class LocalPlatformSettingsAdapter implements PlatformSettingsPort {
  async listPlatformSettings(category?: PlatformSettingCategory): Promise<PlatformSetting[]> {
    await simulateNetworkLatency();
    await assertAnyPlatformPermission(useAuthStore.getState().session?.user.id, ['settings:read', 'settings:manage']);
    let stored: PlatformSetting[] = [];
    try { stored = JSON.parse(globalThis.localStorage.getItem(STORAGE_KEY) ?? '[]') as PlatformSetting[]; } catch { stored = []; }
    const byKey = new Map(stored.map((setting) => [setting.key, setting]));
    const settings = DEFAULTS.map((definition) => byKey.get(definition.key) ?? {
      ...definition, updatedByUserId: systemActor, updatedAt: new Date(0).toISOString(),
    });
    return settings.filter((setting) => !category || setting.category === category).sort((a, b) => a.key.localeCompare(b.key));
  }

  async savePlatformSetting(input: Pick<PlatformSetting, 'key' | 'category' | 'value'>): Promise<PlatformSetting> {
    await simulateNetworkLatency();
    const actorId = useAuthStore.getState().session?.user.id;
    await assertPlatformPermission(actorId, 'settings:manage');
    if (input.key.startsWith('integrations.secret') || input.key.toLocaleLowerCase('en').includes('secret')) {
      throw new Error('Les secrets d’intégration doivent être gérés par le backend sécurisé.');
    }
    const definition = DEFAULTS.find((setting) => setting.key === input.key);
    if (!definition || definition.category !== input.category) throw new Error('Ce paramètre n’est pas modifiable dans le prototype.');
    if (typeof definition.value !== typeof input.value) throw new Error('La valeur fournie n’a pas le type attendu.');
    if (input.key === 'security.trialDurationDays' && (typeof input.value !== 'number' || !Number.isInteger(input.value) || input.value < 1 || input.value > 365)) {
      throw new Error('La durée d’essai doit être comprise entre 1 et 365 jours.');
    }
    if (input.key === 'notifications.renewalReminderDays' && (typeof input.value !== 'number' || !Number.isInteger(input.value) || input.value < 0 || input.value > 30)) {
      throw new Error('Le rappel doit être compris entre 0 et 30 jours.');
    }
    if (input.key === 'identity.name' && (typeof input.value !== 'string' || !input.value.trim())) throw new Error('Le nom de la plateforme est obligatoire.');
    if (input.key === 'identity.supportPhone' && (typeof input.value !== 'string' || !/^\+221\d{9}$/.test(input.value))) throw new Error('Saisissez un numéro sénégalais au format +221XXXXXXXXX.');
    if (input.key === 'billing.currencyCode' && (typeof input.value !== 'string' || !/^[A-Z]{3}$/.test(input.value))) throw new Error('Saisissez un code devise ISO de trois lettres majuscules.');
    if (input.key === 'billing.timezone') {
      try {
        if (typeof input.value !== 'string') throw new Error();
        new Intl.DateTimeFormat('fr-SN', { timeZone: input.value });
      } catch { throw new Error('Le fuseau horaire doit être un fuseau IANA reconnu.'); }
    }

    const current = await this.listPlatformSettings();
    const previous = current.find((setting) => setting.key === input.key);
    const updated: PlatformSetting = { key: input.key, category: input.category, value: input.value, updatedByUserId: actorId!, updatedAt: new Date().toISOString() };
    const next = current.filter((setting) => setting.key !== input.key).concat(updated);
    globalThis.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    await auditService.append({ tenant_id: 'PLATFORM', actorUserId: actorId!, actorRole: 'SAMAPLACE_ADMIN', supportGrantId: null, action: 'PLATFORM_SETTING_UPDATED', entityType: 'PlatformSetting', entityId: input.key, beforeSummary: JSON.stringify({ value: previous?.value ?? null }), afterSummary: JSON.stringify({ value: input.value }) });
    return updated;
  }
}

export const localPlatformSettingsAdapter = new LocalPlatformSettingsAdapter();
