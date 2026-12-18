import type { BillingRule, PayoutConfiguration, Site, Space, SpacePriceHistoryEntry, TeamMember, TenantId, Zone } from '@core/contracts/domain-types';
import type { ExecutionContext, SetupPort } from '@core/contracts/ports';
import { assertIntegerFcfa } from '@core/domain-engines/fcfa-money';
import { db } from '@core/persistence/indexeddb/schema';
import { assertWritableContext, requireTenantId } from '@core/persistence/tenant-guard';
import { simulateNetworkLatency } from '@core/sandbox';

function makeId(prefix: string) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function normalize(value: string) {
  return value.trim().toLocaleLowerCase('fr');
}

function validateRent(value: number) {
  assertIntegerFcfa(value, 'loyer mensuel');
  if (value < 0) throw new Error('Le loyer ne peut pas être négatif.');
}

export class LocalSetupAdapter implements SetupPort {
  async listSites(ctx: ExecutionContext): Promise<Site[]> {
    const tenantId = requireTenantId(ctx);
    return (await db.sites.where('tenant_id').equals(tenantId).toArray()).filter((site) => !site.archivedAt);
  }

  async listZones(ctx: ExecutionContext): Promise<Zone[]> {
    const tenantId = requireTenantId(ctx);
    return (await db.zones.where('tenant_id').equals(tenantId).toArray()).filter((zone) => !zone.archivedAt);
  }

  async listSpaces(ctx: ExecutionContext): Promise<Space[]> {
    const tenantId = requireTenantId(ctx);
    return (await db.spaces.where('tenant_id').equals(tenantId).toArray()).filter((space) => !space.archivedAt);
  }

  async listSpacePriceHistory(ctx: ExecutionContext, spaceId?: string): Promise<SpacePriceHistoryEntry[]> {
    const tenantId = requireTenantId(ctx);
    const entries = await db.spacePriceHistory.where('tenant_id').equals(tenantId).toArray();
    return entries
      .filter((entry) => !spaceId || entry.spaceId === spaceId)
      .sort((left, right) => right.effectiveAt.localeCompare(left.effectiveAt));
  }

  async createSite(ctx: ExecutionContext, input: Omit<Site, 'id' | 'tenant_id' | 'archivedAt'>): Promise<Site> {
    await simulateNetworkLatency();
    const tenantId = assertWritableContext(ctx, 'création site');
    const name = input.name.trim();
    const city = input.city.trim();
    if (!name || !city) throw new Error('Le nom du site et sa ville sont obligatoires.');
    const sites = await db.sites.where('tenant_id').equals(tenantId).toArray();
    if (sites.some((site) => !site.archivedAt && normalize(site.name) === normalize(name))) {
      throw new Error('Un site porte déjà ce nom dans cet espace.');
    }
    const site: Site = { id: makeId('site'), tenant_id: tenantId, name, city, archivedAt: null };
    await db.sites.add(site);
    return site;
  }

  async updateSite(ctx: ExecutionContext, siteId: string, input: Pick<Site, 'name' | 'city'>): Promise<Site> {
    await simulateNetworkLatency();
    const tenantId = assertWritableContext(ctx, 'modification site');
    const current = await db.sites.get(siteId);
    if (!current || current.tenant_id !== tenantId || current.archivedAt) throw new Error('Site introuvable dans cet espace.');
    const name = input.name.trim();
    const city = input.city.trim();
    if (!name || !city) throw new Error('Le nom du site et sa ville sont obligatoires.');
    const sites = await db.sites.where('tenant_id').equals(tenantId).toArray();
    if (sites.some((site) => site.id !== siteId && !site.archivedAt && normalize(site.name) === normalize(name))) {
      throw new Error('Un site porte déjà ce nom dans cet espace.');
    }
    const updated: Site = { ...current, name, city };
    await db.sites.put(updated);
    return updated;
  }

  async archiveSite(ctx: ExecutionContext, siteId: string): Promise<Site> {
    await simulateNetworkLatency();
    const tenantId = assertWritableContext(ctx, 'archivage site');
    const site = await db.sites.get(siteId);
    if (!site || site.tenant_id !== tenantId || site.archivedAt) throw new Error('Site introuvable dans cet espace.');
    const zones = (await db.zones.where('tenant_id').equals(tenantId).toArray())
      .filter((zone) => zone.siteId === siteId && !zone.archivedAt);
    if (zones.length) throw new Error('Archivez d’abord les zones de ce site.');
    const archived: Site = { ...site, archivedAt: new Date().toISOString() };
    await db.sites.put(archived);
    return archived;
  }

