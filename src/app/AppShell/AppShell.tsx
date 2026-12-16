import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { switchAppLocale } from '@core/i18n';
import { isReadOnlySession } from '@core/domain-engines/rbac';
import { useAuthStore } from '@modules/auth/application/useAuthStore';
import { SandboxBanner } from '@shared/feedback/SandboxBanner';
import { NetworkStatusPill } from '@shared/feedback/NetworkStatusPill';
import type { SupportedLocale } from '@core/contracts/domain-types';

export function AppShell({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation();
  const { session, logout } = useAuthStore();
  const [locale, setLocale] = useState<SupportedLocale>((i18n.language as SupportedLocale) || 'fr');

  function toggleLang() {
    const next: SupportedLocale = locale === 'fr' ? 'wo' : 'fr';
    setLocale(next);
    switchAppLocale(next);
  }

  const readOnly = isReadOnlySession(session);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <SandboxBanner />
      <header className="border-b bg-white px-4 py-3">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link to="/" className="text-lg font-bold text-emerald-800">
              SamaPlace
            </Link>
            <NetworkStatusPill />
            {session && readOnly && (
              <span className="rounded bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-800">
                Lecture seule
              </span>
            )}
          </div>

          <nav className="flex flex-wrap items-center gap-3 text-sm">
            {session?.user.role === 'SAMAPLACE_ADMIN' && (
              <Link to="/saas/tenants" className="text-slate-700 hover:text-emerald-700">
                Console SaaS
              </Link>
            )}
            {(session?.user.role === 'INSTITUTION_ADMIN' || session?.user.role === 'DECIDER') && (
              <>
                <Link to="/app/marche-sandaga/dashboard" className="text-slate-700 hover:text-emerald-700">
                  Tableau de bord
                </Link>
                <Link to="/app/marche-sandaga/setup" className="text-slate-700 hover:text-emerald-700">
                  Biens
                </Link>
                <Link to="/app/marche-sandaga/occupants" className="text-slate-700 hover:text-emerald-700">
                  Échéances
                </Link>
                <Link to="/app/marche-sandaga/arrears" className="text-slate-700 hover:text-emerald-700">
                  Impayés
                </Link>
              </>
            )}
            {session?.user.role === 'FIELD_AGENT' && (
              <Link to="/field/tour" className="text-slate-700 hover:text-emerald-700">
                Tournée
              </Link>
            )}
            {session?.user.role === 'OCCUPANT' && (
              <>
                <Link to="/portal/balance" className="text-slate-700 hover:text-emerald-700">
                  Mon Solde
                </Link>
                <Link to="/portal/pay" className="text-slate-700 hover:text-emerald-700">
                  Payer
                </Link>
              </>
            )}
            <a href="/public-lite.html?token=sms-san-a101" className="text-xs text-emerald-700 underline">
              Lien SMS Public (&lt;150Ko)
            </a>
            <button
              type="button"
              onClick={toggleLang}
              className="rounded border border-slate-300 px-2 py-1 text-xs font-medium"
            >
              {locale === 'fr' ? 'Wolof' : 'Français'}
            </button>
            {session && (
              <button
                type="button"
                onClick={() => void logout()}
                className="text-xs font-medium text-rose-700 hover:underline"
              >
                Déconnexion ({session.user.role})
              </button>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 p-4">{children}</main>
    </div>
  );
}
