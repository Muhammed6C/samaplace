import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogIn,
  ShieldCheck,
  Smartphone,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import type { SupportedLocale } from '@core/contracts/domain-types';
import { getActiveLocale, switchAppLocale } from '@core/i18n';
import { useAuthStore } from '@modules/auth/application/useAuthStore';
import { Badge, LanguageSwitch, Message, formatMontant } from '@shared/design-system';
import { AUTH_PORTAL_COPY } from './sms-auth-portal.i18n';
import {
  FALLBACK_SAAS_PLANS,
  createSmsOtpChallenge,
  getInitialQueryInviteParams,
  isValidPhone221,
  loadActiveSaasOffers,
  loadPortalAccounts,
  loadPortalDevices,
  normalizePhone221,
  registerOccupantWithSpaceCode,
  registerOwnerWithSaasPlan,
  savePortalAccounts,
  savePortalDevices,
  setActivePortalAccountId,
  verifyPasswordLogin,
  verifySmsOtpCode,
  type OtpChallengeState,
  type PortalAccount,
  type PortalDeviceSession,
  type PortalSaasOffer,
  type PortalSpaceMembership,
} from './sms-auth-portal.service';

type PortalView = 'login' | 'signup' | 'credentials' | 'spaces' | 'security';
type SignupTab = 'occupant' | 'owner';

export interface SamaPlaceAuthPortalPageProps {
  onClose?: () => void;
  onAuthenticated?: (account: PortalAccount, membership: PortalSpaceMembership) => void;
}

/**
 * Porte d'entrée SamaPlace :
 * - Connexion : uniquement Identifiant (ou numéro +221) + Mot de passe (+ Accès rapide démo)
 * - Inscription Occupant : Nom + Numéro +221 + Code d'invitation + vérification SMS -> envoi ID & mot de passe par défaut
 * - Inscription Propriétaire : Choix d'une offre SaaS active + Nom / Numéro / Espace + création du mot de passe
 * - Redirection selon rôle (Admin SaaS, Propriétaire, Occupant avec choix d'espace si multi-espaces)
 * - Gestion sécurisée du numéro +221 et des appareils connectés
 */
