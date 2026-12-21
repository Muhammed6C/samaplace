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
  const isFaqActive = pathname === '/' && hash === '#faq';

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
            <Link to="/#comment-ca-marche" className={navPillClass(isHowActive)}>
              {t('navHowItWorks')}
            </Link>
            <Link to="/annonces" className={navPillClass(isListingsActive)}>
              {t('navListings')}
            </Link>
            <Link to="/#contact" className={navPillClass(isContactActive)}>
              {t('navContact')}
            </Link>
            <Link to="/#faq" className={navPillClass(isFaqActive)}>
              {t('navFaq')}
            </Link>
          </nav>

          {/* Desktop Right Controls */}
          <div className="hidden shrink-0 items-center gap-4 lg:flex">
            <div
              role="group"
              aria-label="Sélection de la langue"
              className="inline-flex items-center gap-1 rounded-full border border-[#DCE8F6] bg-[#EFF5FC] p-1 pl-2.5"
            >
              <Globe size={15} className="shrink-0 text-[#0B3D91]" aria-hidden="true" />
              <button
                type="button"
                onClick={() => onSetLocale('fr')}
                aria-pressed={locale === 'fr'}
                className={`rounded-full px-2.5 py-1 text-[12px] font-bold transition ${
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
                className={`rounded-full px-2.5 py-1 text-[12px] font-bold transition ${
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
                  className="inline-flex items-center gap-1.5 text-[14px] font-bold text-[#0B3D91] no-underline transition hover:text-[#1F8ED9]"
                >
                  <UserRound size={16} aria-hidden="true" />
                  {t('navLogin')}
                </Link>
                <Link
                  to="/register"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#0B3D91] px-6 text-[14px] font-bold text-white no-underline shadow-[0_6px_16px_rgba(11,61,145,0.18)] transition hover:-translate-y-0.5 hover:bg-[#0A3379]"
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
              <Link to="/#comment-ca-marche" onClick={() => setMobileOpen(false)} className={`${navPillClass(isHowActive)} justify-start`}>
                {t('navHowItWorks')}
              </Link>
              <Link to="/annonces" onClick={() => setMobileOpen(false)} className={`${navPillClass(isListingsActive)} justify-start`}>
                {t('navListings')}
              </Link>
              <Link to="/#contact" onClick={() => setMobileOpen(false)} className={`${navPillClass(isContactActive)} justify-start`}>
                {t('navContact')}
              </Link>
              <Link to="/#faq" onClick={() => setMobileOpen(false)} className={`${navPillClass(isFaqActive)} justify-start`}>
                {t('navFaq')}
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
              <a
                href="https://wa.me/221770000000"
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 text-[14px] font-semibold text-white no-underline transition hover:border-white/30 hover:bg-white/10"
              >
                <MessageCircle size={16} className="text-[#4FD3BE]" aria-hidden="true" />
                WhatsApp direct
              </a>
            </div>
          </div>

          {/* 4-Column Main Footer Grid */}
          <div className="grid gap-10 py-11 sm:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr_1.15fr]">
            {/* Col 1: Brand + Socials */}
            <div className="max-w-xs">
              <Link to="/" className="inline-flex items-center gap-3 no-underline">
                <span className="grid size-10 place-items-center rounded-xl bg-white p-1.5 shadow-[0_6px_16px_rgba(0,0,0,0.2)]">
                  <img
                    src="/samaplace-symbol.png"
                    alt=""
                    width="28"
                    height="28"
                    className="h-7 w-7 object-contain"
                  />
                </span>
                <span className="text-[20px] font-extrabold tracking-tight text-white">
                  Sama<span className="text-[#3B82F6]">Place</span>
                </span>
              </Link>
              <p className="mt-4 text-[13.5px] leading-6 text-[#9FB3D1]">
                {t('homeFooterTagline')}
              </p>

              <div className="mt-6 flex items-center gap-2.5">
                {[
                  {
                    label: 'LinkedIn',
                    href: '#contact',
                    path: 'M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2zM4 4a2 2 0 1 1 0 4 2 2 0 0 1 0-4z',
                  },
                  {
                    label: 'Facebook',
                    href: '#contact',
                    path: 'M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z',
                  },
                  {
                    label: 'Instagram',
                    href: '#contact',
                    path: 'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm5 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm6.5-.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2z',
                  },
                  {
                    label: 'WhatsApp',
                    href: 'https://wa.me/221770000000',
                    path: 'M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z',
                  },
                ].map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target={social.href.startsWith('http') ? '_blank' : undefined}
                    rel={social.href.startsWith('http') ? 'noreferrer' : undefined}
                    aria-label={social.label}
                    className="grid size-9 place-items-center rounded-lg border border-white/12 bg-white/[0.04] text-[#9FB3D1] transition hover:border-[#3B82F6]/60 hover:bg-[#1D6BFF]/15 hover:text-white"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d={social.path} />
                    </svg>
                  </a>
                ))}
              </div>
            </div>

            {/* Col 2: Nos Solutions */}
            <div>
              <h3 className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-[#CBD8EB]">
                Nos Solutions
              </h3>
              <ul className="mt-4 space-y-3 text-[13.5px]">
                {[
                  { label: 'Boutiques & Magasins', to: '/annonces' },
                  { label: 'Bureaux professionnels', to: '/annonces' },
                  { label: 'Entrepôts & Dépôts', to: '/annonces' },
                  { label: 'Showrooms & Kiosques', to: '/annonces' },
                  { label: 'Gestion & Loyers Wave / OM', to: '/register' },
                ].map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.to}
                      className="group inline-flex items-center gap-2.5 text-[#9FB3D1] no-underline transition hover:text-white"
                    >
                      <span aria-hidden="true" className="size-1.5 rounded-full bg-[#2F80FF] transition-transform group-hover:scale-125" />
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 3: Navigation */}
            <div>
              <h3 className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-[#CBD8EB]">
                Navigation
              </h3>
              <ul className="mt-4 space-y-3 text-[13.5px]">
                {[
                  { label: t('navHome'), to: '/' },
                  { label: t('navHowItWorks'), to: '/#comment-ca-marche' },
                  { label: t('navListings'), to: '/annonces' },
                  { label: t('navContact'), to: '/#contact' },
                  { label: t('navFaq'), to: '/#faq' },
                  { label: t('navLogin'), to: '/login' },
                  { label: t('navRegister'), to: '/register' },
                ].map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="group inline-flex items-center gap-2.5 text-[#9FB3D1] no-underline transition hover:text-white"
                    >
                      <span aria-hidden="true" className="size-1.5 rounded-full bg-[#2F80FF] transition-transform group-hover:scale-125" />
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 4: Contact & Siège */}
            <div>
              <h3 className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-[#CBD8EB]">
                Contact &amp; Siège
              </h3>
              <ul className="mt-4 space-y-3.5 text-[13.5px] text-[#B7C7DF]">
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[0.04] text-[#60A5FA]">
                    <MapPin size={14} aria-hidden="true" />
                  </span>
                  <span>{t('homeContactLocationAddress')}</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[0.04] text-[#60A5FA]">
                    <Mail size={14} aria-hidden="true" />
                  </span>
                  <a
                    href="mailto:contact@samaplace.sn"
                    className="truncate text-[#B7C7DF] no-underline transition hover:text-white"
                  >
                    contact@samaplace.sn
                  </a>
                </li>
                <li className="flex items-center gap-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[0.04] text-[#60A5FA]">
                    <Phone size={14} aria-hidden="true" />
                  </span>
                  <a
                    href="tel:+221770000000"
                    className="text-[#B7C7DF] no-underline transition hover:text-white"
                  >
                    +221 77 000 00 00
                  </a>
                </li>
              </ul>

              {/* Opening hours card */}
              <div className="mt-4 rounded-xl border border-white/12 bg-white/[0.03] px-4 py-3">
                <div className="flex items-center gap-2 text-[12px] font-bold text-white">
                  <Clock3 size={13} className="text-[#60A5FA]" aria-hidden="true" />
                  {t('homeContactHoursLabel')}
                </div>
                <p className="mt-1 text-[12px] text-[#9FB3D1]">
                  {t('homeContactHoursValue')} (GMT)
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Legal & Back-to-top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-[12.5px] text-[#8DA3C4]">
            <div className="flex flex-wrap items-center gap-3">
              <p>{t('homeFooterCopyright')}</p>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2F80FF]/35 bg-[#0F2454] px-3 py-1 text-[11.5px] font-semibold text-[#78B3FF]">
                <Clock3 size={12} aria-hidden="true" />
                Dakar · GMT
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <Link to="/#contact" className="text-[#8DA3C4] no-underline transition hover:text-white">
                Mentions légales
              </Link>
              <Link to="/#contact" className="text-[#8DA3C4] no-underline transition hover:text-white">
                Confidentialité
              </Link>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2 text-[12px] font-semibold text-[#CBD8EB] transition hover:border-white/25 hover:bg-white/10 hover:text-white"
              >
                Haut de page
                <ArrowUp size={13} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
