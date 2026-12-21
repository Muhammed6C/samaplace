import { useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUp,
  Clock3,
  Globe,
  LogOut,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  UserPlus,
  UserRound,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { SupportedLocale } from '@core/contracts/domain-types';
import './vitrine.css';

type PublicVitrineShellProps = {
  children: ReactNode;
  locale: SupportedLocale;
  onSetLocale: (next: SupportedLocale) => void;
  isAuthenticated: boolean;
  onLogout: () => void;
};

export function PublicVitrineShell({
  children,
  locale,
  onSetLocale,
  isAuthenticated,
  onLogout,
}: PublicVitrineShellProps) {
  const { t } = useTranslation('public-listings');
  const { pathname, hash } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHomeActive = pathname === '/' && !hash;
  const isListingsActive = pathname === '/annonces' || pathname.startsWith('/annonces/');
  const isHowActive = pathname === '/' && hash === '#comment-ca-marche';
  const isContactActive = pathname === '/' && hash === '#contact';

  const navPillClass = (active: boolean) =>
    active
      ? 'inline-flex items-center rounded-full border border-[#BBD6F7] bg-[#E8F2FE] px-4 py-2 text-[14px] font-bold text-[#0B3D91] no-underline transition'
      : 'inline-flex items-center rounded-full border border-transparent px-4 py-2 text-[14px] font-semibold text-[#364558] no-underline transition hover:bg-[#F1F6FC] hover:text-[#0B3D91]';

  return (
    <div className="flex min-h-screen flex-col bg-[#FAFDFF] text-[#1E2A3B]">
      <header className="sticky top-0 z-30 border-b border-[#E6EEF8] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-[76px] max-w-[1220px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
          {/* Brand Logo */}
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
  const isFaqActive = pathname === '/' && hash === '#faq';
            className="flex shrink-0 items-center gap-2.5 text-[20px] font-extrabold tracking-[-0.02em] text-[#0B3D91] no-underline"
          >
            <img
              src="/samaplace-symbol.png"
              alt=""
              width="42"
              height="42"
              className="h-10 w-10 object-contain"
            />
            <span>SamaPlace</span>
          </Link>

          {/* Desktop Centered Nav */}
          <nav aria-label="Navigation principale" className="hidden items-center gap-1 lg:flex">
            <Link to="/" className={navPillClass(isHomeActive)}>
              {t('navHome')}
            </Link>
            <Link to="/annonces" className={navPillClass(isListingsActive)}>
              {t('navListings')}
            </Link>
            <Link to="/#comment-ca-marche" className={navPillClass(isHowActive)}>
              {t('navHowItWorks')}
            </Link>
            <Link to="/#contact" className={navPillClass(isContactActive)}>
              {t('navContact')}
            </Link>
          </nav>

          {/* Desktop Right Controls */}
          <div className="hidden shrink-0 items-center gap-4 lg:flex">
            <div
              role="group"
              aria-label="Sélection de la langue"
              className="inline-flex items-center rounded-full border border-[#DCE8F6] bg-[#EFF5FC] p-1"
            >
              <button
                type="button"
                onClick={() => onSetLocale('fr')}
              <Globe size={15} className="shrink-0 text-[#0B3D91]" aria-hidden="true" />
                aria-pressed={locale === 'fr'}
                className={`rounded-full px-3 py-1 text-[12px] font-bold transition ${
            <Link to="/#faq" className={navPillClass(isFaqActive)}>
              {t('navFaq')}
            </Link>
                  locale === 'fr'
                    ? 'bg-white text-[#0B3D91] shadow-[0_2px_6px_rgba(11,61,145,0.12)]'
                    : 'text-[#5E6E80] hover:text-[#0B3D91]'
                }`}
              >
                FR
              </button>
              <button
                type="button"
                onClick={() => onSetLocale('wo')}
                aria-pressed={locale === 'wo'}
                className={`rounded-full px-3 py-1 text-[12px] font-bold transition ${
                  locale === 'wo'
                    ? 'bg-white text-[#0B3D91] shadow-[0_2px_6px_rgba(11,61,145,0.12)]'
                    : 'text-[#5E6E80] hover:text-[#0B3D91]'
                }`}
              >
                WO
              </button>
            </div>

            {!isAuthenticated ? (
              <>
                <Link
                  to="/login"
                  className="text-[14px] font-bold text-[#0B3D91] no-underline transition hover:text-[#1F8ED9]"
                >
                  <UserRound size={16} aria-hidden="true" />
                  {t('navLogin')}
                </Link>
                <Link
                  to="/register"
                  className="inline-flex h-11 items-center justify-center rounded-full bg-[#0B3D91] px-6 text-[14px] font-bold text-white no-underline shadow-[0_6px_16px_rgba(11,61,145,0.18)] transition hover:bg-[#0A3379]"
                >
                  <UserPlus size={16} aria-hidden="true" />
                  {t('navRegister')}
                </Link>
              </>
            ) : (
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex h-11 items-center gap-2 rounded-full border border-[#F2C3BC] bg-[#FFF1EF] px-4 text-[14px] font-bold text-[#B03A27] transition hover:bg-[#FFE3DE]"
              >
                <LogOut size={16} aria-hidden="true" />
                {t('navLogout')}
              </button>
            )}
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => onSetLocale(locale === 'fr' ? 'wo' : 'fr')}
              aria-label={locale === 'fr' ? 'Changer la langue en wolof' : 'Changer la langue en français'}
              className="inline-flex h-10 items-center rounded-full border border-[#DCE8F6] bg-[#EFF5FC] px-3 text-xs font-bold text-[#0B3D91]"
            >
              {locale === 'fr' ? 'WO' : 'FR'}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((value) => !value)}
              aria-expanded={mobileOpen}
              aria-controls="vitrine-mobile-nav"
              aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              className="grid size-10 place-items-center rounded-xl border border-[#DCE8F6] bg-white text-[#0B3D91]"
            >
              {mobileOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div id="vitrine-mobile-nav" className="border-t border-[#E6EEF8] bg-white px-4 pb-5 pt-3 lg:hidden">
            <nav aria-label="Navigation mobile" className="grid gap-1">
              <Link to="/" onClick={() => setMobileOpen(false)} className={`${navPillClass(isHomeActive)} justify-start`}>
                {t('navHome')}
              </Link>
              <Link to="/annonces" onClick={() => setMobileOpen(false)} className={`${navPillClass(isListingsActive)} justify-start`}>
                {t('navListings')}
              </Link>
              <Link to="/#comment-ca-marche" onClick={() => setMobileOpen(false)} className={`${navPillClass(isHowActive)} justify-start`}>
                {t('navHowItWorks')}
              </Link>
              <Link to="/#contact" onClick={() => setMobileOpen(false)} className={`${navPillClass(isContactActive)} justify-start`}>
                {t('navContact')}
              </Link>
            </nav>
            <div className="mt-4 grid gap-2 border-t border-[#E6EEF8] pt-4">
              {!isAuthenticated ? (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex h-11 items-center justify-center rounded-full border-2 border-[#0B3D91] bg-white text-[14px] font-bold text-[#0B3D91] no-underline"
                  >
                    {t('navLogin')}
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex h-11 items-center justify-center rounded-full bg-[#0B3D91] text-[14px] font-bold text-white no-underline"
                  >
                    {t('navRegister')}
              <Link to="/#faq" onClick={() => setMobileOpen(false)} className={`${navPillClass(isFaqActive)} justify-start`}>
                {t('navFaq')}
              </Link>
                  </Link>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onLogout();
                  }}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[#F2C3BC] bg-[#FFF1EF] text-[14px] font-bold text-[#B03A27]"
                >
                  <LogOut size={16} aria-hidden="true" />
                  {t('navLogout')}
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      <div className="flex-1">{children}</div>

      <footer className="relative overflow-hidden bg-[#071432] text-white">
        {/* Subtle dotted world/grid matrix background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-45"
          style={{
            backgroundImage: 'radial-gradient(rgba(96, 165, 250, 0.28) 1.35px, transparent 1.35px)',
            backgroundSize: '16px 16px',
            maskImage: 'radial-gradient(ellipse 80% 70% at 52% 48%, #000 35%, transparent 100%)',
            WebkitMaskImage: 'radial-gradient(ellipse 80% 70% at 52% 48%, #000 35%, transparent 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/3 h-64 w-96 rounded-full bg-[#1D6BFF]/15 blur-3xl"
        />

        <div className="relative mx-auto max-w-[1220px] px-5 pb-8 pt-12 sm:px-8 lg:px-10 lg:pt-14">
          {/* Top CTA Banner */}
          <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-10 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <h2 className="vitrine-hero-title text-[24px] font-extrabold leading-tight tracking-[-0.02em] text-white sm:text-[30px]">
                Prêt à développer votre{' '}
                <span className="text-[#2F80FF]">activité</span> ?
              </h2>
              <p className="mt-2 text-[14.5px] leading-relaxed text-[#9FB3D1]">
                Publiez votre local ou contactez directement les propriétaires partout au Sénégal.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/register"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#1D6BFF] px-5 text-[14px] font-bold text-white no-underline shadow-[0_10px_24px_rgba(29,107,255,0.28)] transition hover:-translate-y-0.5 hover:bg-[#1558D6]"
              >
                {t('homePrimaryCta')}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <p className="mt-3 text-sm leading-6 text-[#5E6E80]">{t('homeFooterTagline')}</p>
            </div>
            <div>
              <h2 className="text-xs font-bold uppercase tracking-[0.1em] text-[#0B3D91]">Navigation</h2>
              <ul className="mt-3 space-y-2 text-sm">
                <li><Link to="/" className="text-[#4A5B70] no-underline hover:text-[#0B3D91]">{t('navHome')}</Link></li>
                <li><Link to="/annonces" className="text-[#4A5B70] no-underline hover:text-[#0B3D91]">{t('navListings')}</Link></li>
                <li><Link to="/#comment-ca-marche" className="text-[#4A5B70] no-underline hover:text-[#0B3D91]">{t('navHowItWorks')}</Link></li>
                <li><Link to="/#contact" className="text-[#4A5B70] no-underline hover:text-[#0B3D91]">{t('navContact')}</Link></li>
              </ul>
            </div>
            <div>
              <h2 className="text-xs font-bold uppercase tracking-[0.1em] text-[#0B3D91]">{t('homeOwnerBannerEyebrow')}</h2>
              <ul className="mt-3 space-y-2 text-sm">
                <li><Link to="/register" className="text-[#4A5B70] no-underline hover:text-[#0B3D91]">{t('homePrimaryCta')}</Link></li>
                <li><Link to="/login" className="text-[#4A5B70] no-underline hover:text-[#0B3D91]">{t('navLogin')}</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#EBF2FA] pt-6 text-xs text-[#5E6E80]">
            <p>{t('homeFooterCopyright')}</p>
            <p>FR / WO</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