export function SamaPlaceAuthPortalPage({
  onClose,
  onAuthenticated,
}: SamaPlaceAuthPortalPageProps) {
  const loginDemo = useAuthStore((s) => s.loginDemo);
  const initialQuery = useMemo(() => getInitialQueryInviteParams(), []);

  const [locale, setLocale] = useState<SupportedLocale>(
    () => initialQuery.localeHint ?? getActiveLocale()
  );
  const copy = AUTH_PORTAL_COPY[locale];

  const [accounts, setAccounts] = useState<PortalAccount[]>(() => loadPortalAccounts());
  const [devices, setDevices] = useState<PortalDeviceSession[]>(() => loadPortalDevices());
  const [saasOffers, setSaasOffers] = useState<PortalSaasOffer[]>(FALLBACK_SAAS_PLANS);

  const [view, setView] = useState<PortalView>(() =>
    initialQuery.occupantCode ? 'signup' : 'login'
  );
  const [signupTab, setSignupTab] = useState<SignupTab>('occupant');

  // Connexion : ID & Mot de passe uniquement
  const [selectedProfileId, setSelectedProfileId] = useState('');
  const [loginIdInput, setLoginIdInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [pendingAccount, setPendingAccount] = useState<PortalAccount | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Inscription Occupant (avec vérification SMS) & Propriétaire (offres SaaS + mot de passe)
  const [signupName, setSignupName] = useState('');
  const [signupPhone, setSignupPhone] = useState('+221 ');
  const [occupantCode, setOccupantCode] = useState(initialQuery.occupantCode);
  const [occupantSmsChallenge, setOccupantSmsChallenge] = useState<OtpChallengeState | null>(null);
  const [occupantSmsOtp, setOccupantSmsOtp] = useState('');

  const [selectedPlanId, setSelectedPlanId] = useState<string>(FALLBACK_SAAS_PLANS[0]?.id ?? '');
  const [ownerStep, setOwnerStep] = useState<1 | 2>(1);
  const [ownerPassword, setOwnerPassword] = useState('');
  const [showOwnerPassword, setShowOwnerPassword] = useState(false);

  // Bonus : changement de numéro sécurisé + appareils
  const [currentPhoneForChange, setCurrentPhoneForChange] = useState('+221 77 000 00 02');
  const [newPhoneInput, setNewPhoneInput] = useState('+221 ');
  const [newPhoneChallenge, setNewPhoneChallenge] = useState<OtpChallengeState | null>(null);
  const [newPhoneOtp, setNewPhoneOtp] = useState('');

  useEffect(() => {
    let active = true;
    void loadActiveSaasOffers().then((offers) => {
      if (!active || offers.length === 0) return;
      setSaasOffers(offers);
      setSelectedPlanId((current) =>
        offers.some((o) => o.id === current) ? current : (offers[0]?.id ?? '')
      );
    });
    return () => {
      active = false;
    };
  }, []);

  function handleSwitchLocale(next: SupportedLocale) {
    setLocale(next);
    switchAppLocale(next);
  }

  function handleQuickProfileChange(accountId: string) {
    setSelectedProfileId(accountId);
    setError(null);
    setNotice(null);
    const chosen = accounts.find((acc) => acc.id === accountId);
    if (!chosen) return;
    setLoginIdInput(chosen.loginId);
    setPasswordInput(chosen.password);
  }

  function completeLoginRedirect(account: PortalAccount, membership: PortalSpaceMembership) {
    setActivePortalAccountId(account.id);
    if (membership.route === '/proprietaire') {
      sessionStorage.setItem('samaplace:next_route', '/proprietaire');
    } else {
      sessionStorage.removeItem('samaplace:next_route');
    }
    if (onAuthenticated) {
      onAuthenticated(account, membership);
      return;
    }
    void loginDemo(account.demoLoginPhone);
  }

  function enterAfterCredentials(account: PortalAccount) {
    if (account.spaces.length > 1) {
      setPendingAccount(account);
      setView('spaces');
      return;
    }
    const first = account.spaces[0];
    if (first) {
      completeLoginRedirect(account, first);
    }
  }

  function handlePasswordLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    const matched = verifyPasswordLogin(accounts, loginIdInput, passwordInput);
    if (!matched) {
      setError(copy.invalidCredentialsError);
      return;
    }
    if (rememberMe && typeof window !== 'undefined') {
      try {
        window.localStorage.setItem('samaplace:remembered_id', matched.loginId);
      } catch {
        // ignore
      }
    }
    enterAfterCredentials(matched);
  }

  function handleSignupSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    if (signupTab === 'occupant') {
      if (!signupName.trim() || !isValidPhone221(signupPhone)) {
        setError(copy.invalidPhoneError);
        return;
      }
      const cleanCode = occupantCode.trim().toUpperCase();
      if (!/^SP-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(cleanCode) && cleanCode.length < 6) {
        setError(copy.invalidCodeError);
        return;
      }

      // Étape 1 : envoi code SMS de première connexion
      if (!occupantSmsChallenge) {
        const challenge = createSmsOtpChallenge(signupPhone);
        setSignupPhone(challenge.phone);
        setOccupantSmsChallenge(challenge);
        setOccupantSmsOtp('');
        return;
      }

      // Étape 2 : vérification du code SMS puis création du compte + envoi ID/mot de passe par défaut
      const check = verifySmsOtpCode(occupantSmsChallenge, occupantSmsOtp);
      setOccupantSmsChallenge(check.nextChallenge);
      if (!check.ok) {
        if (check.reason === 'LOCKED') setError(copy.lockedError);
        else if (check.reason === 'EXPIRED') setError(copy.expiredOtpError);
        else {
          setError(
            copy.invalidOtpError.replace('{{attempts}}', String(check.nextChallenge.attemptsLeft))
          );
        }
        return;
      }

      try {
        const res = registerOccupantWithSpaceCode(accounts, {
          fullName: signupName,
          phone: signupPhone,
          inviteCode: cleanCode,
        });
        setAccounts(res.accounts);
        setOccupantSmsChallenge(null);
        setOccupantSmsOtp('');
        setPendingAccount(res.account);
        setView('credentials');
      } catch (reason) {
        const code = reason instanceof Error ? reason.message : '';
        setError(code === 'INVALID_SPACE_CODE' ? copy.invalidCodeError : copy.invalidPhoneError);
      }
      return;
    }

    // Inscription Propriétaire : choix d'offre SaaS + mot de passe choisi
    const chosenOffer = saasOffers.find((o) => o.id === selectedPlanId);
    if (!chosenOffer) {
      setError(copy.ownerPlanRequired);
      return;
    }
    try {
      const res = registerOwnerWithSaasPlan(accounts, {
        planId: chosenOffer.id,
        planName: chosenOffer.name,
        fullName: signupName,
        phone: signupPhone,
        password: ownerPassword,
      });
      setAccounts(res.accounts);
      setPendingAccount(res.account);
      setView('credentials');
    } catch (reason) {
      const code = reason instanceof Error ? reason.message : '';
      if (code === 'PLAN_REQUIRED') setError(copy.ownerPlanRequired);
      else if (code === 'PASSWORD_TOO_SHORT') setError(copy.ownerPasswordTooShort);
      else if (code === 'PHONE_EXISTS') setError(copy.phoneExistsError);
      else setError(copy.invalidPhoneError);
    }
  }

  function handleRequestNewPhoneOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    if (!isValidPhone221(newPhoneInput)) {
      setError(copy.invalidPhoneError);
      return;
    }
    const next = createSmsOtpChallenge(newPhoneInput);
    setNewPhoneInput(next.phone);
    setNewPhoneChallenge(next);
    setNewPhoneOtp('');
  }

  function handleConfirmNewPhone(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newPhoneChallenge) return;
    setError(null);
    const res = verifySmsOtpCode(newPhoneChallenge, newPhoneOtp);
    setNewPhoneChallenge(res.nextChallenge);
    if (!res.ok) {
      setError(
        res.reason === 'LOCKED'
          ? copy.lockedError
          : copy.invalidOtpError.replace('{{attempts}}', String(res.nextChallenge.attemptsLeft))
      );
      return;
    }
    const updated = accounts.map((acc) =>
      normalizePhone221(acc.phone) === normalizePhone221(currentPhoneForChange)
        ? { ...acc, phone: newPhoneChallenge.phone }
        : acc
    );
    setAccounts(updated);
    savePortalAccounts(updated);
    setCurrentPhoneForChange(newPhoneChallenge.phone);
    setNewPhoneChallenge(null);
    setNewPhoneOtp('');
    setNewPhoneInput('+221 ');
    setNotice(copy.phoneChangedSuccess);
  }

  function handleDisconnectDevice(deviceId: string) {
    const next = devices.map((d) => (d.id === deviceId ? { ...d, revoked: true } : d));
    setDevices(next);
    savePortalDevices(next);
    setNotice(copy.deviceDisconnectedNotice);
  }

  function roleLabel(role: PortalAccount['role']) {
    if (role === 'SAMAPLACE_ADMIN') return copy.roleAdmin;
    if (role === 'INSTITUTION_ADMIN') return copy.roleOwner;
    return copy.roleOccupant;
  }

  return (
    <div className="flex min-h-dvh flex-col bg-fond">
      {/* En-tête épuré : logo SamaPlace à gauche, langue FR/WO sur la même ligne à droite */}
      <header className="w-full border-b border-bordure bg-carte/95 px-4 py-3 backdrop-blur sm:px-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <Link
            to="/"
            aria-label={copy.backToLandingLink}
            className="flex items-center gap-2.5 rounded-lg text-primaire no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primaire focus-visible:ring-offset-2"
          >
            <img
              src="/apple-touch-icon.png"
              alt="SamaPlace"
              width="32"
              height="32"
              className="shrink-0 rounded-xl"
            />
            <span className="text-base font-extrabold tracking-tight">SamaPlace</span>
          </Link>
          <LanguageSwitch
            value={locale}
            onChange={handleSwitchLocale}
            groupLabel="Langue"
            frLabel="FR"
            woLabel="WO"
          />
        </div>
      </header>

      <div className="flex flex-1 items-center justify-center px-4 py-8">
        <div className="relative w-full max-w-[460px] rounded-carte border border-bordure bg-carte p-6 shadow-carte sm:p-8">
          {/* Navigation interne et accès à la page d’accueil */}
          <div className="mb-3 flex items-center justify-between gap-2">
            {view === 'login' || view === 'signup' ? (
              <Link
                to="/"
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-bordure bg-carte px-3 text-aide font-semibold text-primaire no-underline transition hover:bg-glace-50"
              >
                <ArrowLeft size={17} aria-hidden="true" />
                <span>{copy.backToLandingLink}</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setView('login');
                  setOccupantSmsChallenge(null);
                  setError(null);
                  setNotice(null);
                }}
                aria-label={copy.backToLoginLink}
                className="inline-flex size-9 items-center justify-center rounded-xl border border-bordure bg-carte text-primaire transition hover:bg-glace-50"
              >
                <ArrowLeft size={17} aria-hidden="true" />
              </button>
            )}

            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Fermer"
                className="inline-flex size-9 items-center justify-center rounded-xl text-encre-douce transition hover:bg-glace-50 hover:text-encre"
              >
                <X size={18} aria-hidden="true" />
              </button>
            )}
          </div>

        {/* En-tête centré */}
        <div className="mb-6 text-center">
          {view === 'security' ? (
            <div className="mx-auto mb-3.5 inline-flex size-14 items-center justify-center rounded-2xl bg-accent-doux text-primaire">
              <ShieldCheck size={26} aria-hidden="true" />
            </div>
          ) : view === 'spaces' ? (
            <div className="mx-auto mb-3.5 inline-flex size-14 items-center justify-center rounded-2xl bg-accent-doux text-primaire">
              <Building2 size={26} aria-hidden="true" />
            </div>
          ) : (
            <Link to="/" aria-label={copy.backToLandingLink} className="mx-auto mb-3.5 block w-fit rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primaire focus-visible:ring-offset-2">
              <img
                src="/apple-touch-icon.png"
                alt="SamaPlace"
                width="56"
                height="56"
                className="size-14 rounded-2xl object-contain"
              />
            </Link>
          )}
          <h1 className="text-titre-2 font-extrabold text-primaire">
            {view === 'login'
              ? copy.welcomeTitle
              : view === 'signup'
                ? copy.signupTitle
                : view === 'credentials'
                  ? copy.credentialsSentTitle
                  : view === 'spaces'
                    ? copy.chooseSpaceTitle
                    : copy.securityTitle}
          </h1>
          <p className="mt-1.5 text-aide text-encre-douce">
            {view === 'login'
              ? copy.welcomeSubtitle
              : view === 'signup'
                ? copy.signupSubtitle
                : view === 'credentials'
                  ? copy.credentialsSentSubtitle
                  : view === 'spaces'
                    ? copy.chooseSpaceSubtitle
                    : copy.securitySubtitle}
          </p>
        </div>

        {error && (
          <div className="mb-4">
            <Message ton="erreur" titre={error} />
          </div>
        )}
        {notice && (
          <div className="mb-4">
            <Message ton="succes" titre={notice} />
          </div>
        )}

        {/* ==================== VUE 1 : CONNEXION (UNIQUEMENT ID & MOT DE PASSE) ==================== */}
        {view === 'login' && (
          <div className="space-y-5">
            {/* ACCÈS RAPIDE (sans Admin SaaS) */}
            <div>
              <div className="mb-1.5 flex items-center justify-between text-[11px] font-bold tracking-wide">
                <span className="text-primaire">{copy.quickAccessLabel}</span>
                <span className="font-medium text-encre-douce">{copy.demoAccountTag}</span>
              </div>
              <div className="relative flex items-center rounded-xl border border-bordure bg-glace-50/70 px-3 py-2.5 transition focus-within:border-primaire focus-within:ring-2 focus-within:ring-primaire/15">
                <span className="mr-2.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent-doux text-primaire">
                  <Users size={16} aria-hidden="true" />
                </span>
                <select
                  aria-label={copy.quickAccessLabel}
                  value={selectedProfileId}
                  onChange={(event) => handleQuickProfileChange(event.target.value)}
                  className="w-full appearance-none bg-transparent pr-7 text-corps font-semibold text-encre focus:outline-none"
                >
                  <option value="">{copy.chooseProfilePlaceholder}</option>
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.fullName} — {roleLabel(acc.role)}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={17}
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 text-encre-douce"
                />
              </div>
            </div>

            <form onSubmit={handlePasswordLogin} className="space-y-4">
              <div>
                <label
                  htmlFor="portal-login-id"
                  className="mb-1.5 block text-[11px] font-bold tracking-wide text-primaire"
                >
                  {copy.loginIdLabel}
                </label>
                <div className="flex items-center rounded-xl border border-bordure bg-glace-50/70 px-3.5 py-3 transition focus-within:border-primaire focus-within:bg-carte focus-within:ring-2 focus-within:ring-primaire/15">
                  <UserCheck size={17} className="mr-2.5 shrink-0 text-encre-douce" aria-hidden="true" />
                  <input
                    id="portal-login-id"
                    type="text"
                    required
                    value={loginIdInput}
                    onChange={(event) => setLoginIdInput(event.target.value)}
                    placeholder={copy.loginIdPlaceholder}
                    className="w-full bg-transparent text-corps font-medium text-encre placeholder:text-encre-douce/60 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="portal-password-input"
                  className="mb-1.5 block text-[11px] font-bold tracking-wide text-primaire"
                >
                  {copy.passwordLabel}
                </label>
                <div className="flex items-center rounded-xl border border-bordure bg-glace-50/70 px-3.5 py-3 transition focus-within:border-primaire focus-within:bg-carte focus-within:ring-2 focus-within:ring-primaire/15">
                  <Lock size={17} className="mr-2.5 shrink-0 text-encre-douce" aria-hidden="true" />
                  <input
                    id="portal-password-input"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={passwordInput}
                    onChange={(event) => setPasswordInput(event.target.value)}
                    placeholder={copy.passwordPlaceholder}
                    className="w-full bg-transparent text-corps font-medium text-encre placeholder:text-encre-douce/60 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Masquer' : 'Afficher'}
                    className="ml-2 text-encre-douce hover:text-primaire"
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 text-aide">
                <label className="inline-flex cursor-pointer items-center gap-2 text-encre-douce">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                    className="size-4 rounded border-bordure accent-primaire"
                  />
                  <span>{copy.rememberMe}</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setView('security');
                    setError(null);
                    setNotice(null);
                  }}
                  className="font-semibold text-primaire hover:underline"
                >
                  {copy.securityManageLink}
                </button>
              </div>

              <button
                type="submit"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primaire px-5 text-corps-fort font-bold text-white shadow-sm transition hover:bg-primaire/90"
              >
                <span>{copy.loginBtn}</span>
                <LogIn size={18} aria-hidden="true" />
              </button>
            </form>

            <p className="pt-2 text-center text-aide text-encre-douce">
              {copy.noAccountYet}{' '}
              <button
                type="button"
                onClick={() => {
                  setView('signup');
                  setOccupantSmsChallenge(null);
                  setError(null);
                  setNotice(null);
                }}
                className="font-bold text-primaire hover:underline"
              >
                {copy.createAccountLink}
              </button>
            </p>
          </div>
        )}

        {/* ==================== VUE 2 : INSCRIPTION (OCCUPANT SMS / PROPRIÉTAIRE OFFRES SAAS) ==================== */}
        {view === 'signup' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                aria-pressed={signupTab === 'occupant'}
                onClick={() => {
                  setSignupTab('occupant');
                  setOccupantSmsChallenge(null);
                  setError(null);
                }}
                className={`flex flex-col items-start rounded-2xl border p-4 text-left transition ${
                  signupTab === 'occupant'
                    ? 'border-primaire bg-accent-doux/35 ring-1 ring-primaire shadow-sm'
                    : 'border-bordure bg-carte hover:border-primaire/40 hover:bg-glace-50/50'
                }`}
              >
                <span className="mb-3 inline-flex size-10 items-center justify-center rounded-xl bg-accent-doux text-primaire">
                  <KeyRound size={20} aria-hidden="true" />
                </span>
                <span className="text-corps-fort font-extrabold text-encre">{copy.tabOccupant}</span>
                <span className="mt-1 text-xs leading-relaxed text-encre-douce">
                  {copy.tabOccupantDesc}
                </span>
              </button>

              <button
                type="button"
                aria-pressed={signupTab === 'owner'}
                onClick={() => {
                  setSignupTab('owner');
                  setOccupantSmsChallenge(null);
                  setError(null);
                }}
                className={`flex flex-col items-start rounded-2xl border p-4 text-left transition ${
                  signupTab === 'owner'
                    ? 'border-primaire bg-accent-doux/35 ring-1 ring-primaire shadow-sm'
                    : 'border-bordure bg-carte hover:border-primaire/40 hover:bg-glace-50/50'
                }`}
              >
                <span className="mb-3 inline-flex size-10 items-center justify-center rounded-xl bg-glace-100 text-primaire">
                  <Building2 size={20} aria-hidden="true" />
                </span>
                <span className="text-corps-fort font-extrabold text-encre">{copy.tabOwner}</span>
                <span className="mt-1 text-xs leading-relaxed text-encre-douce">
                  {copy.tabOwnerDesc}
                </span>
              </button>
            </div>

            <form onSubmit={handleSignupSubmit} className="space-y-3.5">
              {/* Formulaire Occupant (avec code d'invitation + vérification SMS) */}
              {signupTab === 'occupant' ? (
                !occupantSmsChallenge ? (
                  <>
                    <div>
                      <label className="mb-1 block text-[11px] font-bold tracking-wide text-primaire">
                        {copy.fullNameLabel}
                      </label>
                      <input
                        type="text"
                        required
                        value={signupName}
                        onChange={(event) => setSignupName(event.target.value)}
                        placeholder={copy.fullNamePlaceholder}
                        className="w-full rounded-xl border border-bordure bg-glace-50/70 px-3.5 py-2.5 text-corps text-encre focus:border-primaire focus:bg-carte focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-bold tracking-wide text-primaire">
                        {copy.phoneLabel}
                      </label>
                      <input
                        type="tel"
                        required
                        value={signupPhone}
                        onChange={(event) => setSignupPhone(event.target.value)}
                        placeholder={copy.phonePlaceholder}
                        className="w-full rounded-xl border border-bordure bg-glace-50/70 px-3.5 py-2.5 text-corps text-encre focus:border-primaire focus:bg-carte focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-bold tracking-wide text-primaire">
                        {copy.occupantCodeLabel}
                      </label>
                      <input
                        type="text"
                        required
                        value={occupantCode}
                        onChange={(event) => setOccupantCode(event.target.value.toUpperCase())}
                        placeholder={copy.occupantCodePlaceholder}
                        className="w-full rounded-xl border border-bordure bg-glace-50/70 px-3.5 py-2.5 font-mono text-corps font-bold uppercase text-primaire focus:border-primaire focus:bg-carte focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primaire px-5 text-corps-fort font-bold text-white shadow-sm transition hover:bg-primaire/90"
                    >
                      <span>{copy.sendCodeBtn}</span>
                      <ArrowRight size={18} aria-hidden="true" />
                    </button>
                  </>
                ) : (
                  <>
                    <div className="rounded-xl border border-primaire/20 bg-accent-doux/70 px-3.5 py-2.5 text-center text-xs font-semibold text-primaire">
                      {copy.demoCodeBanner.replace('{{code}}', occupantSmsChallenge.code)}
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-bold tracking-wide text-primaire">
                        {copy.smsCodeLabel}
                      </label>
                      <div className="flex items-center rounded-xl border-2 border-primaire bg-carte px-3.5 py-2.5">
                        <KeyRound size={17} className="mr-2.5 shrink-0 text-primaire" aria-hidden="true" />
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          required
                          value={occupantSmsOtp}
                          onChange={(event) => setOccupantSmsOtp(event.target.value.replace(/\D/g, ''))}
                          placeholder={copy.smsCodePlaceholder}
                          className="w-full bg-transparent font-mono text-corps-fort font-bold tracking-[0.25em] text-encre focus:outline-none"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primaire px-5 text-corps-fort font-bold text-white shadow-sm transition hover:bg-primaire/90"
                    >
                      <UserCheck size={18} aria-hidden="true" />
                      <span>{copy.createOccupantBtn}</span>
                    </button>
                  </>
                )
              ) : (
                /* Formulaire Propriétaire en 2 étapes : 1. Abonnement · 2. Compte & mot de passe */
                <>
                  {/* Indicateur 2 points */}
                  <div className="flex items-center justify-center gap-3 pb-1">
                    <button
                      type="button"
                      onClick={() => {
                        setOwnerStep(1);
                        setError(null);
                      }}
                      className={`inline-flex items-center gap-1.5 text-xs font-bold transition ${
                        ownerStep === 1 ? 'text-primaire' : 'text-encre-douce'
                      }`}
                    >
                      <span
                        className={`inline-flex size-5 items-center justify-center rounded-full text-[11px] font-extrabold ${
                          ownerStep === 1
                            ? 'bg-primaire text-white'
                            : 'bg-accent-doux text-primaire'
                        }`}
                      >
                        1
                      </span>
                      <span>{copy.ownerStep1Label}</span>
                    </button>
                    <span className="h-0.5 w-6 rounded-full bg-bordure" aria-hidden="true" />
                    <button
                      type="button"
                      onClick={() => {
                        if (selectedPlanId) {
                          setOwnerStep(2);
                          setError(null);
                        }
                      }}
                      className={`inline-flex items-center gap-1.5 text-xs font-bold transition ${
                        ownerStep === 2 ? 'text-primaire' : 'text-encre-douce'
                      }`}
                    >
                      <span
                        className={`inline-flex size-5 items-center justify-center rounded-full text-[11px] font-extrabold ${
                          ownerStep === 2
                            ? 'bg-primaire text-white'
                            : 'bg-glace-100 text-encre-douce'
                        }`}
                      >
                        2
                      </span>
                      <span>{copy.ownerStep2Label}</span>
                    </button>
                  </div>

                  {ownerStep === 1 ? (
                    <>
                      <div>
                        <p className="mb-1.5 text-[11px] font-bold tracking-wide text-primaire">
                          {copy.ownerPlanLabel}
                        </p>
                        <div className="space-y-2">
                          {saasOffers.map((offer) => {
                            const selected = selectedPlanId === offer.id;
                            return (
                              <button
                                key={offer.id}
                                type="button"
                                onClick={() => setSelectedPlanId(offer.id)}
                                className={`flex w-full items-start justify-between gap-3 rounded-xl border p-3 text-left transition ${
                                  selected
                                    ? 'border-primaire bg-accent-doux/55 ring-1 ring-primaire'
                                    : 'border-bordure bg-glace-50/50 hover:border-primaire/50'
                                }`}
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-bold text-primaire">{offer.name}</span>
                                    {selected && (
                                      <span className="inline-flex size-4 items-center justify-center rounded-full bg-primaire text-white">
                                        <Check size={11} aria-hidden="true" />
                                      </span>
                                    )}
                                  </div>
                                  <p className="mt-0.5 text-xs text-encre-douce">{offer.description}</p>
                                  <p className="mt-0.5 text-[11px] font-semibold text-primaire/80">
                                    {copy.ownerPlanMaxSpaces.replace('{{count}}', String(offer.maxSpaces))}
                                  </p>
                                </div>
                                <div className="shrink-0 text-right">
                                  <p className="font-extrabold tabular-nums text-primaire">
                                    {formatMontant(offer.priceFcfa)}
                                  </p>
                                  <p className="text-[11px] text-encre-douce">{copy.ownerPlanPerMonth}</p>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (!selectedPlanId) {
                            setError(copy.ownerPlanRequired);
                            return;
                          }
                          setError(null);
                          setOwnerStep(2);
                        }}
                        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primaire px-5 text-corps-fort font-bold text-white shadow-sm transition hover:bg-primaire/90"
                      >
                        <span>{copy.ownerContinueBtn}</span>
                        <ArrowRight size={18} aria-hidden="true" />
                      </button>
                    </>
                  ) : (
                    <>
                      {/* Rappel compact de l'offre sélectionnée */}
                      {(() => {
                        const chosen = saasOffers.find((o) => o.id === selectedPlanId);
                        if (!chosen) return null;
                        return (
                          <div className="flex items-center justify-between gap-2 rounded-xl border border-primaire/20 bg-accent-doux/50 px-3.5 py-2.5 text-xs">
                            <span className="font-bold text-primaire">
                              {chosen.name} · {formatMontant(chosen.priceFcfa)} {copy.ownerPlanPerMonth}
                            </span>
                            <button
                              type="button"
                              onClick={() => setOwnerStep(1)}
                              className="font-bold text-primaire underline"
                            >
                              {copy.ownerChangePlanBtn}
                            </button>
                          </div>
                        );
                      })()}

                      <div>
                        <label className="mb-1 block text-[11px] font-bold tracking-wide text-primaire">
                          {copy.fullNameLabel}
                        </label>
                        <input
                          type="text"
                          required
                          value={signupName}
                          onChange={(event) => setSignupName(event.target.value)}
                          placeholder={copy.fullNamePlaceholder}
                          className="w-full rounded-xl border border-bordure bg-glace-50/70 px-3.5 py-2.5 text-corps text-encre focus:border-primaire focus:bg-carte focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-[11px] font-bold tracking-wide text-primaire">
                          {copy.phoneLabel}
                        </label>
                        <input
                          type="tel"
                          required
                          value={signupPhone}
                          onChange={(event) => setSignupPhone(event.target.value)}
                          placeholder={copy.phonePlaceholder}
                          className="w-full rounded-xl border border-bordure bg-glace-50/70 px-3.5 py-2.5 text-corps text-encre focus:border-primaire focus:bg-carte focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-[11px] font-bold tracking-wide text-primaire">
                          {copy.ownerPasswordLabel}
                        </label>
                        <div className="flex items-center rounded-xl border border-bordure bg-glace-50/70 px-3.5 py-2.5 focus-within:border-primaire focus-within:bg-carte">
                          <Lock size={16} className="mr-2.5 shrink-0 text-encre-douce" aria-hidden="true" />
                          <input
                            type={showOwnerPassword ? 'text' : 'password'}
                            required
                            minLength={6}
                            value={ownerPassword}
                            onChange={(event) => setOwnerPassword(event.target.value)}
                            placeholder={copy.ownerPasswordPlaceholder}
                            className="w-full bg-transparent text-corps text-encre focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => setShowOwnerPassword((v) => !v)}
                            aria-label={showOwnerPassword ? 'Masquer' : 'Afficher'}
                            className="ml-2 text-encre-douce hover:text-primaire"
                          >
                            {showOwnerPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-[auto_1fr] gap-2.5">
                        <button
                          type="button"
                          onClick={() => setOwnerStep(1)}
                          className="inline-flex h-12 items-center justify-center gap-1.5 rounded-xl border border-bordure bg-carte px-4 text-aide font-bold text-primaire transition hover:bg-glace-50"
                        >
                          <ArrowLeft size={16} aria-hidden="true" />
                          <span>{copy.ownerBackBtn}</span>
                        </button>
                        <button
                          type="submit"
                          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primaire px-5 text-corps-fort font-bold text-white shadow-sm transition hover:bg-primaire/90"
                        >
                          <UserCheck size={18} aria-hidden="true" />
                          <span>{copy.createOwnerBtn}</span>
                        </button>
                      </div>
                    </>
                  )}
                </>
              )}
            </form>

            <p className="pt-1 text-center text-aide text-encre-douce">
              {copy.alreadyHaveAccount}{' '}
              <button
                type="button"
                onClick={() => {
                  setView('login');
                  setOccupantSmsChallenge(null);
                  setError(null);
                }}
                className="font-bold text-primaire hover:underline"
              >
                {copy.backToLoginLink}
              </button>
            </p>
          </div>
        )}

        {/* ==================== VUE 2B : IDENTIFIANTS ENVOYÉS APRÈS INSCRIPTION ==================== */}
        {view === 'credentials' && pendingAccount && (
          <div className="space-y-4">
            <div className="space-y-3 rounded-xl border border-primaire/20 bg-glace-50 p-4">
              <div className="flex items-center justify-between gap-2 border-b border-bordure pb-2.5">
                <span className="text-xs font-semibold text-encre-douce">{copy.yourLoginId}</span>
                <span className="font-mono text-corps-fort font-extrabold text-primaire">
                  {pendingAccount.loginId}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-encre-douce">
                  {copy.yourDefaultPassword}
                </span>
                <span className="font-mono text-corps-fort font-extrabold text-primaire">
                  {pendingAccount.password}
                </span>
              </div>
            </div>
            <p className="text-center text-xs text-encre-douce">{copy.credentialsHint}</p>
            <button
              type="button"
              onClick={() => enterAfterCredentials(pendingAccount)}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primaire px-5 text-corps-fort font-bold text-white shadow-sm transition hover:bg-primaire/90"
            >
              <span>{copy.continueToSpaceBtn}</span>
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
        )}

        {/* ==================== VUE 3 : CHOIX D'ESPACE MULTI-ESPACES ==================== */}
        {view === 'spaces' && pendingAccount && (
          <div className="space-y-3">
            {pendingAccount.spaces.map((membership) => (
              <button
                key={membership.tenantId}
                type="button"
                onClick={() => completeLoginRedirect(pendingAccount, membership)}
                className="flex w-full items-center justify-between gap-3 rounded-xl border border-bordure bg-glace-50/60 p-4 text-left transition hover:border-primaire hover:bg-accent-doux/50"
              >
                <div className="min-w-0">
                  <p className="truncate font-bold text-primaire">{membership.spaceName}</p>
                  <p className="text-xs text-encre-douce">
                    {membership.city} · {roleLabel(membership.role)}
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-primaire px-3 py-1.5 text-xs font-bold text-white">
                  <span>{copy.openSpaceBtn}</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </span>
              </button>
            ))}
          </div>
        )}

        {/* ==================== VUE 4 : NUMÉRO & APPAREILS CONNECTÉS ==================== */}
        {view === 'security' && (
          <div className="space-y-5">
            <div className="space-y-3 rounded-xl border border-bordure bg-glace-50/60 p-4">
              <p className="text-aide font-bold text-primaire">{copy.changeNumberTitle}</p>
              {!newPhoneChallenge ? (
                <form onSubmit={handleRequestNewPhoneOtp} className="space-y-3">
                  <input
                    type="tel"
                    required
                    value={newPhoneInput}
                    onChange={(event) => setNewPhoneInput(event.target.value)}
                    placeholder={copy.phonePlaceholder}
                    className="w-full rounded-xl border border-bordure bg-carte px-3.5 py-2.5 text-aide text-encre focus:border-primaire focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="h-10 w-full rounded-xl bg-primaire text-xs font-bold text-white transition hover:bg-primaire/90"
                  >
                    {copy.verifyNewPhoneBtn}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleConfirmNewPhone} className="space-y-2.5">
                  <p className="text-xs font-semibold text-primaire">
                    {copy.demoCodeBanner.replace('{{code}}', newPhoneChallenge.code)}
                  </p>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={newPhoneOtp}
                    onChange={(event) => setNewPhoneOtp(event.target.value.replace(/\D/g, ''))}
                    placeholder={copy.smsCodePlaceholder}
                    className="w-full rounded-xl border border-primaire bg-carte px-3.5 py-2 text-center font-mono text-aide font-bold tracking-widest text-encre focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="h-10 w-full rounded-xl bg-primaire text-xs font-bold text-white transition hover:bg-primaire/90"
                  >
                    {copy.confirmNewPhoneBtn}
                  </button>
                </form>
              )}
            </div>

            <div className="space-y-2.5">
              <p className="text-aide font-bold text-primaire">{copy.devicesTitle}</p>
              <ul className="space-y-2">
                {devices.map((device) => (
                  <li
                    key={device.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-bordure bg-carte p-3"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent-doux text-primaire">
                        <Smartphone size={17} aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-encre">{device.deviceName}</p>
                        <p className="truncate text-[11px] text-encre-douce">
                          {device.platform} · {device.location}
                        </p>
                      </div>
                    </div>
                    {device.current ? (
                      <Badge statut="paye">{copy.deviceCurrentBadge}</Badge>
                    ) : device.revoked ? (
                      <Badge statut="retard">{copy.deviceRevokedBadge}</Badge>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleDisconnectDevice(device.id)}
                        className="shrink-0 rounded-lg bg-alerte-doux px-2.5 py-1.5 text-xs font-bold text-alerte transition hover:bg-corail-100"
                      >
                        {copy.disconnectDeviceBtn}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
        </div>
      </div>
    </div>
  );
}
