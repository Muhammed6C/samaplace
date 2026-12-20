import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import * as QRCode from 'qrcode';
import type { MobileMoneyProvider, SupportedLocale } from '@core/contracts/domain-types';
import { switchAppLocale } from '@core/i18n';
import { Badge, BottomNav, Button, Icon, Message, Spinner, formatMontant } from '@shared/design-system';
import waveLogo from '../../../assets/icons/logo_wave.jpg';
import orangeMoneyLogo from '../../../assets/icons/logo_orange_money.png';
import freeMoneyLogo from '../../../assets/icons/logo_free_money.png';
import type { ReminderView, RentStatus } from '../domain/rent-view';
import { formatShortDate, periodMonthLabel } from '../domain/rent-view';
import { buildVerifyUrl } from './receipt-export';

const PROVIDER_LOGOS: Record<MobileMoneyProvider, string> = {
  WAVE: waveLogo,
  ORANGE_MONEY: orangeMoneyLogo,
  FREE_MONEY: freeMoneyLogo,
};

const PROVIDER_INITIALS: Record<MobileMoneyProvider, string> = {
  WAVE: 'W',
  ORANGE_MONEY: 'O',
  FREE_MONEY: 'F',
};

const preloadedLogos = new Set<string>();

/** Précharge et décode les trois logos avant leur première apparition. */
export function preloadProviderLogos(): void {
  if (typeof window === 'undefined' || typeof Image === 'undefined') return;
  for (const src of Object.values(PROVIDER_LOGOS)) {
    if (preloadedLogos.has(src)) continue;
    preloadedLogos.add(src);
    const image = new Image();
    image.decoding = 'async';
    image.src = src;
    void image.decode?.().catch(() => {});
  }
}

if (typeof window !== 'undefined') preloadProviderLogos();

const STATUS_META: Record<RentStatus, { statut: 'paye' | 'attente' | 'retard' | 'nouveau'; key: string }> = {
  UPCOMING: { statut: 'nouveau', key: 'status.upcoming' },
  DUE: { statut: 'attente', key: 'status.due' },
  OVERDUE: { statut: 'retard', key: 'status.overdue' },
  PAID: { statut: 'paye', key: 'status.paid' },
};

/** Pastille FR / WO : les deux lettres sont toujours écrites. */
export function LanguagePill() {
  const { t, i18n } = useTranslation('occupant-portal');
  const current: SupportedLocale = i18n.language === 'wo' ? 'wo' : 'fr';
  const codes: SupportedLocale[] = ['fr', 'wo'];

  return (
    <div className="op-lang" role="group" aria-label={t('lang.label')}>
      {codes.map((code) => (
        <button
          key={code}
          type="button"
          className="op-lang-btn"
          aria-pressed={current === code}
          aria-label={code === 'fr' ? t('lang.fr') : t('lang.wo')}
          onClick={() => {
            if (current !== code) switchAppLocale(code);
          }}
        >
          {code === 'fr' ? 'FR' : 'WO'}
        </button>
      ))}
    </div>
  );
}

export function RentStatusBadge({ status }: { status: RentStatus }) {
  const { t } = useTranslation('occupant-portal');
  const meta = STATUS_META[status];
  return <Badge statut={meta.statut}>{t(meta.key)}</Badge>;
}

/** Marque de l'opérateur : le nom écrit reste à côté, le logo est décoratif. */
export function ProviderLogo({
  provider,
  size = 'default',
}: {
  provider: MobileMoneyProvider;
  size?: 'default' | 'summary';
}) {
  const [failed, setFailed] = useState(false);
  const dimension = size === 'summary' ? 28 : 44;

  useEffect(() => {
    setFailed(false);
  }, [provider]);

  return (
    <span
      className={`op-logo${size === 'summary' ? ' op-logo--summary' : ''}`}
      aria-hidden="true"
    >
      {failed ? (
        <span className="op-logo-initial">{PROVIDER_INITIALS[provider]}</span>
      ) : (
        <img
          src={PROVIDER_LOGOS[provider]}
          alt=""
          aria-hidden="true"
          width={dimension}
          height={dimension}
          loading="eager"
          decoding="async"
          draggable={false}
          onError={() => setFailed(true)}
        />
      )}
    </span>
  );
}

/** Coche de succès : le trait se dessine en menthe. */
export function SuccessCheck() {
  return (
    <svg className="op-coche" viewBox="0 0 88 88" aria-hidden="true">
      <circle cx="44" cy="44" r="38" className="op-coche-cercle" />
      <path d="M27 45 L39 57 L61 32" className="op-coche-trait" />
    </svg>
  );
}

