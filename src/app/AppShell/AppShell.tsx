import { useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { switchAppLocale } from '@core/i18n';
import { isReadOnlySession } from '@core/domain-engines/rbac';
import { useAuthStore } from '@modules/auth/application/useAuthStore';
import { SandboxBanner } from '@shared/feedback/SandboxBanner';
import { NetworkStatusPill } from '@shared/feedback/NetworkStatusPill';
import type { SupportedLocale } from '@core/contracts/domain-types';

export function AppShell({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation();
  const location = useLocation();
  const { session, logout } = useAuthStore();
  const [locale, setLocale] = useState<SupportedLocale>((i18n.language as SupportedLocale) || 'fr');

  // Le portail occupant est une expérience mobile plein écran : pas de bandeau ni de navigation desktop.
  if (location.pathname === '/portal' || location.pathname.startsWith('/portal/')) {
    return <>{children}</>;
  }

  function toggleLang() {
    const next: SupportedLocale = locale === 'fr' ? 'wo' : 'fr';
    setLocale(next);
    switchAppLocale(next);
  }

  const readOnly = isReadOnlySession(session);

  return (
    <div className="min-h-screen flex flex-col bg-fond">
      <SandboxBanner />
      <header className="border-b border-bordure bg-carte px-4 py-3">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link to="/" className="text-lg font-bold text-primaire no-underline">
              <img src="/apple-touch-icon.png" alt="" width="32" height="32" className="mr-2 inline-block align-middle" />
              <span className="align-middle">SamaPlace</span>
            </Link>
            <NetworkStatusPill />
            {session && readOnly && (
              <span className="rounded bg-ardoise-200 px-2 py-0.5 text-xs font-medium text-encre">
                Lecture seule
              </span>
            )}
          </div>

          <nav className="flex flex-wrap items-center gap-3 text-sm">
            <Link to="/design-system" className="text-encre-douce hover:text-primaire no-underline">
              Design system
            </Link>
            {!session && (
              <Link to="/register" className="text-encre-douce hover:text-primaire no-underline">
                Créer mon espace
              </Link>
            )}
            {session?.user.role === 'SAMAPLACE_ADMIN' && (
              <>
                <Link to="/saas" className="text-encre-douce hover:text-primaire no-underline">
                  Console SaaS
                </Link>
                <Link to="/saas/tenants" className="text-encre-douce hover:text-primaire no-underline">
                  Espaces clients
                </Link>
                <Link to="/saas/plans" className="text-encre-douce hover:text-primaire no-underline">
                  Offres
                </Link>
                <Link to="/saas/settings/trial" className="text-encre-douce hover:text-primaire no-underline">
                  Essai gratuit
                </Link>
              </>
            )}
            {(session?.user.role === 'INSTITUTION_ADMIN' || session?.user.role === 'DECIDER') && (
              <>
                <Link to="/app/marche-sandaga/dashboard" className="text-encre-douce hover:text-primaire no-underline">
                  Tableau de bord
                </Link>
                <Link to="/app/marche-sandaga/setup" className="text-encre-douce hover:text-primaire no-underline">
                  Configuration
                </Link>
                <Link to="/app/marche-sandaga/properties" className="text-encre-douce hover:text-primaire no-underline">
                  Biens
                </Link>
                <Link to="/app/marche-sandaga/occupants" className="text-encre-douce hover:text-primaire no-underline">
                  Échéances
                </Link>
                <Link to="/app/marche-sandaga/arrears" className="text-encre-douce hover:text-primaire no-underline">
                  Impayés
                </Link>
              </>
            )}
            {session?.user.role === 'FIELD_AGENT' && (
              <Link to="/field/tour" className="text-encre-douce hover:text-primaire no-underline">
                Tournée
              </Link>
            )}
            {session?.user.role === 'OCCUPANT' && (
              <Link to="/portal/accueil" className="text-encre-douce hover:text-primaire no-underline">
                Portail occupant
              </Link>
            )}
            <a href="/public-lite.html?token=sms-san-a101" className="text-xs text-primaire underline">
              Lien SMS Public (&lt;150Ko)
            </a>
            <button
              type="button"
              onClick={toggleLang}
              className="rounded border border-bordure-champ px-2 py-1 text-xs font-medium"
            >
              {locale === 'fr' ? 'Wolof' : 'Français'}
            </button>
            {session && (
              <button
                type="button"
                onClick={() => void logout()}
                className="text-xs font-medium text-alerte hover:underline"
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
