import { useTranslation } from 'react-i18next';
import { useSandboxStore, type NetworkProfile } from '@core/sandbox';
import type { WebhookOutcome } from '@core/contracts/domain-types';

export function SandboxBanner() {
  const { t } = useTranslation('common');
  const { networkProfile, nextWebhookOutcome, setNetworkProfile, setNextWebhookOutcome } =
    useSandboxStore();

  return (
    <div
      role="status"
      className="flex flex-wrap items-center justify-between gap-2 bg-amber-100 px-3 py-1.5 text-xs font-medium text-amber-950 border-b border-amber-300"
    >
      <span>{t('sandboxBanner')}</span>
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-1">
          <span>Réseau:</span>
          <select
            aria-label="Profil réseau bac à sable"
            value={networkProfile}
            onChange={(e) => setNetworkProfile(e.target.value as NetworkProfile)}
            className="rounded border border-amber-400 bg-white px-1.5 py-0.5 text-xs"
          >
            <option value="FAST">Fluide</option>
            <option value="SLOW_3G">3G lente</option>
            <option value="OFFLINE">Hors-ligne</option>
          </select>
        </label>
        <label className="flex items-center gap-1">
          <span>Webhook:</span>
          <select
            aria-label="Scénario webhook agrégateur"
            value={nextWebhookOutcome}
            onChange={(e) => setNextWebhookOutcome(e.target.value as WebhookOutcome)}
            className="rounded border border-amber-400 bg-white px-1.5 py-0.5 text-xs"
          >
            <option value="SUCCESS">Succès</option>
            <option value="FAILED">Échec</option>
            <option value="PENDING_24H">Attente 24h</option>
          </select>
        </label>
      </div>
    </div>
  );
}
