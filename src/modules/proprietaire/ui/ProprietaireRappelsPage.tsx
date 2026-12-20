import { useEffect, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { BellRing, CheckCircle2, Play } from 'lucide-react';
import type { Installment, Lease, Occupant, Space, SupportedLocale } from '@core/contracts/domain-types';
import type { ExecutionContext, OccupantLeasePort, SetupPort } from '@core/contracts/ports';
import { formatLocalizedDate, getActiveLocale } from '@core/i18n';
import {
  Badge,
  Button,
  Card,
  Field,
  Message,
  SelectField,
  formatMontant,
} from '@shared/design-system';
import {
  loadReminderLogs,
  loadReminderSettings,
  runReminderDispatchCycle,
  saveReminderSettings,
  type ReminderDispatchLog,
  type ReminderSettings,
} from '../domain/claims-incidents-reminders';
import { OwnerPageHeader } from './OwnerPageHeader';

export interface ProprietaireRappelsPageProps {
  ctx: ExecutionContext;
  setupPort: SetupPort;
  leasesPort: OccupantLeasePort;
}

export function ProprietaireRappelsPage({
  ctx,
  setupPort,
  leasesPort,
}: ProprietaireRappelsPageProps) {
  const { t, i18n } = useTranslation('proprietaire');
  const { t: tCommon } = useTranslation('common');
  const activeLocale = i18n.language?.startsWith('wo') ? 'wo' : getActiveLocale();
  const tenantKey = ctx.tenantId ?? 'default';

  const [settings, setSettings] = useState<ReminderSettings>(() => loadReminderSettings(tenantKey));
  const [logs, setLogs] = useState<ReminderDispatchLog[]>(() => loadReminderLogs(tenantKey));
  const [installments, setInstallments] = useState<Installment[]>([]);
  const [leases, setLeases] = useState<Lease[]>([]);
  const [occupants, setOccupants] = useState<Occupant[]>([]);
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void Promise.all([
      leasesPort.listInstallments(ctx),
      leasesPort.listLeases(ctx),
      leasesPort.listOccupants(ctx),
      setupPort.listSpaces(ctx),
    ]).then(([insts, lss, occs, spcs]) => {
      if (!active) return;
      setInstallments(insts);
      setLeases(lss);
      setOccupants(occs);
      setSpaces(spcs);
    });
    return () => {
      active = false;
    };
  }, [ctx.tenantId]);

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    saveReminderSettings(tenantKey, settings);
    setNotice(t('rappels.savedNotice'));
  }

  function handleRunNow() {
    saveReminderSettings(tenantKey, settings);
    const result = runReminderDispatchCycle({
      tenantId: tenantKey,
      settings,
      installments,
      leases,
      occupants,
      spaces,
      existingLogs: logs,
    });
    setLogs(result.logs);
    setNotice(
      t('rappels.runResult', {
        sent: result.sentCount,
        skipped: result.skippedPaidCount,
      })
    );
  }

  const isWolofTemplate = settings.language === 'wo';
  const activeBeforeTemplate = isWolofTemplate
    ? settings.beforeDueTemplateWo
    : settings.beforeDueTemplateFr;
  const activeOverdueTemplate = isWolofTemplate
    ? settings.overdueTemplateWo
    : settings.overdueTemplateFr;

  return (
    <div className="space-y-6">
      <OwnerPageHeader
        icon={BellRing}
        title={t('rappels.title')}
        subtitle={t('rappels.subtitle')}
        actions={
          <Button taille="compact" variante="secondaire" onClick={handleRunNow}>
            <span className="inline-flex items-center gap-1.5">
              <Play size={16} aria-hidden="true" />
              <span>{t('rappels.runNow')}</span>
            </span>
          </Button>
        }
      />

      {notice && <Message ton="succes" titre={tCommon('feedback.successTitle')}>{notice}</Message>}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-start">
        {/* Formulaire blanc simple */}
        <Card as="section" className="border border-bordure bg-carte p-5 shadow-carte sm:p-6">
          <form onSubmit={handleSave} className="space-y-5">
            <div className="space-y-3">
              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-bordure px-4 py-3">
                <span className="text-corps-fort font-semibold text-encre">
                  {t('rappels.enableBeforeDue')}
                </span>
                <input
                  type="checkbox"
                  checked={settings.enabledBeforeDue}
                  onChange={(event) =>
                    setSettings({ ...settings, enabledBeforeDue: event.target.checked })
                  }
                  className="size-5 accent-primaire"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-bordure px-4 py-3">
                <span className="text-corps-fort font-semibold text-encre">
                  {t('rappels.enableOverdue')}
                </span>
                <input
                  type="checkbox"
                  checked={settings.enabledOverdue}
                  onChange={(event) =>
                    setSettings({ ...settings, enabledOverdue: event.target.checked })
                  }
                  className="size-5 accent-primaire"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-bordure bg-succes-doux/40 px-4 py-3">
                <span className="text-corps-fort font-semibold text-succes-texte">
                  {t('rappels.stopWhenPaid')}
                </span>
                <input
                  type="checkbox"
                  checked={settings.stopWhenPaid}
                  onChange={(event) =>
                    setSettings({ ...settings, stopWhenPaid: event.target.checked })
                  }
                  className="size-5 accent-primaire"
                />
              </label>
            </div>

            <div className="grid items-start gap-4 sm:grid-cols-2">
              <Field
                libelle={t('rappels.daysBeforeLabel')}
                type="number"
                min={1}
                max={15}
                value={settings.daysBeforeDue}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    daysBeforeDue: Math.min(15, Math.max(1, Number(event.target.value) || 5)),
                  })
                }
              />
              <Field
                libelle={t('rappels.overdueIntervalLabel')}
                type="number"
                min={1}
                max={30}
                value={settings.overdueIntervalDays}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    overdueIntervalDays: Math.min(30, Math.max(1, Number(event.target.value) || 3)),
                  })
                }
              />
              <SelectField
                libelle={t('rappels.channelLabel')}
                value={settings.channel}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    channel: event.target.value as ReminderSettings['channel'],
                  })
                }
                options={[
                  { valeur: 'WHATSAPP', libelle: t('rappels.channelWhatsApp') },
                  { valeur: 'SMS', libelle: t('rappels.channelSms') },
                  { valeur: 'BOTH', libelle: t('rappels.channelBoth') },
                ]}
              />
              <SelectField
                libelle={t('rappels.languageLabel')}
                value={settings.language}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    language: event.target.value as SupportedLocale,
                  })
                }
                options={[
                  { valeur: 'fr', libelle: 'Français' },
                  { valeur: 'wo', libelle: 'Wolof' },
                ]}
              />
            </div>

            <div className="space-y-3">
              <div className="sp-champ-bloc">
                <label htmlFor="reminder-tpl-before" className="sp-libelle">
                  {t('rappels.templateBeforeLabel')} ({settings.language.toUpperCase()})
                </label>
                <textarea
                  id="reminder-tpl-before"
                  rows={2}
                  value={activeBeforeTemplate}
                  onChange={(event) =>
                    setSettings(
                      isWolofTemplate
                        ? { ...settings, beforeDueTemplateWo: event.target.value }
                        : { ...settings, beforeDueTemplateFr: event.target.value }
                    )
                  }
                  className="w-full rounded-bouton border border-bordure bg-carte px-3.5 py-2.5 text-aide text-encre focus:border-primaire focus:outline-none"
                />
              </div>

              <div className="sp-champ-bloc">
                <label htmlFor="reminder-tpl-overdue" className="sp-libelle">
                  {t('rappels.templateOverdueLabel')} ({settings.language.toUpperCase()})
                </label>
                <textarea
                  id="reminder-tpl-overdue"
                  rows={2}
                  value={activeOverdueTemplate}
                  onChange={(event) =>
                    setSettings(
                      isWolofTemplate
                        ? { ...settings, overdueTemplateWo: event.target.value }
                        : { ...settings, overdueTemplateFr: event.target.value }
                    )
                  }
                  className="w-full rounded-bouton border border-bordure bg-carte px-3.5 py-2.5 text-aide text-encre focus:border-primaire focus:outline-none"
                />
              </div>
            </div>

            <Button type="submit" className="w-full">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 size={18} aria-hidden="true" />
                <span>{t('rappels.saveSettings')}</span>
              </span>
            </Button>
          </form>
        </Card>

        {/* Suivi des envois */}
        <Card as="section" className="space-y-4 border border-bordure bg-carte p-5 shadow-carte">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-titre-3 font-bold text-primaire">
              {t('rappels.logsTitle')} ({logs.length})
            </h2>
          </div>

          {logs.length === 0 ? (
            <p className="text-aide text-encre-douce">{t('rappels.logsEmpty')}</p>
          ) : (
            <ul className="divide-y divide-bordure">
              {logs.map((log) => (
                <li key={log.id} className="space-y-1 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-bold text-primaire">
                      {log.occupantName} · {log.spaceCode}
                    </p>
                    <Badge statut={log.kind === 'OVERDUE' ? 'retard' : 'nouveau'}>
                      {log.kind === 'OVERDUE' ? t('rappels.kindOverdue') : t('rappels.kindBefore')}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-encre-douce">
                    <span>
                      {log.channel} · {log.language.toUpperCase()} · {formatMontant(log.amountFcfa)}
                    </span>
                    <span>
                      {formatLocalizedDate(log.sentAt, { dateStyle: 'short', timeStyle: 'short' }, activeLocale)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
