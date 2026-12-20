import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate, useNavigate } from 'react-router-dom';
import type { MobileMoneyProvider } from '@core/contracts/domain-types';
import {
  Badge,
  Button,
  Card,
  Field,
  Icon,
  Message,
  Spinner,
  formatMontant,
  formatNombre,
  formatTelephone,
} from '@shared/design-system';
import type { OccupantPortalController } from '../application/useOccupantPortal';
import { PROVIDER_IDS, PROVIDER_NAME_KEYS, PROVIDER_NOTE_KEYS } from '../domain/providers';
import { computePaymentBreakdown, formatShortDate, periodMonthLabel } from '../domain/rent-view';
import {
  LanguagePill,
  PortalError,
  PortalLoading,
  PortalSteps,
  ProviderLogo,
  SuccessCheck,
  useReceiptQrCode,
} from './PortalBits';
import {
  AnimatedAmount,
  EASE_LIQUID,
  EASE_OUT,
  T_LOAD,
  T_REDUCED,
  T_STEP,
  T_SUCCESS,
  useMediaQuery,
  usePrefersReducedMotion,
  useStepStage,
} from './liquid-motion';
import { PaymentWeb } from './PaymentWeb';
import { downloadReceiptHtml, shareReceipt } from './receipt-export';

type FlowStep = 0 | 1 | 2;

const STEP_TITLE_IDS = ['op-pay-amount-title', 'op-pay-operator-title', 'op-pay-summary-title'] as const;

function revealStyle(index: number): CSSProperties {
  return { '--reveal-index': index } as CSSProperties;
}

function extractLocalNineDigits(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('221') && digits.length >= 12) {
    return digits.slice(3, 12);
  }
  return digits.slice(0, 9);
}

function isValidLocalPhone(digits: string): boolean {
  return /^7\d{8}$/.test(digits);
}