  async createZone(ctx: ExecutionContext, input: Omit<Zone, 'id' | 'tenant_id' | 'archivedAt'>): Promise<Zone> {
    await simulateNetworkLatency();
    const tenantId = assertWritableContext(ctx, 'création zone');
    const site = await db.sites.get(input.siteId);
    const name = input.name.trim();
    if (!name) throw new Error('Le nom de la zone est obligatoire.');
    if (!site || site.tenant_id !== tenantId || site.archivedAt) throw new Error('Choisissez un site actif de cet espace.');
    const zones = await db.zones.where('tenant_id').equals(tenantId).toArray();
    if (zones.some((zone) => !zone.archivedAt && zone.siteId === site.id && normalize(zone.name) === normalize(name))) {
      throw new Error('Une zone porte déjà ce nom dans ce site.');
    }
    const zone: Zone = { id: makeId('zone'), tenant_id: tenantId, siteId: site.id, name, archivedAt: null };
    await db.zones.add(zone);
    return zone;
  }

  async updateZone(ctx: ExecutionContext, zoneId: string, input: Pick<Zone, 'siteId' | 'name'>): Promise<Zone> {
    await simulateNetworkLatency();
    const tenantId = assertWritableContext(ctx, 'modification zone');
    const current = await db.zones.get(zoneId);
    const site = await db.sites.get(input.siteId);
    const name = input.name.trim();
    if (!current || current.tenant_id !== tenantId || current.archivedAt) throw new Error('Zone introuvable dans cet espace.');
    if (!site || site.tenant_id !== tenantId || site.archivedAt) throw new Error('Choisissez un site actif de cet espace.');
    if (!name) throw new Error('Le nom de la zone est obligatoire.');
    const zones = await db.zones.where('tenant_id').equals(tenantId).toArray();
    if (zones.some((zone) => zone.id !== zoneId && !zone.archivedAt && zone.siteId === site.id && normalize(zone.name) === normalize(name))) {
      throw new Error('Une zone porte déjà ce nom dans ce site.');
    }
    const updated: Zone = { ...current, siteId: site.id, name };
    await db.zones.put(updated);
    return updated;
  }

  async archiveZone(ctx: ExecutionContext, zoneId: string): Promise<Zone> {
    await simulateNetworkLatency();
    const tenantId = assertWritableContext(ctx, 'archivage zone');
    const zone = await db.zones.get(zoneId);
    if (!zone || zone.tenant_id !== tenantId || zone.archivedAt) throw new Error('Zone introuvable dans cet espace.');
    const spaces = (await db.spaces.where('tenant_id').equals(tenantId).toArray())
      .filter((space) => space.zoneId === zoneId && !space.archivedAt);
    if (spaces.length) throw new Error('Archivez d’abord les locaux de cette zone.');
    const archived: Zone = { ...zone, archivedAt: new Date().toISOString() };
    await db.zones.put(archived);
    return archived;
  }

  async createSpace(ctx: ExecutionContext, input: Omit<Space, 'id' | 'tenant_id'>): Promise<Space> {
    await simulateNetworkLatency();
    const tenantId = assertWritableContext(ctx, 'création emplacement');
    const zone = await db.zones.get(input.zoneId);
    if (!zone || zone.tenant_id !== tenantId || zone.archivedAt) throw new Error('Choisissez une zone active de cet espace.');
    const space = await this.validateSpaceInput(tenantId, input);
    const created: Space = { ...space, id: makeId('space'), tenant_id: tenantId, archivedAt: null };
    await db.transaction('rw', [db.spaces, db.spacePriceHistory], async () => {
      await db.spaces.add(created);
      await db.spacePriceHistory.add({
        id: makeId('price'),
        tenant_id: tenantId,
        spaceId: created.id,
        monthlyRentFcfa: created.monthlyRentFcfa,
        effectiveAt: new Date().toISOString(),
        recordedAt: new Date().toISOString(),
      });
    });
    return created;
  }

  async updateSpace(
    ctx: ExecutionContext,
    spaceId: string,
    input: Pick<Space, 'zoneId' | 'code' | 'category' | 'monthlyRentFcfa' | 'occupancyStatus'>
  ): Promise<Space> {
    await simulateNetworkLatency();
    const tenantId = assertWritableContext(ctx, 'modification local');
    const current = await db.spaces.get(spaceId);
    const zone = await db.zones.get(input.zoneId);
    if (!current || current.tenant_id !== tenantId || current.archivedAt) throw new Error('Local introuvable dans cet espace.');
    if (!zone || zone.tenant_id !== tenantId || zone.archivedAt) throw new Error('Choisissez une zone active de cet espace.');
    const validated = await this.validateSpaceInput(tenantId, input, spaceId);
    const updated: Space = { ...current, ...validated, zoneId: zone.id };
    await db.transaction('rw', [db.spaces, db.spacePriceHistory], async () => {
      await db.spaces.put(updated);
      if (updated.monthlyRentFcfa !== current.monthlyRentFcfa) {
        const now = new Date().toISOString();
        await db.spacePriceHistory.add({
          id: makeId('price'),
          tenant_id: tenantId,
          spaceId,
          monthlyRentFcfa: updated.monthlyRentFcfa,
          effectiveAt: now,
          recordedAt: now,
        });
      }
    });
    return updated;
  }