/** Parcours en 3 étapes épuré : « Étape X sur 3 » + barre fine à 3 segments. */
export function PortalSteps({ etapes, courante }: { etapes: string[]; courante: number }) {
  const { t } = useTranslation('occupant-portal');
  const total = etapes.length;
  const current = Math.max(0, Math.min(courante, total - 1));
  const currentLabel = etapes[current] ?? '';

  return (
    <div className="grid gap-2" aria-label={t('pay.stepsAria')}>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-corps-fort text-primaire">
          <span key={`of-${current}`} className="op-step-swap">
            {t('pay.stepOf', { current: current + 1, total })}
          </span>
        </p>
        <span className="text-mention text-encre-douce">
          <span key={`name-${current}`} className="op-step-swap">
            {currentLabel}
          </span>
        </span>
      </div>
      <ol className="op-step-bars">
        {etapes.map((etape, index) => {
          const active = index <= current;
          const isCurrent = index === current;
          return (
            <li
              key={etape}
              aria-current={isCurrent ? 'step' : undefined}
              className={`op-step-bar ${active ? 'op-step-bar--active' : ''} ${
                isCurrent ? 'op-step-bar--current' : ''
              }`}
            >
              <span className="op-step-bar-fill" aria-hidden="true" />
              <span className="sr-only">
                {t('pay.stepNumber', { number: index + 1 })} : {etape}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function useReceiptQrCode(receiptNumber: string | undefined) {
  const verifyUrl = useMemo(() => (receiptNumber ? buildVerifyUrl(receiptNumber) : ''), [receiptNumber]);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [qrFailed, setQrFailed] = useState(false);

  useEffect(() => {
    if (!verifyUrl) {
      setQrDataUrl(null);
      return;
    }
    let active = true;
    setQrDataUrl(null);
    setQrFailed(false);
    void QRCode.toDataURL(verifyUrl, {
      errorCorrectionLevel: 'M',
      margin: 2,
      width: 416,
      color: { dark: '#0B3D91', light: '#FFFFFF' },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrFailed(true);
      });
    return () => {
      active = false;
    };
  }, [verifyUrl]);

  return { verifyUrl, qrDataUrl, qrFailed };
}

export function ReminderCard({ reminder, onPay }: { reminder: ReminderView; onPay: () => void }) {
  const { t } = useTranslation('occupant-portal');
  const { installment, kind, daysUntil } = reminder;
  const isOverdue = kind === 'overdue';
  const title = isOverdue
    ? t('reminders.overdueTitle')
    : daysUntil <= 0
      ? t('reminders.upcomingToday')
      : t('reminders.upcoming', { count: daysUntil });
  const dueText = isOverdue
    ? t('reminders.overdueText')
    : t('reminders.dueBefore', { date: formatShortDate(installment.dueDate) });
  const month = periodMonthLabel(installment.installment.periodLabel);
  const period = month ? t('home.rentOf', { month }) : t('home.rentFallback');

  return (
    <section className={`op-reminder ${isOverdue ? 'op-reminder--overdue' : 'op-reminder--upcoming'}`}>
      <div className="flex items-start gap-3">
        <Icon nom="rappel" className="mt-0.5 size-6 shrink-0" />
        <div className="grid min-w-0 flex-1 gap-1">
          <h3 className="op-reminder-title">{title}</h3>
          <p className="op-reminder-text">{dueText}</p>
          <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <span className="op-reminder-meta">
              {period} · {t('reminders.amountLabel')}
            </span>
            <span className="op-reminder-amount tabular-nums">
              {formatMontant(installment.remainingFcfa)}
            </span>
          </div>
          <div className="mt-3 flex justify-end">
            <Button variante="secondaire" taille="compact" icone="payer" onClick={onPay}>
              {t('reminders.pay')}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

const NAV_META: Array<{ id: string; icone: 'accueil' | 'payer' | 'recu' | 'signaler'; key: string }> = [
  { id: 'accueil', icone: 'accueil', key: 'nav.home' },
  { id: 'payer', icone: 'payer', key: 'nav.pay' },
  { id: 'recus', icone: 'recu', key: 'nav.receipts' },
  { id: 'signaler', icone: 'signaler', key: 'nav.report' },
];

export function PortalBottomNav({
  active,
  onChange,
}: {
  active: string;
  onChange: (id: string) => void;
}) {
  const { t } = useTranslation('occupant-portal');
  const items = NAV_META.map((item) => ({ id: item.id, icone: item.icone, libelle: t(item.key) }));
  return <BottomNav items={items} actif={active} onChange={(id) => onChange(id)} />;
}

export function PortalLoading() {
  const { t } = useTranslation('occupant-portal');
  return (
    <div className="grid flex-1 place-items-center px-6 py-16">
      <Spinner label={t('common.loading')} taille="grand" />
    </div>
  );
}

export function PortalError({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation('occupant-portal');
  return (
    <div className="grid gap-3 px-4 py-6">
      <Message ton="erreur" titre={t('common.errorTitle')}>
        {t('common.error')}
      </Message>
      <Button variante="secondaire" onClick={onRetry}>
        {t('common.retry')}
      </Button>
    </div>
  );
}
