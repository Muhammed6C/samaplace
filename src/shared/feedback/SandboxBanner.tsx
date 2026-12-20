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
      className="flex flex-wrap items-center justify-between gap-2 bg-attente-doux px-3 py-1.5 text-xs font-medium text-attente border-b border-attente"
    >
      <span>{t('sandboxBanner')}</span>
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-1">
          <span>{t('sandbox.network')}:</span>
          <select
            aria-label={t('sandbox.networkAria')}
            value={networkProfile}
            onChange={(e) => setNetworkProfile(e.target.value as NetworkProfile)}
            className="rounded border border-attente bg-carte px-1.5 py-0.5 text-xs"
          >
            <option value="FAST">{t('sandbox.networkFast')}</option>
            <option value="SLOW_3G">{t('sandbox.networkSlow')}</option>
            <option value="OFFLINE">{t('sandbox.networkOffline')}</option>
          </select>
        </label>
        <label className="flex items-center gap-1">
          <span>{t('sandbox.webhook')}:</span>
          <select
            aria-label={t('sandbox.webhookAria')}
            value={nextWebhookOutcome}
            onChange={(e) => setNextWebhookOutcome(e.target.value as WebhookOutcome)}
            className="rounded border border-attente bg-carte px-1.5 py-0.5 text-xs"
          >
            <option value="SUCCESS">{t('sandbox.webhookSuccess')}</option>
            <option value="FAILED">{t('sandbox.webhookFailed')}</option>
            <option value="PENDING_24H">{t('sandbox.webhookPending')}</option>
          </select>
        </label>
      </div>
    </div>
  );
}
