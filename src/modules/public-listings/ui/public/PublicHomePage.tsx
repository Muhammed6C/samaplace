import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  Check,
  Clock3,
  Globe2,
  Handshake,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Play,
  Rocket,
  Send,
  ShieldCheck,
  UserRound,
  UserRoundCheck,
  Search,
  Users,
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { PublicListing } from '@core/contracts/domain-types';
import { usePublicListings } from '@modules/public-listings/application/usePublicListings';
import { PublicListingCard } from './PublicListingCard';
import {
  CompareSpacesIllustration,
  DirectContactIllustration,
  SearchSpaceIllustration,
  SenegalHeroMapIllustration,
} from './illustrations';

export function PublicHomePage() {
  const { t } = useTranslation('public-listings');
  const { hash } = useLocation();
  const publicListings = usePublicListings();
  const [items, setItems] = useState<PublicListing[]>([]);
  const [activeHowStep, setActiveHowStep] = useState(0);
  const [activeValueIndex, setActiveValueIndex] = useState(0);
  const [valuesPaused, setValuesPaused] = useState(false);
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactTopic, setContactTopic] = useState<'find' | 'publish' | 'other'>('find');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSent, setContactSent] = useState(false);
  const marqueeTrackRef = useRef<HTMLDivElement | null>(null);
  const marqueePausedRef = useRef(false);

  const [phoneInteractive, setPhoneInteractive] = useState({ rx: 0, ry: 0, active: false });
  useEffect(() => {
    let active = true;
    void publicListings.listPublishedListings().then((result) => {
      if (active) setItems(result);
    });
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hash) return;
    const id = hash.replace(/^#/, '');
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [hash]);

  useEffect(() => {
    const track = marqueeTrackRef.current;
    if (!track) return;

    let rafId = 0;
    let lastTime = performance.now();
    let halfWidth = track.scrollWidth / 2;
    let offset = halfWidth > 0 ? -halfWidth : 0;
    const speedPxPerSec = 52;

    const handleResize = () => {
      halfWidth = track.scrollWidth / 2;
      if (halfWidth > 0 && offset < -halfWidth) {
        offset = -halfWidth;
      }
    };

    window.addEventListener('resize', handleResize);

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!marqueePausedRef.current && halfWidth > 0) {
        offset += speedPxPerSec * dt;
        if (offset >= 0) {
          offset -= halfWidth;
        }
        track.style.transform = `translate3d(${offset.toFixed(2)}px, 0, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  useEffect(() => {
    if (valuesPaused) return;
    const timer = window.setInterval(() => {
      setActiveValueIndex((prev) => (prev + 1) % 4);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [valuesPaused]);

  const showcaseItems = items.slice(0, 3);

  function handleContactSubmit(event: FormEvent) {
    event.preventDefault();
    if (!contactName.trim() || !contactPhone.trim() || !contactMessage.trim()) return;
    setContactSent(true);
  }

  const trustItems = [
    {
      icon: BadgeCheck,
      title: t('homeTrustReliableTitle'),
      text: t('homeTrustReliableText'),
      accent: 'bg-[#E8F3FE] text-[#0B3D91]',
      iconAnim: 'vitrine-icon-pulse',
    },
    {
      icon: Handshake,
      title: t('homeTrustDirectTitle'),
      text: t('homeTrustDirectText'),
      accent: 'bg-[#DDF8F3] text-[#0B6E5F]',
      iconAnim: 'vitrine-icon-wiggle',
    },
    {
      icon: UserRoundCheck,
      title: t('homeTrustFreeTitle'),
      text: t('homeTrustFreeText'),
      accent: 'bg-[#E8F3FE] text-[#1D7BE5]',
      iconAnim: 'vitrine-icon-bob',
    },
    {
      icon: Globe2,
      title: t('homeTrustCoverageTitle'),
      text: t('homeTrustCoverageText'),
      accent: 'bg-[#DDF8F3] text-[#0B6E5F]',
      iconAnim: 'vitrine-icon-spin-slow',
    },
  ];

  return (
    <main>
      {/* ==================== HERO SECTION ==================== */}
      <section className="vitrine-grid-bg relative overflow-hidden border-b border-[#E7EFF9]">
        {/* Soft radial light glow behind text and map */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_72%_45%,rgba(208,232,255,0.45),transparent_55%)]"
        />

        <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-10 sm:px-6 sm:pt-14 lg:px-8 lg:pb-16 lg:pt-14">
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,1.08fr)] lg:gap-6">
            {/* Left Copy Column */}
            <div className="max-w-[560px]">
              <h1 className="vitrine-hero-title vitrine-fade-up text-[38px] font-extrabold leading-[1.16] tracking-[-0.015em] text-[#152238] [text-wrap:balance] sm:text-[50px] lg:text-[54px] xl:text-[58px]">
                {t('homeTitlePrefix')}{' '}
                <span className="relative mx-1 inline-block bg-gradient-to-r from-[#0B3D91] via-[#1D7BE5] to-[#1F8ED9] bg-clip-text pb-2 text-transparent">
                  {t('homeTitleHighlight')}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 180 14"
                    fill="none"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute -bottom-0.5 left-0 h-[10px] w-full"
                  >
                    <path
                      d="M3 10.5C44 3.5 112 2.5 177 8.5"
                      stroke="#4FD3BE"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                      className="vitrine-draw-underline"
                    />
                  </svg>
                </span>{' '}
                {t('homeTitleSuffix')}
              </h1>

              <p className="vitrine-fade-up vitrine-delay-1 mt-5 max-w-[500px] text-[16.5px] leading-[1.7] text-[#4A5B70] sm:text-[17.5px]">
                {t('homeTextLead')}
              </p>

              {/* 3 frameless fluid benefits */}
              <div className="vitrine-fade-up vitrine-delay-1 mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                {[
                  { icon: ShieldCheck, label: t('homeHeroBenefit1'), color: 'text-[#1D7BE5]' },
                  { icon: Zap, label: t('homeHeroBenefit2'), color: 'text-[#0B6E5F]' },
                  { icon: Clock3, label: t('homeHeroBenefit3'), color: 'text-[#0B3D91]' },
                ].map(({ icon: Icon, label, color }) => (
                  <div key={label} className="group inline-flex items-center gap-2.5">
                    <Icon
                      size={22}
                      strokeWidth={2.2}
                      aria-hidden="true"
                      className={`${color} shrink-0 transition-transform duration-200 group-hover:scale-115`}
                    />
                    <span className="text-[14.5px] font-bold text-[#152238]">{label}</span>
                  </div>
                ))}
              </div>

              <div className="vitrine-fade-up vitrine-delay-2 mt-8 flex flex-wrap items-center gap-5">
                <Link
                  to="/register"
                  className="inline-flex h-12 items-center justify-center rounded-full border-2 border-[#0B3D91] bg-white px-7 text-[15px] font-bold text-[#0B3D91] no-underline shadow-[0_6px_16px_rgba(11,61,145,0.06)] transition hover:bg-[#0B3D91] hover:text-white"
                >
                  {t('homePrimaryCta')}
                </Link>
                <a
                  href="#comment-ca-marche"
                  className="group inline-flex h-12 items-center gap-2.5 text-[15px] font-bold text-[#0B3D91] no-underline transition hover:text-[#1D7BE5]"
                >
                  <span className="grid size-8 place-items-center rounded-full bg-[#E8F3FE] text-[#1D7BE5] transition group-hover:bg-[#1D7BE5] group-hover:text-white">
                    <Play size={13} className="translate-x-[1px] fill-current" aria-hidden="true" />
                  </span>
                  {t('homeSecondaryCta')}
                </a>
              </div>
            </div>

            {/* Right Bespoke SVG Senegal Map Column */}
            <div className="vitrine-fade-up vitrine-delay-1 relative">
              <SenegalHeroMapIllustration listings={items} />
            </div>
          </div>

        </div>
      </section>

      {/* ==================== CIRCULATING ADVERTISING TICKER BAND ==================== */}
      <section
        aria-label="Engagements SamaPlace"
        className="w-full overflow-hidden border-y border-[#DCE8F6] bg-gradient-to-r from-[#F3F8FF] via-white to-[#F3F8FF] py-3.5"
        onMouseEnter={() => {
          marqueePausedRef.current = true;
        }}
        onMouseLeave={() => {
          marqueePausedRef.current = false;
        }}
      >
        <div className="vitrine-marquee-viewport">
          <div ref={marqueeTrackRef} className="flex w-max items-center will-change-transform">
            {[0, 1].map((copyIndex) => (
              <div
                key={copyIndex}
                aria-hidden={copyIndex === 1}
                className="flex shrink-0 items-center gap-6 pr-6"
              >
                {[...trustItems, ...trustItems].map(({ icon: Icon, title, text, accent, iconAnim }, idx) => (
                  <div key={`${copyIndex}-${idx}-${title}`} className="flex shrink-0 items-center gap-6">
                    <div className="group flex items-center gap-3 rounded-full border border-[#DCE8F6] bg-white px-4 py-2 shadow-[0_4px_14px_rgba(11,61,145,0.05)] transition duration-200 hover:-translate-y-0.5 hover:border-[#99C4F4] hover:shadow-[0_10px_24px_rgba(11,61,145,0.1)]">
                      <span className={`grid size-9 shrink-0 place-items-center rounded-full ${accent} transition-transform duration-200 group-hover:scale-105`}>
                        <Icon size={18} strokeWidth={2.1} aria-hidden="true" className={iconAnim} />
                      </span>
                      <div className="flex items-baseline gap-2 whitespace-nowrap">
                        <span className="text-[13.5px] font-extrabold text-[#1A2433]">{title}</span>
                        <span className="text-[12.5px] font-medium text-[#5E6E80]">— {text}</span>
                      </div>
                    </div>
                    <svg
                      aria-hidden="true"
                      width="10"
                      height="10"
                      viewBox="0 0 12 12"
                      fill="none"
                      className="shrink-0 text-[#B4D2F7]"
                    >
                      <path
                        d="M6 0.5L7.45 4.55L11.5 6L7.45 7.45L6 11.5L4.55 7.45L0.5 6L4.55 4.55L6 0.5Z"
                        fill="currentColor"
                      />
                    </svg>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== HOW IT WORKS (CONNECTED SVG JOURNEY) ==================== */}
      <section id="comment-ca-marche" className="vitrine-grid-soft relative scroll-mt-24 overflow-hidden py-16 lg:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_18%,rgba(208,232,255,0.48),transparent_60%)]"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#CBE0FA] bg-white/90 px-4 py-1.5 text-[12px] font-bold tracking-[0.02em] text-[#0B3D91] shadow-[0_4px_12px_rgba(11,61,145,0.06)]">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-[#22B39C]" />
              {t('homeHowEyebrow')}
            </span>

            <h2 className="vitrine-hero-title mt-5 text-[34px] font-extrabold leading-[1.15] tracking-[-0.02em] text-[#152238] sm:text-[42px] lg:text-[46px]">
              {t('homeHowTitlePrefix')}{' '}
              <span className="relative mx-1 inline-block bg-gradient-to-r from-[#0B3D91] via-[#1D7BE5] to-[#1F8ED9] bg-clip-text pb-2 text-transparent">
                {t('homeHowTitleHighlight')}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 180 14"
                  fill="none"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute -bottom-0.5 left-0 h-[10px] w-full"
                >
                  <path
                    d="M3 10.5C44 3.5 112 2.5 177 8.5"
                    stroke="#4FD3BE"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>{' '}
              {t('homeHowTitleSuffix')}
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-[16px] leading-[1.72] text-[#4A5B70] sm:text-[17px]">
              {t('homeHowSubtitle')}{' '}
              <span className="font-bold text-[#0B3D91]">{t('homeHowSubtitleHighlight')}</span>
            </p>
          </div>

          <div className="relative mt-14">
            {/* Desktop SVG dashed connector between steps 01 -> 02 -> 03 */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1000 60"
              fill="none"
              preserveAspectRatio="none"
              className="pointer-events-none absolute left-[16%] right-[16%] top-20 hidden h-12 w-[68%] md:block"
            >
              <path
                d="M 10 30 Q 250 6 500 30 T 990 30"
                stroke="#1E7BE2"
                strokeWidth="2"
                strokeDasharray="6 7"
                strokeLinecap="round"
                opacity="0.45"
                className="vitrine-dash-flow"
              />
              <circle cx="250" cy="18" r="4.5" fill="#4FD3BE" stroke="#FFFFFF" strokeWidth="2" />
              <circle cx="750" cy="42" r="4.5" fill="#4FD3BE" stroke="#FFFFFF" strokeWidth="2" />
            </svg>

            <div className="relative grid gap-7 md:grid-cols-3">
              {[
                {
                  stepNumber: '01',
                  tag: t('homeStep1Tag'),
                  title: t('homeStepSearch'),
                  text: t('homeStepSearchText'),
                  ctaLabel: t('homeStepSearchCta'),
                  ctaTo: '/annonces',
                  illustration: <SearchSpaceIllustration />,
                },
                {
                  stepNumber: '02',
                  tag: t('homeStep2Tag'),
                  title: t('homeStepCompare'),
                  text: t('homeStepCompareText'),
                  ctaLabel: t('homeStepCompareCta'),
                  ctaTo: '/annonces',
                  illustration: <CompareSpacesIllustration />,
                },
                {
                  stepNumber: '03',
                  tag: t('homeStep3Tag'),
                  title: t('homeStepContact'),
                  text: t('homeStepContactText'),
                  ctaLabel: t('homeStepContactCta'),
                  ctaTo: '/register',
                  illustration: <DirectContactIllustration />,
                },
              ].map((step, index) => {
                const isActive = activeHowStep === index;
                return (
                  <article
                    key={step.stepNumber}
                    onMouseEnter={() => setActiveHowStep(index)}
                    onClick={() => setActiveHowStep(index)}
                    className={`group relative flex cursor-pointer flex-col rounded-[28px] border bg-gradient-to-b from-white to-[#F9FCFF] p-5 pt-7 transition duration-300 ${
                      isActive
                        ? 'vitrine-hiw-active -translate-y-1.5 border-[#93C0F5] ring-1 ring-[#1D7BE5]/15 shadow-[0_20px_46px_rgba(11,61,145,0.13)]'
                        : 'border-[#E4EEF9] shadow-[0_8px_24px_rgba(11,61,145,0.06)] hover:-translate-y-1 hover:border-[#B6D5F8] hover:shadow-[0_14px_34px_rgba(11,61,145,0.1)]'
                    }`}
                  >
                    {/* Floating Step Number Badge */}
                    <span
                      className={`absolute -top-4 left-6 inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-xs font-extrabold tracking-wide shadow-[0_6px_14px_rgba(11,61,145,0.16)] transition-colors duration-200 ${
                        isActive
                          ? 'bg-[#0B3D91] text-white'
                          : 'border border-[#CBE0FA] bg-white text-[#0B3D91] group-hover:bg-[#0B3D91] group-hover:text-white'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`size-1.5 rounded-full ${isActive ? 'bg-[#7FE7D6]' : 'bg-[#1D7BE5]'}`}
                      />
                      {step.stepNumber}
                    </span>

                    <div className="overflow-hidden rounded-[18px] border border-[#E7F0FA] bg-[#F6FAFF]">
                      {step.illustration}
                    </div>

                    <div className="mt-5 flex items-center gap-2">
                      <span className="inline-flex rounded-full bg-[#EBF4FE] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.06em] text-[#1D7BE5]">
                        {step.tag}
                      </span>
                    </div>

                    <h3 className="mt-2.5 text-[21px] font-extrabold leading-[1.25] tracking-[-0.015em] text-[#152238]">
                      {step.title}
                    </h3>
                    <p className="mt-2 flex-1 text-[15px] leading-[1.68] text-[#4A5B70]">{step.text}</p>

                    <div className="mt-5 border-t border-[#EDF3FA] pt-4">
                      <Link
                        to={step.ctaTo}
                        onClick={(event) => event.stopPropagation()}
                        className={`inline-flex h-9 items-center gap-2 rounded-full px-4 text-[13px] font-bold no-underline transition ${
                          isActive
                            ? 'bg-[#0B3D91] text-white shadow-[0_6px_14px_rgba(11,61,145,0.18)]'
                            : 'bg-[#EFF6FE] text-[#0B3D91] group-hover:bg-[#0B3D91] group-hover:text-white'
                        }`}
                      >
                        {step.ctaLabel}
                        <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ==================== FEATURED LISTINGS (3 ON HOME) ==================== */}
      <section className="border-y border-[#E7EFF9] bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#CBE0FA] bg-[#F4F9FF] px-3.5 py-1 text-[12px] font-bold text-[#0B3D91]">
      {/* ==================== OWNER PROMO SECTION (DIRECT ON BACKGROUND + TRANSPARENT PHONE) ==================== */}
      <section className="vitrine-grid-bg relative overflow-hidden py-12 lg:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,rgba(132,200,247,0.24),transparent_54%)]"
        />

        <div className="relative mx-auto max-w-[1220px] px-5 sm:px-8 lg:px-10">
          <div className="grid items-center gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
            {/* Left Column: aligned with all other sections (max-w-7xl left edge) */}
            <div className="vitrine-fade-up relative z-10 max-w-xl">
              <h2 className="vitrine-hero-title text-[36px] font-extrabold leading-[1.1] tracking-[-0.025em] text-[#152238] sm:text-[46px] lg:text-[50px]">
                <span className="block">
                  {t('homeOwnerBannerLine1')}{' '}
                  <span className="relative inline-block bg-gradient-to-r from-[#0B3D91] via-[#1D7BE5] to-[#1F8ED9] bg-clip-text pb-1 text-transparent">
                    {t('homeOwnerBannerLine2')}
                  </span>
                </span>
                <span className="block">{t('homeOwnerBannerLine3')}</span>
              </h2>

              <p className="mt-4 max-w-md text-[16.5px] font-semibold leading-[1.65] text-[#364558] sm:text-[18px]">
                {t('homeOwnerBannerText')}
              </p>

              {/* 3 circular pastel icon badges */}
              <div className="mt-7 flex flex-wrap items-center gap-6 sm:gap-9">
                {[
                  { icon: Store, label: t('homeOwnerPillar1'), bg: 'bg-[#E5F0FE]', text: 'text-[#0B3D91]', line: 'bg-[#1D7BE5]', anim: 'vitrine-icon-bob' },
                  { icon: ReceiptText, label: t('homeOwnerPillar2'), bg: 'bg-[#DDF8F3]', text: 'text-[#0B6E5F]', line: 'bg-[#22B39C]', anim: 'vitrine-icon-pulse' },
                  { icon: Users, label: t('homeOwnerPillar3'), bg: 'bg-[#E8F3FE]', text: 'text-[#1D7BE5]', line: 'bg-[#3BA7F2]', anim: 'vitrine-icon-wiggle' },
                ].map(({ icon: Icon, label, bg, text, line, anim }) => (
                  <div key={label} className="group flex flex-col items-center text-center">
                    <span className={`grid size-14 place-items-center rounded-full ${bg} ${text} shadow-[0_6px_16px_rgba(11,61,145,0.08)] transition duration-300 group-hover:-translate-y-1 group-hover:scale-105 group-hover:shadow-[0_12px_24px_rgba(11,61,145,0.14)]`}>
                      <Icon size={23} strokeWidth={1.9} aria-hidden="true" className={anim} />
                    </span>
                    <span className="mt-2.5 text-[13px] font-bold text-[#152238]">{label}</span>
                    <span aria-hidden="true" className={`mt-1 h-[2.5px] w-6 rounded-full ${line} transition-all duration-300 group-hover:w-10`} />
                  </div>
                ))}
              </div>

              {/* Primary CTA + Login */}
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/register"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#0B3D91] px-8 text-[15px] font-bold text-white no-underline shadow-[0_12px_26px_rgba(11,61,145,0.24)] transition duration-200 hover:-translate-y-0.5 hover:bg-[#0A3379]"
                >
                  {t('homeOwnerBannerCta')}
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex h-12 items-center justify-center rounded-full border border-[#CBE0FA] bg-white px-6 text-[14.5px] font-bold text-[#0B3D91] no-underline shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#0B3D91] hover:bg-[#EFF6FE]"
                >
                  {t('navLogin')}
                </Link>
              </div>

              {/* Multi-device strip */}
              <div className="mt-6 flex items-center gap-3 text-[12.5px] font-medium text-[#5E6E80]">
                <span className="inline-flex items-center gap-1.5 text-[#0B3D91]">
                  <Smartphone size={15} aria-hidden="true" />
                  <Tablet size={15} aria-hidden="true" />
                  <Laptop size={16} aria-hidden="true" />
                </span>
                <span>{t('homeOwnerDevices')}</span>
              </div>
            </div>

            {/* Phone illustration resting on a modern dark navy-bronze gradient dock with interactive 3D tilt */}
            <div className="vitrine-fade-up vitrine-delay-1 relative flex w-full items-center justify-center lg:justify-end">
              <div
                onMouseMove={(event) => {
                  const rect = event.currentTarget.getBoundingClientRect();
                  const x = (event.clientX - rect.left) / rect.width - 0.5;
                  const y = (event.clientY - rect.top) / rect.height - 0.5;
                  setPhoneInteractive({ rx: -y * 8, ry: x * 12, active: true });
                }}
                onMouseLeave={() => setPhoneInteractive({ rx: 0, ry: 0, active: false })}
                className="group/dock relative flex w-full max-w-[350px] cursor-pointer flex-col items-center justify-center"
              >
                {/* Ambient SVG Breathing Halo, Rotating Dashed Orbit & Rising Light Sparks */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 360 440"
                  fill="none"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                >
                  <circle cx="180" cy="210" r="154" fill="#E8F3FE" className="vitrine-glow-breathe" />
                  <circle
                    cx="180"
                    cy="210"
                    r="164"
                    stroke="#84C8F7"
                    strokeWidth="1.5"
                    strokeDasharray="7 8"
                    opacity="0.7"
                    className="vitrine-orbit-spin"
                  />
                  {/* Rising glowing micro-particles from the dock */}
                  <circle cx="96" cy="368" r="3" fill="#4FD3BE" className="vitrine-spark-rise-1" />
                  <circle cx="256" cy="360" r="2.6" fill="#D99B66" className="vitrine-spark-rise-2" />
                  <circle cx="176" cy="374" r="2.8" fill="#3BA7F2" className="vitrine-spark-rise-3" />
                </svg>

                {/* Interactive 3D Phone seated firmly on the dark navy-bronze dock */}
                <div className="relative z-10 flex flex-col items-center">
                  <div
                    style={{
                      transform: phoneInteractive.active
                        ? `perspective(1000px) rotateX(${phoneInteractive.rx.toFixed(2)}deg) rotateY(${phoneInteractive.ry.toFixed(2)}deg) scale(1.02)`
                        : undefined,
                    }}
                    className="relative z-10 transition-transform duration-300 ease-out"
                  >
                    <img
                      src="/samaplace-mobile-preview.png"
                      alt="Interface mobile SamaPlace pour le suivi des loyers et des espaces"
                      className="vitrine-phone-float relative z-10 h-auto max-h-[365px] w-auto drop-shadow-[0_18px_32px_rgba(8,24,61,0.28)] sm:max-h-[400px] lg:max-h-[390px]"
                    />
                  </div>

                  {/* Subtle shadow-toned support pad under the tilted phone */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 340 72"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="relative z-0 -mt-10 h-auto w-[290px] transition-transform duration-300 group-hover/dock:scale-[1.02] sm:w-[315px]"
                  >
                    <defs>
                      <radialGradient id="sp-dock-shadow-outer" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#0B3D91" stopOpacity="0.16" />
                        <stop offset="55%" stopColor="#3B5372" stopOpacity="0.08" />
                        <stop offset="100%" stopColor="#0B3D91" stopOpacity="0" />
                      </radialGradient>
                      <linearGradient id="sp-dock-pad" x1="0" y1="0" x2="1" y2="0.6">
                        <stop offset="0%" stopColor="#DCE8F8" stopOpacity="0.72" />
                        <stop offset="50%" stopColor="#C2D7F2" stopOpacity="0.78" />
                        <stop offset="100%" stopColor="#A9C3E4" stopOpacity="0.68" />
                      </linearGradient>
                      <radialGradient id="sp-dock-contact" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#0A2352" stopOpacity="0.28" />
                        <stop offset="65%" stopColor="#0A2352" stopOpacity="0.1" />
                        <stop offset="100%" stopColor="#0A2352" stopOpacity="0" />
                      </radialGradient>
                    </defs>

                    {/* Soft outer ambient shadow */}
                    <ellipse cx="170" cy="40" rx="154" ry="24" fill="url(#sp-dock-shadow-outer)" />

                    {/* Subtle soft ripple wave */}
                    <ellipse
                      cx="170"
                      cy="34"
                      rx="132"
                      ry="18"
                      stroke="#8BB5E8"
                      strokeOpacity="0.45"
                      strokeWidth="1"
                      className="vitrine-dock-ripple"
                    />

                    {/* Shadow-toned translucent support surface */}
                    <ellipse
                      cx="170"
                      cy="34"
                      rx="136"
                      ry="18.5"
                      fill="url(#sp-dock-pad)"
                    />

                    {/* Soft contact shadow right along the tilted base of the phone */}
                    <ellipse
                      cx="154"
                      cy="33"
                      rx="84"
                      ry="9"
                      transform="rotate(9 154 33)"
                      fill="url(#sp-dock-contact)"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

                <span aria-hidden="true" className="size-1.5 rounded-full bg-[#22B39C]" />
                {t('homeRecentEyebrow')}
              </span>
              <h2 className="vitrine-hero-title mt-3 text-[30px] font-extrabold leading-[1.15] tracking-[-0.02em] text-[#152238] sm:text-[38px]">
                {t('homeRecentTitlePrefix')}{' '}
                <span className="relative mx-1 inline-block bg-gradient-to-r from-[#0B3D91] via-[#1D7BE5] to-[#1F8ED9] bg-clip-text pb-1.5 text-transparent">
                  {t('homeRecentTitleHighlight')}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 180 14"
                    fill="none"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute -bottom-0.5 left-0 h-[9px] w-full"
                  >
                    <path
                      d="M3 10.5C44 3.5 112 2.5 177 8.5"
                      stroke="#4FD3BE"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h2>
              <p className="mt-3 text-[15.5px] leading-7 text-[#5E6E80]">{t('homeRecentSubtitle')}</p>
            </div>
            <Link
              to="/annonces"
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl border border-[#DCE8F6] bg-white px-5 text-[14px] font-bold text-[#1A2433] no-underline shadow-[0_4px_12px_rgba(11,61,145,0.05)] transition hover:border-[#0B3D91] hover:bg-[#0B3D91] hover:text-white"
            >
              {t('homeSeeAllListings')}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          {showcaseItems.length > 0 ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {showcaseItems.map((listing) => (
                <PublicListingCard key={listing.slug} listing={listing} />
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-[24px] border border-dashed border-[#CBE0FA] bg-[#F6FAFF] p-8 text-center">
              <p className="text-sm font-semibold text-[#4A5B70]">{t('noResults')}</p>
            </div>
          )}
        </div>
      </section>

      {/* ==================== 4-COLUMN VALUES BAND (COMPACT + SPOTLIGHT WAVE) ==================== */}
      <section aria-label={t('homeValuesAria')} className="bg-white py-6 lg:py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            onMouseEnter={() => setValuesPaused(true)}
            onMouseLeave={() => setValuesPaused(false)}
            className="relative overflow-hidden rounded-[24px] border border-[#DCE8FA] bg-gradient-to-r from-[#F4F8FF] via-[#F9FBFF] to-[#F4F8FF] px-4 py-5 shadow-[0_8px_24px_rgba(11,61,145,0.05)] sm:px-6 sm:py-6"
          >
            <div className="relative grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-[#DCE8F6]">
              {[
                { icon: Users, title: t('homeValue1Title'), text: t('homeValue1Text') },
                { icon: ShieldCheck, title: t('homeValue2Title'), text: t('homeValue2Text') },
                { icon: Rocket, title: t('homeValue3Title'), text: t('homeValue3Text') },
                { icon: Handshake, title: t('homeValue4Title'), text: t('homeValue4Text') },
              ].map(({ icon: Icon, title, text }, index) => {
                const isActive = activeValueIndex === index;
                return (
                  <div
                    key={title}
                    onMouseEnter={() => setActiveValueIndex(index)}
                    className="group relative flex cursor-default flex-col items-center px-4 text-center transition-transform duration-300 lg:px-6"
                  >
                    <div className="relative">
                      <span
                        aria-hidden="true"
                        className={`absolute -inset-1.5 rounded-full bg-[#3BA7F2]/25 transition-all duration-500 ${
                          isActive ? 'scale-110 opacity-100' : 'scale-75 opacity-0'
                        }`}
                      />
                      <span
                        className={`relative grid size-11 place-items-center rounded-full transition-all duration-300 ${
                          isActive
                            ? 'scale-110 bg-[#0B3D91] text-white shadow-[0_8px_20px_rgba(11,61,145,0.24)]'
                            : 'bg-[#DCE8FE] text-[#1D63ED] group-hover:scale-105 group-hover:bg-[#0B3D91] group-hover:text-white'
                        }`}
                      >
                        <Icon size={20} strokeWidth={2} aria-hidden="true" />
                      </span>
                    </div>

                    <h3
                      className={`mt-2.5 text-[16.5px] font-extrabold transition-colors duration-300 ${
                        isActive ? 'text-[#0B3D91]' : 'text-[#111D35]'
                      }`}
                    >
                      {title}
                    </h3>

                    <p className="mt-1 max-w-[240px] text-[13px] leading-[1.45] text-[#5E6E80]">{text}</p>

                    <span
                      aria-hidden="true"
                      className={`mt-2.5 h-[3px] rounded-full bg-gradient-to-r from-[#1D7BE5] to-[#4FD3BE] transition-all duration-500 ${
                        isActive ? 'w-12 opacity-100' : 'w-0 opacity-0'
                      }`}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ==================== CONTACT SECTION (FORM + DETAILS) ==================== */}
      <section id="contact" className="vitrine-grid-soft relative scroll-mt-24 overflow-hidden border-t border-[#E7EFF9] py-16 lg:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_22%_35%,rgba(208,232,255,0.45),transparent_55%)]"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="vitrine-hero-title text-[32px] font-extrabold leading-[1.15] tracking-[-0.02em] text-[#152238] sm:text-[42px]">
              {t('homeContactTitlePrefix')}{' '}
              <span className="relative mx-1 inline-block bg-gradient-to-r from-[#0B3D91] via-[#1D7BE5] to-[#1F8ED9] bg-clip-text pb-2 text-transparent">
                {t('homeContactTitleHighlight')}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 180 14"
                  fill="none"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute -bottom-0.5 left-0 h-[9px] w-full"
                >
                  <path
                    d="M3 10.5C44 3.5 112 2.5 177 8.5"
                    stroke="#4FD3BE"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h2>
            <p className="mt-3 text-[15.5px] leading-7 text-[#4A5B70] sm:text-[16.5px]">
              {t('homeContactText')}
            </p>
          </div>

          <div className="mt-12 grid items-stretch gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-10">
            {/* Left Column: Realistic Support Image (centered, stretches to match form height) */}
            <div className="flex h-full flex-col gap-5">
              <div className="mx-auto flex w-full max-w-[480px] flex-1">
                <div className="flex w-full overflow-hidden rounded-[26px] border border-[#DCE8F6] bg-white p-2 shadow-[0_18px_44px_rgba(11,61,145,0.1)]">
                  <img
                    src="/contact-support.jpg"
                    alt="Conseiller support SamaPlace à votre écoute"
                    className="h-full w-full rounded-[20px] object-cover object-center"
                  />
                </div>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div className="flex items-center gap-4 rounded-[22px] border border-[#E1EBF7] bg-white px-5 py-4 shadow-[0_4px_14px_rgba(11,61,145,0.04)] transition hover:border-[#B6D5F8]">
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[#EEF4FF] text-[#1D63ED]">
                    <MapPin size={20} strokeWidth={2} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[15.5px] font-extrabold text-[#111D35]">{t('homeContactLocationLabel')}</p>
                    <p className="mt-0.5 truncate text-[13.5px] font-medium text-[#5E6E80]">{t('homeContactLocationAddress')}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 rounded-[22px] border border-[#E1EBF7] bg-white px-5 py-4 shadow-[0_4px_14px_rgba(11,61,145,0.04)] transition hover:border-[#B6D5F8]">
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[#EEF4FF] text-[#1D63ED]">
                    <Clock3 size={20} strokeWidth={2} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[15.5px] font-extrabold text-[#111D35]">{t('homeContactHoursLabel')}</p>
                    <p className="mt-0.5 truncate text-[13.5px] font-medium text-[#5E6E80]">{t('homeContactHoursValue')}</p>
                  </div>
                </div>

                <a
                  href="tel:+221770000000"
                  className="flex items-center gap-4 rounded-[22px] border border-[#E1EBF7] bg-white px-5 py-4 no-underline shadow-[0_4px_14px_rgba(11,61,145,0.04)] transition hover:border-[#B6D5F8]"
                >
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[#EEF4FF] text-[#1D63ED]">
                    <Phone size={20} strokeWidth={2} aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[15.5px] font-extrabold text-[#111D35]">{t('homeContactPhoneLabel')}</span>
                    <span className="mt-0.5 block truncate text-[13.5px] font-medium text-[#5E6E80]">+221 77 000 00 00</span>
                  </span>
                </a>

                <a
                  href="mailto:contact@samaplace.sn"
                  className="flex items-center gap-4 rounded-[22px] border border-[#E1EBF7] bg-white px-5 py-4 no-underline shadow-[0_4px_14px_rgba(11,61,145,0.04)] transition hover:border-[#B6D5F8]"
                >
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[#EEF4FF] text-[#1D63ED]">
                    <Mail size={20} strokeWidth={2} aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[15.5px] font-extrabold text-[#111D35]">{t('homeContactEmailLabel')}</span>
                    <span className="mt-0.5 block truncate text-[13.5px] font-medium text-[#5E6E80]">contact@samaplace.sn</span>
                  </span>
                </a>
              </div>
            </div>

            {/* Right Column: Elevated Contact Form Card */}
            <div className="flex h-full flex-col justify-center rounded-[28px] border border-[#DCE8F6] bg-white p-6 shadow-[0_18px_48px_rgba(11,61,145,0.09)] sm:p-8">
              {contactSent ? (
                <div className="grid justify-items-center gap-4 py-8 text-center">
                  <span className="grid size-16 place-items-center rounded-2xl bg-[#D5F6EE] text-[#0B6E5F]">
                    <Check size={30} strokeWidth={2.6} aria-hidden="true" />
                  </span>
                  <h3 className="text-[22px] font-extrabold text-[#152238]">{t('homeContactSuccessTitle')}</h3>
                  <p className="max-w-md text-[15px] leading-6 text-[#4A5B70]">
                    {t('homeContactSuccessText', { name: contactName, phone: contactPhone })}
                  </p>
                  <div className="mt-2 flex flex-wrap justify-center gap-3">
                    <a
                      href={`https://wa.me/221770000000?text=${encodeURIComponent(`Bonjour SamaPlace, je suis ${contactName} (${contactPhone}). ${contactMessage}`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-11 items-center gap-2 rounded-full bg-[#0B6E5F] px-6 text-sm font-bold text-white no-underline shadow-[0_8px_18px_rgba(11,110,95,0.22)] transition hover:bg-[#09594D]"
                    >
                      <MessageCircle size={17} aria-hidden="true" />
                      {t('homeContactSuccessWhatsapp')}
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setContactSent(false);
                        setContactMessage('');
                      }}
                      className="inline-flex h-11 items-center rounded-full border border-[#DCE8F6] bg-[#F5F9FF] px-5 text-sm font-bold text-[#0B3D91] transition hover:bg-[#E8F3FE]"
                    >
                      {t('homeContactSuccessReset')}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="grid gap-5">
                  <div>
                    <h3 className="text-[21px] font-extrabold tracking-[-0.015em] text-[#152238]">
                      {t('homeContactFormTitle')}
                    </h3>
                    <p className="mt-1 text-[13.5px] text-[#5E6E80]">{t('homeContactFormSubtitle')}</p>
                  </div>

                  {/* Topic selector pills */}
                  <div className="grid gap-2">
                    <span className="text-[12.5px] font-bold text-[#152238]">{t('homeContactTopicLabel')}</span>
                    <div className="flex flex-wrap gap-2">
                      {(
                        [
                          { id: 'find', label: t('homeContactTopicFind') },
                          { id: 'publish', label: t('homeContactTopicPublish') },
                          { id: 'other', label: t('homeContactTopicOther') },
                        ] as const
                      ).map((topic) => {
                        const selected = contactTopic === topic.id;
                        return (
                          <button
                            key={topic.id}
                            type="button"
                            onClick={() => setContactTopic(topic.id)}
                            aria-pressed={selected}
                            className={`inline-flex h-9 items-center rounded-full px-4 text-[13px] font-bold transition ${
                              selected
                                ? 'bg-[#0B3D91] text-white shadow-[0_6px_14px_rgba(11,61,145,0.18)]'
                                : 'border border-[#DCE8F6] bg-[#F7FAFF] text-[#4A5B70] hover:border-[#9CC3F2] hover:text-[#0B3D91]'
                            }`}
                          >
                            {topic.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="grid gap-1.5">
                      <span className="text-[12.5px] font-bold text-[#152238]">{t('homeContactNameLabel')}</span>
                      <span className="flex h-12 items-center gap-2.5 rounded-2xl border border-[#D8E5F5] bg-[#FAFCFF] px-3.5 transition focus-within:border-[#0B3D91] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#E8F3FE]">
                        <UserRound size={17} className="shrink-0 text-[#1D7BE5]" aria-hidden="true" />
                        <input
                          type="text"
                          required
                          value={contactName}
                          onChange={(event) => setContactName(event.currentTarget.value)}
                          placeholder={t('homeContactNamePlaceholder')}
                          className="w-full min-w-0 bg-transparent text-[14px] font-medium text-[#152238] outline-none placeholder:text-[#8A9BAE]"
                        />
                      </span>
                    </label>

                    <label className="grid gap-1.5">
                      <span className="text-[12.5px] font-bold text-[#152238]">{t('homeContactInputPhoneLabel')}</span>
                      <span className="flex h-12 items-center gap-2.5 rounded-2xl border border-[#D8E5F5] bg-[#FAFCFF] px-3.5 transition focus-within:border-[#0B3D91] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#E8F3FE]">
                        <Phone size={17} className="shrink-0 text-[#0B6E5F]" aria-hidden="true" />
                        <input
                          type="tel"
                          required
                          value={contactPhone}
                          onChange={(event) => setContactPhone(event.currentTarget.value)}
                          placeholder={t('homeContactInputPhonePlaceholder')}
                          className="w-full min-w-0 bg-transparent text-[14px] font-medium text-[#152238] outline-none placeholder:text-[#8A9BAE]"
                        />
                      </span>
                    </label>
                  </div>

                  <label className="grid gap-1.5">
                    <span className="text-[12.5px] font-bold text-[#152238]">{t('homeContactMessageLabel')}</span>
                    <textarea
                      required
                      rows={4}
                      value={contactMessage}
                      onChange={(event) => setContactMessage(event.currentTarget.value)}
                      placeholder={t('homeContactMessagePlaceholder')}
                      className="w-full resize-y rounded-2xl border border-[#D8E5F5] bg-[#FAFCFF] p-3.5 text-[14px] font-medium leading-6 text-[#152238] outline-none transition placeholder:text-[#8A9BAE] focus:border-[#0B3D91] focus:bg-white focus:ring-4 focus:ring-[#E8F3FE]"
                    />
                  </label>

                  <button
                    type="submit"
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#0B3D91] px-7 text-[15px] font-bold text-white shadow-[0_10px_24px_rgba(11,61,145,0.22)] transition hover:bg-[#0A3379]"
                  >
                    <Send size={17} aria-hidden="true" />
                    {t('homeContactSubmit')}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>

      {/* ==================== FAQ SECTION ==================== */}
      <section id="faq" className="relative scroll-mt-24 border-t border-[#E6EFF9] bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-[1220px] px-5 sm:px-8 lg:px-10">
          <div className="grid items-start gap-10 lg:grid-cols-[0.86fr_1.14fr] lg:gap-12">
            {/* Left Intro & Help Card */}
            <div className="lg:sticky lg:top-28">
              <h2 className="vitrine-hero-title text-[32px] font-extrabold leading-[1.15] tracking-[-0.02em] text-[#152238] sm:text-[40px]">
                {t('homeFaqTitlePrefix')}{' '}
                <span className="relative inline-block bg-gradient-to-r from-[#0B3D91] to-[#1D7BE5] bg-clip-text pb-1.5 text-transparent">
                  {t('homeFaqTitleHighlight')}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 180 14"
                    fill="none"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute -bottom-0.5 left-0 h-[9px] w-full"
                  >
                    <path
                      d="M3 10.5C44 3.5 112 2.5 177 8.5"
                      stroke="#4FD3BE"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h2>
              <p className="mt-4 max-w-md text-[15.5px] leading-7 text-[#4A5B70]">
                {t('homeFaqSubtitle')}
              </p>

              <div className="mt-7 rounded-[24px] border border-[#DCE8F6] bg-[#F5F9FF] p-6 shadow-[0_12px_28px_rgba(11,61,145,0.05)]">
                <div className="flex items-start gap-3.5">
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#0B3D91] text-white shadow-[0_8px_18px_rgba(11,61,145,0.2)]">
                    <HelpCircle size={20} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-[16px] font-extrabold text-[#152238]">
                      {t('homeFaqHelpTitle')}
                    </h3>
                    <p className="mt-1 text-[13.5px] leading-6 text-[#4A5B70]">
                      {t('homeFaqHelpText')}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <a
                        href="#contact"
                        className="inline-flex h-10 items-center gap-2 rounded-full bg-[#0B3D91] px-5 text-[13px] font-bold text-white no-underline shadow-[0_8px_18px_rgba(11,61,145,0.18)] transition hover:bg-[#0A3379]"
                      >
                        {t('homeFaqHelpCta')}
                        <ArrowRight size={14} aria-hidden="true" />
                      </a>
                      <a
                        href="https://wa.me/221770000000"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-10 items-center gap-2 rounded-full border border-[#B9E2DA] bg-[#E8F8F4] px-4 text-[13px] font-bold text-[#0B6E5F] no-underline transition hover:bg-[#D8F3EC]"
                      >
                        <MessageCircle size={14} aria-hidden="true" />
                        WhatsApp
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Accordion List */}
            <div className="grid gap-3.5">
              {[
                { q: t('homeFaqQ1'), a: t('homeFaqA1') },
                { q: t('homeFaqQ2'), a: t('homeFaqA2') },
                { q: t('homeFaqQ3'), a: t('homeFaqA3') },
                { q: t('homeFaqQ4'), a: t('homeFaqA4') },
                { q: t('homeFaqQ5'), a: t('homeFaqA5') },
                { q: t('homeFaqQ6'), a: t('homeFaqA6') },
              ].map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                const panelId = `vitrine-faq-panel-${idx}`;
                return (
                  <div
                    key={item.q}
                    className={`rounded-[20px] border transition-all duration-200 ${
                      isOpen
                        ? 'border-[#1D7BE5]/50 bg-[#F7FAFF] shadow-[0_14px_30px_rgba(11,61,145,0.08)]'
                        : 'border-[#E1ECF8] bg-white hover:border-[#BBD6F7]'
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                    >
                      <span className="text-[15.5px] font-bold leading-snug text-[#152238]">
                        {item.q}
                      </span>
                      <span
                        className={`grid size-8 shrink-0 place-items-center rounded-full transition-all duration-200 ${
                          isOpen
                            ? 'rotate-180 bg-[#0B3D91] text-white'
                            : 'bg-[#E8F3FE] text-[#1D7BE5]'
                        }`}
                      >
                        <ChevronDown size={16} aria-hidden="true" />
                      </span>
                    </button>
                    {isOpen && (
                      <div
                        id={panelId}
                        className="border-t border-[#E3EEFA] px-5 pb-5 pt-3.5 text-[14.5px] leading-7 text-[#4A5B70] sm:px-6"
                      >
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
  );
}
