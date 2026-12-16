import type { ExecutionContext } from '@core/contracts/ports';

/**
 * Garde-fou d'isolation multi-tenant et de lecture seule.
 * Empêche toute fuite inter-tenant et bloque toute mutation en mode Décideur / Support.
 */
export function requireTenantId(ctx: ExecutionContext): string {
  if (!ctx.tenantId) {
    throw new Error('Violation d’isolation : aucun tenant_id actif dans le contexte d’exécution.');
  }
  return ctx.tenantId;
}

export function assertWritableContext(ctx: ExecutionContext, operationLabel: string): string {
  const tenantId = requireTenantId(ctx);
  if (ctx.readOnly) {
    throw new Error(
      `Opération refusée (${operationLabel}) : la session active est strictement en lecture seule.`
    );
  }
  return tenantId;
}