export function PaymentFlow({ controller }: { controller: OccupantPortalController }) {
  const { t } = useTranslation('occupant-portal');
  const navigate = useNavigate();
  const {
    loading,
    loadError,
    refresh,
    selectedView,
    occupant,
    intents,
    paymentsEnabled,
    feeBp,
    payment,
    hasPendingPayment,
    resetPayment,
    refreshPending,
    pay,
  } = controller;

  const current = selectedView?.current ?? null;
  const remaining = current?.remainingFcfa ?? 0;
  const installmentId = current?.installment.id ?? null;
  const pendingActive =
    (payment.phase === 'pending' && payment.installmentId === installmentId) || hasPendingPayment;

  const [amount, setAmount] = useState<number | null>(remaining > 0 ? remaining : null);
  const [provider, setProvider] = useState<MobileMoneyProvider | null>('WAVE');
  const [phoneDigits, setPhoneDigits] = useState<string>(() =>
    occupant ? extractLocalNineDigits(occupant.phone) : ''
  );
  const [receiptFeedback, setReceiptFeedback] = useState<string | null>(null);

  /* ---------- Mouvement : réglages, étapes, annonces ---------- */
  const reduced = usePrefersReducedMotion();
  const isWebPayment = useMediaQuery('(min-width: 1024px)');
  const stage = useStepStage(0, reduced);

  const [liveMessage, setLiveMessage] = useState('');
  const liveRafRef = useRef<number | null>(null);
  const announce = useCallback((message: string) => {
    setLiveMessage('');
    if (liveRafRef.current !== null) cancelAnimationFrame(liveRafRef.current);
    liveRafRef.current = requestAnimationFrame(() => {
      liveRafRef.current = null;
      setLiveMessage(message);
    });
  }, []);
  useEffect(
    () => () => {
      if (liveRafRef.current !== null) cancelAnimationFrame(liveRafRef.current);
    },
    []
  );

  const firstStepRef = useRef(true);
  useEffect(() => {
    if (firstStepRef.current) {
      firstStepRef.current = false;
      return;
    }
    if (payment.phase === 'success' || payment.phase === 'error' || payment.phase === 'pending') return;
    const title = document.getElementById(
      STEP_TITLE_IDS[Math.min(2, Math.max(0, stage.shown))] ?? STEP_TITLE_IDS[0]
    );
    title?.focus({ preventScroll: true });
    announce(t('pay.stepOf', { current: stage.shown + 1, total: 3 }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage.shown]);

  useEffect(() => {
    if (payment.phase === 'submitting') announce(t('pay.paying'));
    else if (payment.phase === 'success') announce(t('pay.successTitle'));
    else if (payment.phase === 'pending') announce(t('pay.pendingTitle'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [payment.phase]);

  /* ---------- Paiement : verrou d'envoi et séquence liquide ---------- */
  const paySlotRef = useRef<HTMLDivElement>(null);
  const successOriginRef = useRef<{ x: number; y: number } | null>(null);
  const contractAnimRef = useRef<Animation | null>(null);
  const payLockRef = useRef(false);
  const payingRef = useRef(false);
  const [paying, setPaying] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  /* Réseau coupé : le bouton reprend sa forme avant que l'encart ambre n'arrive. */
  const revertPending = pendingActive && submitted && !reduced;
  const holdAnimRef = useRef<Animation | null>(null);

  useLayoutEffect(() => {
    if (!revertPending) return undefined;
    const btn = paySlotRef.current?.querySelector<HTMLButtonElement>('button') ?? null;
    const finish = () => {
      setSubmitted(false);
      setPaying(false);
      payingRef.current = false;
      payLockRef.current = false;
    };
    if (!btn) {
      finish();
      return undefined;
    }
    const computed = getComputedStyle(btn);
    const fromClip =
      computed.clipPath && computed.clipPath !== 'none'
        ? computed.clipPath
        : 'inset(0px calc(50% - 28px) round 28px)';
    contractAnimRef.current?.cancel();
    contractAnimRef.current = null;
    btn.style.willChange = 'clip-path';
    const anim = btn.animate(
      [{ clipPath: fromClip }, { clipPath: 'inset(0px round 16px)' }],
      { duration: T_STEP, easing: EASE_LIQUID }
    );
    holdAnimRef.current = anim;
    let cancelled = false;
    anim.finished
      .then(() => {
        if (cancelled) return;
        btn.style.willChange = '';
        finish();
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      btn.style.willChange = '';
      if (holdAnimRef.current === anim) {
        holdAnimRef.current = null;
        anim.cancel();
      }
    };
  }, [revertPending]);

  useEffect(() => {
    if (payment.phase === 'idle' || payment.phase === 'error' || payment.phase === 'success') {
      setPaying(false);
      payingRef.current = false;
      payLockRef.current = false;
      contractAnimRef.current?.cancel();
      contractAnimRef.current = null;
      setSubmitted(false);
    }
  }, [payment.phase]);

  // Contraction du bouton en cercle de 56 px (clip-path, pas de width).
  useEffect(() => {
    if (!paying) return undefined;
    const btn = paySlotRef.current?.querySelector<HTMLButtonElement>('button');
    if (!btn) return undefined;
    if (reduced) {
      const fade = btn.animate([{ opacity: 1 }, { opacity: 0.75 }, { opacity: 1 }], {
        duration: T_REDUCED,
        easing: 'ease',
      });
      return () => fade.cancel();
    }
    btn.style.willChange = 'clip-path';
    const anim = btn.animate(
      [
        { clipPath: 'inset(0px round 16px)' },
        { clipPath: 'inset(0px calc(50% - 28px) round 28px)' },
      ],
      { duration: T_LOAD, easing: EASE_OUT, fill: 'forwards' }
    );
    contractAnimRef.current = anim;
    anim.finished
      .then(() => {
        if (contractAnimRef.current === anim) btn.style.willChange = '';
      })
      .catch(() => {});
    return () => {
      if (contractAnimRef.current === anim) {
        contractAnimRef.current = null;
        anim.cancel();
      }
      btn.style.willChange = '';
    };
  }, [paying, reduced]);

  /* ---------- Réussite : disque menthe + révélation en cascade ---------- */
  const successTitleRef = useRef<HTMLHeadingElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const successTokenRef = useRef(0);
  const [successRevealed, setSuccessRevealed] = useState(false);
  const [veilVisible, setVeilVisible] = useState(false);
  const [veilOrigin, setVeilOrigin] = useState<{ x: number; y: number } | null>(null);

  useLayoutEffect(() => {
    if (payment.phase !== 'success') {
      successTokenRef.current += 1;
      setSuccessRevealed(false);
      setVeilVisible(false);
      setVeilOrigin(null);
      return;
    }
    const origin = successOriginRef.current;
    successOriginRef.current = null;
    if (reduced || !origin) {
      setSuccessRevealed(true);
      setVeilVisible(false);
      setVeilOrigin(null);
      return;
    }
    setVeilOrigin(origin);
    setVeilVisible(true);
    setSuccessRevealed(false);
  }, [payment.phase, reduced]);

  useEffect(() => {
    if (payment.phase !== 'success' || !veilVisible || !veilOrigin) return undefined;
    const veil = veilRef.current;
    if (!veil) return undefined;
    const token = ++successTokenRef.current;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const radius = Math.ceil(
      Math.hypot(
        Math.max(veilOrigin.x, width - veilOrigin.x),
        Math.max(veilOrigin.y, height - veilOrigin.y)
      )
    );
    veil.style.willChange = 'clip-path, border-radius';
    // Le disque s'étend en douceur ; le bord ondulé se résorbe avec le ressort liquide.
    const expand = veil.animate(
      [
        { clipPath: `circle(0px at ${veilOrigin.x}px ${veilOrigin.y}px)` },
        { clipPath: `circle(${radius}px at ${veilOrigin.x}px ${veilOrigin.y}px)` },
      ],
      { duration: T_SUCCESS, easing: EASE_OUT, fill: 'forwards' }
    );
    const shape = veil.animate(
      [
        { borderRadius: '44% 56% 48% 52% / 52% 46% 56% 48%' },
        { borderRadius: '0% 0% 0% 0% / 0% 0% 0% 0%' },
      ],
      { duration: T_SUCCESS, easing: EASE_LIQUID, fill: 'forwards' }
    );
    let cancelled = false;
    Promise.all([expand.finished, shape.finished])
      .then(() => {
        if (cancelled || token !== successTokenRef.current) return undefined;
        setSuccessRevealed(true);
        veil.style.willChange = 'opacity';
        const fade = veil.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 220,
          easing: EASE_OUT,
          fill: 'forwards',
        });
        return fade.finished.then(() => {
          if (cancelled || token !== successTokenRef.current) return;
          veil.style.willChange = '';
          setVeilVisible(false);
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      expand.cancel();
      shape.cancel();
    };
  }, [veilVisible, veilOrigin, payment.phase]);

  useEffect(() => {
    if (payment.phase === 'success' && successRevealed) {
      successTitleRef.current?.focus({ preventScroll: true });
    }
  }, [payment.phase, successRevealed]);

  /* ---------- Étape Opérateur : bordure de sélection qui glisse (FLIP) ---------- */
  const operatorGroupRef = useRef<HTMLDivElement>(null);
  const operatorCursorRef = useRef<HTMLSpanElement>(null);
  const operatorCursorPrevRef = useRef<{ index: number; x: number; y: number } | null>(null);
  const operatorCursorAnimRef = useRef<Animation | null>(null);

  useLayoutEffect(() => {
    const group = operatorGroupRef.current;
    const cursor = operatorCursorRef.current;
    if (!group || !cursor || stage.shown !== 1) {
      operatorCursorPrevRef.current = null;
      return undefined;
    }
    const cards = Array.from(group.querySelectorAll<HTMLElement>('.op-operator, .op-web-op'));
    const index = PROVIDER_IDS.indexOf(provider ?? 'WAVE');
    const card = cards[index];
    if (!card) return undefined;
    const x = card.offsetLeft;
    const y = card.offsetTop;
    cursor.style.width = `${card.offsetWidth}px`;
    cursor.style.height = `${card.offsetHeight}px`;
    const target = `translate3d(${x}px, ${y}px, 0)`;
    const previous = operatorCursorPrevRef.current;
    operatorCursorAnimRef.current?.cancel();
    operatorCursorAnimRef.current = null;
    cursor.style.willChange = '';
    cursor.style.transform = target;
    if (previous && previous.index !== index && !reduced) {
      cursor.style.willChange = 'transform';
      const anim = cursor.animate(
        [{ transform: `translate3d(${previous.x}px, ${previous.y}px, 0)` }, { transform: target }],
        { duration: T_STEP, easing: EASE_LIQUID }
      );
      operatorCursorAnimRef.current = anim;
      anim.finished
        .then(() => {
          if (operatorCursorAnimRef.current === anim) {
            cursor.style.willChange = '';
            operatorCursorAnimRef.current = null;
          }
        })
        .catch(() => {});
    }
    operatorCursorPrevRef.current = { index, x, y };
    return () => {
      operatorCursorAnimRef.current?.cancel();
      operatorCursorAnimRef.current = null;
      cursor.style.willChange = '';
    };
  }, [provider, stage.shown, reduced]);

  useEffect(() => {
    if (stage.shown !== 1) return undefined;
    const group = operatorGroupRef.current;
    if (!group) return undefined;
    const reposition = () => {
      const cursor = operatorCursorRef.current;
      if (!cursor) return;
      const cards = Array.from(group.querySelectorAll<HTMLElement>('.op-operator, .op-web-op'));
      const index = PROVIDER_IDS.indexOf(provider ?? 'WAVE');
      const card = cards[index];
      if (!card) return;
      cursor.style.width = `${card.offsetWidth}px`;
      cursor.style.height = `${card.offsetHeight}px`;
      cursor.style.transform = `translate3d(${card.offsetLeft}px, ${card.offsetTop}px, 0)`;
      operatorCursorPrevRef.current = { index, x: card.offsetLeft, y: card.offsetTop };
    };
    window.addEventListener('resize', reposition);
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(reposition) : null;
    observer?.observe(group);
    return () => {
      window.removeEventListener('resize', reposition);
      observer?.disconnect();
    };
  }, [stage.shown, provider]);

  const successReceipt =
    payment.phase === 'success'
      ? payment.receipt ?? selectedView?.currentReceipt ?? null
      : null;
  const { verifyUrl, qrDataUrl, qrFailed } = useReceiptQrCode(successReceipt?.receiptNumber);

  // On arrive sur un écran neuf : un succès ou une erreur précédents ne doivent pas rester affichés.
  useEffect(() => {
    if (payment.phase === 'success' || payment.phase === 'error') resetPayment();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Changement d'échéance (ou arrivée des données) : le montant repart du reste à payer.
  useEffect(() => {
    stage.reset(0);
    setProvider('WAVE');
    setAmount(remaining > 0 ? remaining : null);
    setReceiptFeedback(null);
    setPaying(false);
    setSubmitted(false);
    payingRef.current = false;
    payLockRef.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [installmentId]);

  useEffect(() => {
    if (occupant && phoneDigits === '') {
      setPhoneDigits(extractLocalNineDigits(occupant.phone));
    }
  }, [occupant, phoneDigits]);

  if (loading) return <PortalLoading />;
  if (loadError) return <PortalError onRetry={refresh} />;
  if (!selectedView) return <Navigate to="/portal/rejoindre" replace />;

  const month = current ? periodMonthLabel(current.installment.periodLabel) : null;
  const rentLabel = month ? t('home.rentOf', { month }) : t('home.rentFallback');
  const amountIsValid = amount !== null && amount > 0 && amount <= remaining;
  const phoneIsValid = isValidLocalPhone(phoneDigits);
  const formattedLocalPhone = formatTelephone(phoneDigits);
  const e164Phone = `+221${phoneDigits}`;

  const displayStep: FlowStep =
    stage.shown === 2 && (provider === null || amount === null || !amountIsValid || !phoneIsValid)
      ? 1
      : (stage.shown as FlowStep);
  const breakdown = computePaymentBreakdown(amount ?? 0, feeBp);

  const withLiveRegion = (view: ReactNode) => (
    <>
      {view}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {liveMessage}
      </div>
    </>
  );

  function handleBack() {
    if (payment.phase === 'submitting' || paying) return;
    if (stage.target === 0) navigate('/portal/accueil');
    else stage.goTo(stage.target - 1);
  }

  function handleRetry() {
    const code = payment.errorCode;
    resetPayment();
    setPaying(false);
    setSubmitted(false);
    payingRef.current = false;
    payLockRef.current = false;
    if (code === 'AMOUNT_TOO_HIGH' || code === 'AMOUNT_INVALID') {
      setAmount(null);
      stage.reset(0);
    } else {
      stage.reset(2);
    }
  }

  function handleConfirmPay() {
    if (payingRef.current || payment.phase !== 'idle') return;
    if (provider === null || amount === null || !phoneIsValid) return;
    const btn = paySlotRef.current?.querySelector<HTMLButtonElement>('button');
    if (btn) {
      const rect = btn.getBoundingClientRect();
      successOriginRef.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    }
    payLockRef.current = true;
    payingRef.current = true;
    setPaying(true);
    setSubmitted(true);
    void pay({ amountFcfa: amount, provider, payerPhone: e164Phone });
  }

  function goHome() {
    resetPayment();
    setPaying(false);
    setSubmitted(false);
    payingRef.current = false;
    payLockRef.current = false;
    navigate('/portal/accueil');
  }

  if (payment.phase === 'success') {
    const receipt = successReceipt;
    const totalPaidFcfa = receipt
      ? receipt.amountPaidFcfa + receipt.feeFcfa
      : breakdown.totalFcfa;
    const paidAtText = receipt
      ? formatShortDate(new Date(receipt.issuedAt))
      : formatShortDate(new Date());
    const smsPhone = formattedLocalPhone || formatTelephone(occupant?.phone ?? '');

    async function onShareSuccessReceipt() {
      if (!receipt) return;
      const result = await shareReceipt({ receipt, verifyUrl, t });
      if (result === 'shared') setReceiptFeedback(t('receipt.shared'));
      else if (result === 'copied') setReceiptFeedback(t('receipt.copied'));
      else if (result === 'fallback') {
        setReceiptFeedback(t('receipt.copyFallback', { number: receipt.receiptNumber }));
      } else if (result === 'error') {
        setReceiptFeedback(t('receipt.shareError'));
      }
    }

    function onDownloadSuccessReceipt() {
      if (!receipt || !selectedView) return;
      const ok = downloadReceiptHtml({
        receipt,
        installments: selectedView.installments,
        intents,
        qrDataUrl,
        verifyUrl,
        t,
      });
      setReceiptFeedback(ok ? t('receipt.downloaded') : t('receipt.downloadError'));
    }

    return withLiveRegion(
      <div className={`op-success flex flex-1 flex-col${successRevealed ? ' op-success--in' : ''}`}>
        {veilVisible && veilOrigin && (
          <div
            ref={veilRef}
            className="op-success-veil"
            aria-hidden="true"
            style={{ clipPath: `circle(0px at ${veilOrigin.x}px ${veilOrigin.y}px)` }}
          />
        )}
        <header className="flex items-center justify-end px-4 pt-4">
          <LanguagePill />
        </header>

        <main className="grid flex-1 content-start gap-4 px-4 pb-6 pt-3">
          <div className="grid justify-items-center gap-2 text-center">
            <div data-reveal style={revealStyle(0)}>
              <SuccessCheck />
            </div>
            <h1
              ref={successTitleRef}
              tabIndex={-1}
              data-reveal
              style={revealStyle(1)}
              className="text-titre-1 text-primaire"
            >
              {t('pay.successTitle')}
            </h1>
            <p data-reveal style={revealStyle(2)} className="text-corps text-encre-douce">
              {t('pay.smsSentTo', { phone: smsPhone })}
            </p>
          </div>

          {receipt && (
            <div data-reveal style={revealStyle(3)}>
              <Card as="article" className="grid gap-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="grid min-w-0 flex-1 gap-1.5">
                    <div>
                      <Badge statut="paye">{t('status.paid')}</Badge>
                    </div>
                    <p className="text-corps-fort text-primaire break-all">
                      {t('receipt.number')} · {receipt.receiptNumber}
                    </p>
                    <p className="text-aide text-encre-douce">
                      {t('home.paidOn', { date: paidAtText })}
                    </p>
                    <p className="text-corps text-encre">
                      {t('pay.receiptPeriodLine', {
                        space: selectedView.space.code,
                        rent: rentLabel,
                      })}
                    </p>
                    <p className="text-titre-2 tabular-nums text-encre">
                      {formatMontant(totalPaidFcfa)}
                    </p>
                  </div>

                  <div className="shrink-0">
                    {qrDataUrl ? (
                      <img
                        src={qrDataUrl}
                        alt={t('receipt.qrAlt', { number: receipt.receiptNumber })}
                        width={116}
                        height={116}
                        className="op-qr-compact"
                      />
                    ) : !qrFailed ? (
                      <div className="op-qr-compact op-qr--loading">
                        <Spinner label={t('common.loading')} taille="petit" />
                      </div>
                    ) : null}
                  </div>
                </div>
                {qrFailed && <p className="text-aide text-encre-douce">{t('receipt.qrError')}</p>}
              </Card>
            </div>
          )}

          {receiptFeedback && (
            <p role="status" className="text-center text-aide text-encre-douce">
              {receiptFeedback}
            </p>
          )}
        </main>

        <div className="op-cta">
          {receipt ? (
            <>
              <div data-reveal style={revealStyle(5)}>
                <Button icone="recu" onClick={onDownloadSuccessReceipt}>
                  {t('receipt.download')}
                </Button>
              </div>
              <div data-reveal style={revealStyle(6)}>
                <Button variante="secondaire" onClick={() => void onShareSuccessReceipt()}>
                  {t('receipt.share')}
                </Button>
              </div>
            </>
          ) : (
            <div data-reveal style={revealStyle(5)}>
              <Button icone="recu" onClick={() => navigate('/portal/recus')}>
                {t('pay.viewReceipt')}
              </Button>
            </div>
          )}
          <div data-reveal style={revealStyle(7)}>
            <Button variante="discret" onClick={goHome}>
              {t('pay.backHome')}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (payment.phase === 'error') {
    const code = payment.errorCode ?? 'GENERIC';
    const isDisabled = code === 'DISABLED';
    const isAlreadyPaid = code === 'ALREADY_PAID';
    const title = isDisabled
      ? t('pay.disabledTitle')
      : isAlreadyPaid
        ? t('pay.alreadyPaid')
        : t('pay.failedTitle');
    const text = isDisabled
      ? t('pay.disabledText')
      : isAlreadyPaid
        ? ''
        : code === 'AMOUNT_INVALID'
          ? t('pay.amountZero')
          : code === 'AMOUNT_TOO_HIGH'
            ? t('pay.amountTooHigh', { amount: formatMontant(remaining) })
            : t('pay.failedText');

    return withLiveRegion(
      <div className="op-error-view flex flex-1 flex-col">
        <header className="flex items-center justify-end px-4 pt-4">
          <LanguagePill />
        </header>
        <main className="grid flex-1 content-center gap-4 px-4 py-8">
          <Message ton="erreur" titre={title}>
            {text}
          </Message>
        </main>
        <div className="op-cta">
          {isDisabled || isAlreadyPaid ? (
            <Button onClick={goHome}>{t('pay.backHome')}</Button>
          ) : (
            <>
              <Button variante="secondaire" onClick={goHome}>
                {t('pay.backHome')}
              </Button>
              <Button onClick={handleRetry}>{t('pay.retry')}</Button>
            </>
          )}
        </div>
      </div>
    );
  }

  if (pendingActive && !revertPending) {
    return withLiveRegion(
      <div className="op-pending-view flex flex-1 flex-col">
        <header className="flex items-center justify-end px-4 pt-4">
          <LanguagePill />
        </header>
        <main className="grid flex-1 content-start gap-4 px-4 pt-8">
          <Message ton="attente" titre={t('pay.pendingTitle')}>
            {t('pay.pendingText')}
          </Message>
          {remaining > 0 && (
            <Card className="grid gap-0.5">
              <span className="text-aide text-encre-douce">{t('receipt.amount')}</span>
              <span className="text-corps-fort tabular-nums text-encre">
                {formatMontant(payment.amountFcfa ?? remaining)}
              </span>
            </Card>
          )}
        </main>
        <div className="op-cta">
          <Button variante="secondaire" onClick={goHome}>
            {t('pay.backHome')}
          </Button>
          <Button icone="historique" onClick={() => void refreshPending()}>
            {t('home.refresh')}
          </Button>
        </div>
      </div>
    );
  }

  if (!current) {
    return withLiveRegion(
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-end px-4 pt-4">
          <LanguagePill />
        </header>
        <main className="grid flex-1 content-center gap-4 px-4 py-8">
          <Message ton="info" titre={t('pay.nothingTitle')}>
            {t('pay.nothingText')}
          </Message>
        </main>
        <div className="op-cta">
          <Button onClick={goHome}>{t('pay.backHome')}</Button>
        </div>
      </div>
    );
  }

  if (current.status === 'PAID') {
    const receiptNumber = selectedView.currentReceipt?.receiptNumber;
    return withLiveRegion(
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-end px-4 pt-4">
          <LanguagePill />
        </header>
        <main className="grid flex-1 content-center gap-4 px-4 py-8">
          <Message ton="succes" titre={t('home.paidMessage')} />
        </main>
        <div className="op-cta">
          <Button variante="secondaire" onClick={goHome}>
            {t('pay.backHome')}
          </Button>
          <Button
            icone="recu"
            onClick={() => {
              if (receiptNumber) navigate(`/portal/recus/${encodeURIComponent(receiptNumber)}`);
              else navigate('/portal/recus');
            }}
          >
            {t('pay.viewReceipt')}
          </Button>
        </div>
      </div>
    );
  }

  if (!paymentsEnabled) {
    return withLiveRegion(
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-end px-4 pt-4">
          <LanguagePill />
        </header>
        <main className="grid flex-1 content-center gap-4 px-4 py-8">
          <Message ton="info" titre={t('pay.disabledTitle')}>
            {t('pay.disabledText')}
          </Message>
        </main>
        <div className="op-cta">
          <Button onClick={goHome}>{t('pay.backHome')}</Button>
        </div>
      </div>
    );
  }

  let fieldFeedback:
    | { aide: string }
    | { erreur: string }
    | { attente: string }
    | { succes: string };
  if (amount === null) {
    fieldFeedback = { aide: t('pay.amountExpected', { amount: formatMontant(remaining) }) };
  } else if (amount === 0) {
    fieldFeedback = { erreur: t('pay.amountZero') };
  } else if (amount > remaining) {
    fieldFeedback = {
      erreur: t('pay.amountTooHigh', { amount: formatMontant(remaining) }),
    };
  } else if (amount < remaining) {
    fieldFeedback = {
      attente: t('pay.amountPartial', { amount: formatMontant(remaining - amount) }),
    };
  } else {
    fieldFeedback = { succes: t('pay.amountReassurance') };
  }

  const half = Math.floor(remaining / 2);
  const quickAllActive = amount === remaining;
  const quickHalfActive = half > 0 && amount !== null && amount < remaining;
  const quickIndex = quickAllActive ? 0 : quickHalfActive ? 1 : null;

  /* La composition web partage le même état et les mêmes garde-fous que le parcours mobile. */
  if (isWebPayment) {
    return withLiveRegion(
      <PaymentWeb
        step={displayStep}
        amount={amount}
        remaining={remaining}
        month={month}
        rentLabel={rentLabel}
        provider={provider}
        formattedLocalPhone={formattedLocalPhone}
        phoneIsValid={phoneIsValid}
        amountIsValid={amountIsValid}
        breakdown={breakdown}
        busy={paying || payment.phase === 'submitting'}
        sectionRef={stage.sectionRef}
        paySlotRef={paySlotRef}
        operatorGroupRef={operatorGroupRef}
        operatorCursorRef={operatorCursorRef}
        onAmountChange={setAmount}
        onProviderChange={setProvider}
        onPhoneChange={setPhoneDigits}
        onContinue={() => stage.goTo(Math.min(2, displayStep + 1))}
        onEditAmount={() => stage.goTo(0)}
        onPay={handleConfirmPay}
        onBackHome={goHome}
      />
    );
  }

  return withLiveRegion(
    <div className="op-payment op-flow-shell flex flex-1 flex-col">
      <header className="flex items-center justify-between gap-3 px-4 pt-4">
        <button
          type="button"
          className="op-back"
          disabled={payment.phase === 'submitting' || paying}
          onClick={handleBack}
        >
          <Icon nom="retour" className="size-5" />
          <span>{t('common.back')}</span>
        </button>
        <div className="op-mobile-only">
          <LanguagePill />
        </div>
      </header>

      <main className="grid content-start gap-5 px-4 pb-6 pt-4">
        <PortalSteps
          etapes={[t('pay.stepAmount'), t('pay.stepOperator'), t('pay.stepSummary')]}
          courante={displayStep}
        />

        {displayStep === 0 && (
          <section
            ref={stage.sectionRef}
            className="grid gap-4"
            aria-labelledby="op-pay-amount-title"
          >
            <div className="grid gap-1" data-stagger>
              <h1
                id="op-pay-amount-title"
                tabIndex={-1}
                className="text-titre-1 text-primaire"
              >
                {t('pay.amountTitle')}
              </h1>
              <p className="text-corps text-encre-douce">
                {month
                  ? t('pay.amountHelp', { month, amount: formatMontant(remaining) })
                  : t('pay.amountHelpGeneric', { amount: formatMontant(remaining) })}
              </p>
            </div>

            <div className="grid gap-3">
              <div data-stagger>
                <Field
                  libelle={t('pay.amountLabel')}
                  value={amount === null ? '' : formatNombre(amount)}
                  onChange={(event) => {
                    const digits = event.currentTarget.value.replace(/\D/g, '').slice(0, 9);
                    setAmount(digits === '' ? null : Number(digits));
                  }}
                  placeholder="0"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  suffixe="F"
                  champClassName="sp-champ-montant op-amount-input"
                  {...fieldFeedback}
                />
              </div>

              <div
                className="op-quick-chips grid grid-cols-2 gap-3"
                role="group"
                aria-label={t('pay.quickLabel')}
                data-stagger
              >
                {quickIndex !== null && (
                  <span
                    className="op-quick-indicator"
                    data-pos={quickIndex === 1 ? '1' : '0'}
                    aria-hidden="true"
                  />
                )}
                <button
                  type="button"
                  className="op-quick-chip"
                  data-liquid-ripple={quickAllActive ? 'light' : undefined}
                  aria-pressed={quickAllActive}
                  onClick={() => setAmount(remaining)}
                >
                  {t('pay.quickAll')}
                </button>
                {half > 0 && (
                  <button
                    type="button"
                    className="op-quick-chip"
                    data-liquid-ripple={quickHalfActive ? 'light' : undefined}
                    aria-pressed={quickHalfActive}
                    onClick={() => setAmount(half)}
                  >
                    {t('pay.quickHalf')}
                  </button>
                )}
              </div>
            </div>
          </section>
        )}

        {displayStep === 1 && (
          <section
            ref={stage.sectionRef}
            className="grid gap-4"
            aria-labelledby="op-pay-operator-title"
          >
            <div className="grid gap-1" data-stagger>
              <h1
                id="op-pay-operator-title"
                tabIndex={-1}
                className="text-titre-1 text-primaire"
              >
                {t('pay.operatorTitle')}
              </h1>
              <p className="text-corps text-encre-douce">{t('pay.operatorHelp')}</p>
            </div>

            <div
              ref={operatorGroupRef}
              className="op-operator-group grid gap-3"
              role="radiogroup"
              aria-label={t('pay.operatorGroupLabel')}
              data-stagger
            >
              <span ref={operatorCursorRef} className="op-operator-cursor" aria-hidden="true" />
              {PROVIDER_IDS.map((id) => {
                const selected = provider === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`op-operator ${selected ? 'op-operator--selected' : ''}`}
                    onClick={() => setProvider(id)}
                  >
                    <ProviderLogo provider={id} />
                    <span className="grid min-w-0 flex-1 gap-0.5 text-left">
                      <span className="text-corps-fort text-primaire">{t(PROVIDER_NAME_KEYS[id])}</span>
                      <span className="text-aide text-encre-douce">{t(PROVIDER_NOTE_KEYS[id])}</span>
                    </span>
                    {selected ? (
                      <span className="op-operator-chosen">
                        <Icon nom="coche" className="size-4.5 shrink-0" />
                        <span>{t('operator.chosen')}</span>
                      </span>
                    ) : (
                      <span className="op-radio-dot" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>

            <div data-stagger>
              <Field
                libelle={t('pay.phoneLabel')}
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                placeholder="77 123 45 67"
                value={formattedLocalPhone}
                onChange={(event) => {
                  const digits = event.currentTarget.value.replace(/\D/g, '').slice(0, 9);
                  setPhoneDigits(digits);
                }}
                erreur={phoneDigits.length > 0 && !phoneIsValid ? t('pay.phoneError') : undefined}
                succes={phoneIsValid ? t('pay.phoneReady') : undefined}
                aide={phoneDigits.length === 0 ? t('pay.phoneHelp') : undefined}
              />
            </div>
          </section>
        )}

        {displayStep === 2 && provider !== null && amount !== null && (
          <section
            ref={stage.sectionRef}
            className="grid gap-4"
            aria-labelledby="op-pay-summary-title"
          >
            <div className="grid gap-1" data-stagger>
              <h1
                id="op-pay-summary-title"
                tabIndex={-1}
                className="text-titre-1 text-primaire"
              >
                {t('pay.summaryTitle')}
              </h1>
              <p className="text-aide text-encre-douce">
                {rentLabel} · {selectedView.space.code}
              </p>
            </div>

            <div data-stagger>
              <Card className="grid gap-3">
                <dl className="sp-recap">
                  <div>
                    <dt>{rentLabel}</dt>
                    <dd className="tabular-nums">{formatMontant(amount)}</dd>
                  </div>
                  <div>
                    <dt>{t('pay.summaryFee', { operator: t(PROVIDER_NAME_KEYS[provider]) })}</dt>
                    <dd className="tabular-nums">{formatMontant(breakdown.feeFcfa)}</dd>
                  </div>
                  <div className="sp-recap-total">
                    <dt className="text-corps-fort text-encre">{t('pay.summaryTotal')}</dt>
                    <dd className="tabular-nums">
                      <AnimatedAmount from={amount} to={breakdown.totalFcfa} format={formatMontant} />
                    </dd>
                  </div>
                </dl>
              </Card>
            </div>

            <div data-stagger>
              <Card className="flex items-center gap-3">
                <ProviderLogo provider={provider} />
                <div className="grid min-w-0 gap-0.5">
                  <span className="text-mention text-encre-douce">{t('pay.summaryPayWith')}</span>
                  <span className="text-corps-fort tabular-nums text-primaire">
                    {t(PROVIDER_NAME_KEYS[provider])} · {formattedLocalPhone}
                  </span>
                </div>
              </Card>
            </div>

            <div data-stagger>
              <Message ton="attente" titre={t('pay.summaryReassurance')} />
            </div>
          </section>
        )}
      </main>

      <div className="op-cta">
        {displayStep === 0 && (
          <Button disabled={!amountIsValid} onClick={() => stage.goTo(1)}>
            {t('pay.continue')}
          </Button>
        )}
        {displayStep === 1 && (
          <Button disabled={provider === null || !phoneIsValid} onClick={() => stage.goTo(2)}>
            {t('pay.continue')}
          </Button>
        )}
        {displayStep === 2 && (
          <div ref={paySlotRef} className="op-pay-slot">
            <Button
              className={`op-pay-button${
                paying && payment.phase === 'submitting' ? ' op-pay-button--busy' : ''
              }`}
              disabled={!amountIsValid || provider === null || !phoneIsValid}
              chargement={paying && payment.phase === 'submitting'}
              texteChargement={t('pay.paying')}
              onClick={handleConfirmPay}
            >
              {t('pay.confirm', { amount: formatMontant(breakdown.totalFcfa) })}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