  async archiveSpace(ctx: ExecutionContext, spaceId: string): Promise<Space> {
    await simulateNetworkLatency();
    const tenantId = assertWritableContext(ctx, 'archivage local');
    const space = await db.spaces.get(spaceId);
    if (!space || space.tenant_id !== tenantId || space.archivedAt) throw new Error('Local introuvable dans cet espace.');
    if (space.occupancyStatus === 'OCCUPIED') throw new Error('Un local occupé ne peut pas être archivé. Terminez d’abord son contrat.');
    const archived: Space = { ...space, archivedAt: new Date().toISOString() };
    await db.spaces.put(archived);
    return archived;
  }

  private async validateSpaceInput(
    tenantId: TenantId,
    input: Pick<Space, 'zoneId' | 'code' | 'category' | 'monthlyRentFcfa' | 'occupancyStatus'>,
    excludeId?: string
  ) {
    const code = input.code.trim();
    const category = input.category.trim();
    if (!code || !category) throw new Error('La référence et le type de local sont obligatoires.');
    validateRent(input.monthlyRentFcfa);
    const spaces = await db.spaces.where('tenant_id').equals(tenantId).toArray();
    if (spaces.some((space) => space.id !== excludeId && !space.archivedAt && normalize(space.code) === normalize(code))) {
      throw new Error('Cette référence est déjà utilisée dans cet espace.');
    }
    return { ...input, code, category };
  }

  async importSpacesBatch(
    ctx: ExecutionContext,
    rows: Array<Omit<Space, 'id' | 'tenant_id'>>
  ): Promise<{ importedCount: number }> {
    await simulateNetworkLatency();
    const tenantId = assertWritableContext(ctx, 'import lot emplacements');
    const existingSpaces = await db.spaces.where('tenant_id').equals(tenantId).toArray();
    const records: Space[] = [];
    const now = new Date().toISOString();
    for (const [idx, row] of rows.entries()) {
      const zone = await db.zones.get(row.zoneId);
      if (!zone || zone.tenant_id !== tenantId || zone.archivedAt) throw new Error(`La zone de la ligne ${idx + 1} est invalide.`);
      const valid = await this.validateSpaceInput(tenantId, row);
      if (existingSpaces.some((space) => !space.archivedAt && normalize(space.code) === normalize(valid.code)) ||
          records.some((space) => normalize(space.code) === normalize(valid.code))) {
        throw new Error(`La référence ${valid.code} est déjà utilisée.`);
      }
      records.push({ ...valid, id: makeId(`space_import_${idx}`), tenant_id: tenantId, archivedAt: null });
    }
    await db.transaction('rw', [db.spaces, db.spacePriceHistory], async () => {
      await db.spaces.bulkAdd(records);
      await db.spacePriceHistory.bulkAdd(records.map((space) => ({
        id: makeId('price'),
        tenant_id: tenantId,
        spaceId: space.id,
        monthlyRentFcfa: space.monthlyRentFcfa,
        effectiveAt: now,
        recordedAt: now,
      })));
    });
    return { importedCount: records.length };
  }

  async getBillingRule(ctx: ExecutionContext): Promise<BillingRule | null> {
    const tenantId = requireTenantId(ctx);
    const rule = await db.billingRules.where('tenant_id').equals(tenantId).first();
    return rule ?? null;
  }

  async saveBillingRule(
    ctx: ExecutionContext,
    rule: Omit<BillingRule, 'id' | 'tenant_id'>
  ): Promise<BillingRule> {
    await simulateNetworkLatency();
    const tenantId = assertWritableContext(ctx, 'sauvegarde règle échéance');
    if (!Number.isInteger(rule.dueDayOfMonth) || rule.dueDayOfMonth < 1 || rule.dueDayOfMonth > 28) {
      throw new Error('Choisissez un jour d’échéance compris entre le 1er et le 28.');
    }
    const gracePeriodDays = rule.gracePeriodDays ?? 0;
    if (!Number.isInteger(gracePeriodDays) || gracePeriodDays < 0 || gracePeriodDays > 30) {
      throw new Error('Le délai de tolérance doit être compris entre 0 et 30 jours.');
    }
    if (!Number.isInteger(rule.aggregatorFeePercentBp) || rule.aggregatorFeePercentBp < 0 || rule.aggregatorFeePercentBp > 10_000) {
      throw new Error('Les frais Mobile Money doivent être compris entre 0 et 100 %.');
    }
    if (!Number.isInteger(rule.latePenaltyPercentBp) || rule.latePenaltyPercentBp < 0 || rule.latePenaltyPercentBp > 10_000) {
      throw new Error('La pénalité de retard doit être comprise entre 0 et 100 %.');
    }
    const record: BillingRule = { ...rule, gracePeriodDays, id: `rule_${tenantId}`, tenant_id: tenantId };
    await db.billingRules.put(record);
    return record;
  }

