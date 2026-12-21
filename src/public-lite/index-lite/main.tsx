import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './lite.css';
import type { SupportedLocale } from '@core/contracts/domain-types';
import { getLiteText } from '@public-lite/i18n-minimal';
import { PublicSmsPaymentPage } from '@public-lite/pages/PublicSmsPaymentPage';
import { PublicReceiptVerifyPage } from '@public-lite/pages/PublicReceiptVerifyPage';

/**
 * Point d'entrée autonome ultra-léger (< 150 Ko) : aucune dépendance Back-Office.
 */
function PublicLiteApp() {
  const [locale, setLocale] = useState<SupportedLocale>('fr');
  const txt = getLiteText(locale);
  const params = new URLSearchParams(window.location.search);
  const receiptCode = params.get('verify');
  const smsToken = params.get('token') ?? 'sms-san-a101';

  return (
    <main className="mx-auto max-w-md p-4 font-sans">
      <div className="mb-3 rounded-petit bg-attente-doux px-3 py-2 text-aide font-medium text-attente">
        {txt.sandbox}
      </div>
      <header className="mb-4 flex items-center justify-between border-b border-bordure pb-3">
        <a href="/" aria-label="SamaPlace - accueil" className="flex items-center gap-2 text-inherit no-underline">
          <img src="/apple-touch-icon.png" alt="" width="32" height="32" />
          <h1 className="text-corps-fort text-primaire">{txt.title}</h1>
        </a>
        <button
          type="button"
          onClick={() => setLocale(locale === 'fr' ? 'wo' : 'fr')}
          className="min-h-cible rounded-bouton border border-bordure-champ bg-carte px-3 text-aide"
        >
          {txt.switchLang}
        </button>
      </header>
      {receiptCode ? (
        <PublicReceiptVerifyPage receiptCode={receiptCode} locale={locale} />
      ) : (
        <PublicSmsPaymentPage token={smsToken} locale={locale} />
      )}
    </main>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PublicLiteApp />
  </StrictMode>
);