  async getPayoutConfiguration(ctx: ExecutionContext): Promise<PayoutConfiguration | null> {
    const tenantId = requireTenantId(ctx);
    return (await db.payoutConfigurations.where('tenant_id').equals(tenantId).first()) ?? null;
  }

  async savePayoutConfiguration(
    ctx: ExecutionContext,
    input: { provider: PayoutConfiguration['provider']; accountHolder: string; accountIdentifier: string }
  ): Promise<PayoutConfiguration> {
    await simulateNetworkLatency();
    const tenantId = assertWritableContext(ctx, 'configuration encaissement');
    const accountHolder = input.accountHolder.trim();
    const accountIdentifier = input.accountIdentifier.replace(/\s/g, '');
    if (!accountHolder) throw new Error('Le nom du titulaire est obligatoire.');
    if (!/^\d{8,34}$/.test(accountIdentifier)) throw new Error('Saisissez un identifiant de compte valide (8 à 34 chiffres).');
    const current = await db.payoutConfigurations.where('tenant_id').equals(tenantId).first();
    const record: PayoutConfiguration = {
      id: current?.id ?? `payout_${tenantId}`,
      tenant_id: tenantId,
      provider: input.provider,
      accountHolder,
      accountLast4: accountIdentifier.slice(-4),
      status: 'PENDING_VERIFICATION',
      updatedAt: new Date().toISOString(),
      verifiedAt: null,
    };
    await db.payoutConfigurations.put(record);
    return record;
  }

  async verifyPayoutConfiguration(ctx: ExecutionContext, code: string): Promise<PayoutConfiguration> {
    await simulateNetworkLatency();
    const tenantId = assertWritableContext(ctx, 'vérification encaissement');
    const current = await db.payoutConfigurations.where('tenant_id').equals(tenantId).first();
    if (!current) throw new Error('Enregistrez d’abord un compte d’encaissement.');
    if (code.trim() !== '123456') throw new Error('Code incorrect. Utilisez le code de démonstration 123456.');
    const verified: PayoutConfiguration = { ...current, status: 'VERIFIED', verifiedAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    await db.payoutConfigurations.put(verified);
    return verified;
  }

  async listTeamMembers(ctx: ExecutionContext): Promise<TeamMember[]> {
    const tenantId = requireTenantId(ctx);
    return (await db.teamMembers.where('tenant_id').equals(tenantId).toArray())
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
  }

  async inviteAccountant(ctx: ExecutionContext, input: { fullName: string; phone: string }): Promise<TeamMember> {
    await simulateNetworkLatency();
    const tenantId = assertWritableContext(ctx, 'invitation membre équipe');
    const fullName = input.fullName.trim();
    const phone = input.phone.trim();
    if (!fullName) throw new Error('Le nom du membre est obligatoire.');
    if (!/^\+?221(?:[ .-]?)?(?:7[05678])(?:[ .-]?\d){7}$/.test(phone)) {
      throw new Error('Saisissez un numéro mobile sénégalais valide.');
    }
    const members = await db.teamMembers.where('tenant_id').equals(tenantId).toArray();
    if (members.some((member) => member.status !== 'REVOKED' && member.phone.replace(/[ .-]/g, '') === phone.replace(/[ .-]/g, ''))) {
      throw new Error('Ce numéro possède déjà une invitation ou un accès dans cet espace.');
    }
    const now = new Date().toISOString();
    const member: TeamMember = {
      id: makeId('team'), tenant_id: tenantId, fullName, phone, role: 'ACCOUNTANT',
      status: 'INVITED', createdAt: now, updatedAt: now,
    };
    await db.teamMembers.add(member);
    return member;
  }

  async updateTeamMemberStatus(ctx: ExecutionContext, memberId: string, status: TeamMember['status']): Promise<TeamMember> {
    await simulateNetworkLatency();
    const tenantId = assertWritableContext(ctx, 'mise à jour membre équipe');
    const member = await db.teamMembers.get(memberId);
    if (!member || member.tenant_id !== tenantId) throw new Error('Membre introuvable dans cet espace.');
    if (member.status === 'REVOKED') throw new Error('Cet accès a déjà été révoqué.');
    if (status === 'INVITED') throw new Error('Un membre actif ou révoqué ne peut pas redevenir une invitation.');
    const updated: TeamMember = { ...member, status, updatedAt: new Date().toISOString() };
    await db.teamMembers.put(updated);
    return updated;
  }
}

export const localSetupAdapter = new LocalSetupAdapter();
