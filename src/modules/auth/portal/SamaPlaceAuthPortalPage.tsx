import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  ChevronDown,
  KeyRound,
  LogIn,
  Phone,
  ShieldCheck,
  Smartphone,
  Store,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import type { SupportedLocale } from '@core/contracts/domain-types';
import { getActiveLocale, switchAppLocale } from '@core/i18n';
import { useAuthStore } from '@modules/auth/application/useAuthStore';
import { Badge, LanguageSwitch, Message } from '@shared/design-system';
import { AUTH_PORTAL_COPY } from './sms-auth-portal.i18n';
import {
  createSmsOtpChallenge,
  findAccountByPhone,
  getInitialQueryInviteParams,
  getPhoneLockUntil,
  isValidPhone221,
  loadPortalAccounts,
  loadPortalDevices,
  normalizePhone221,
  registerOccupantWithSpaceCode,
  registerOwnerWithInviteToken,
  savePortalAccounts,
  savePortalDevices,
  verifySmsOtpCode,
  type OtpChallengeState,
  type PortalAccount,
  type PortalDeviceSession,
  type PortalSpaceMembership,
} from './sms-auth-portal.service';

type PortalView = 'login' | 'signup' | 'spaces' | 'security';
type SignupTab = 'occupant' | 'owner';

export interface SamaPlaceAuthPortalPageProps {
  onClose?: () => void;
  onAuthenticated?: (account: PortalAccount, membership: PortalSpaceMembership) => void;
}

/**
 * Porte d'entrée complète SamaPlace (nouveau fichier isolé) :
 * 1. Connexion par numéro +221 et code SMS (avec blocage anti-piratage après 5 essais)
 * 2. Inscription du Propriétaire via lien/jeton d'invitation temporaire SaaS
 * 3. Inscription de l'Occupant avec code d'invitation (pré-rempli depuis l'URL si présent)
 * 4. Redirection selon le rôle (Admin SaaS, Propriétaire, Occupant avec choix d'espace)
 * 5. Bonus : Changement sécurisé de numéro +221 & déconnexion à distance d'un appareil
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

  const [view, setView] = useState<PortalView>(() =>
    initialQuery.occupantCode || initialQuery.ownerToken ? 'signup' : 'login'
  );
  const [signupTab, setSignupTab] = useState<SignupTab>(() =>
    initialQuery.ownerToken ? 'owner' : 'occupant'
  );

  // #1 Connexion +221 + OTP SMS
  const [selectedProfileId, setSelectedProfileId] = useState('');
  const [phoneInput, setPhoneInput] = useState('+221 ');
  const [otpInput, setOtpInput] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [challenge, setChallenge] = useState<OtpChallengeState | null>(null);
  const [pendingAccount, setPendingAccount] = useState<PortalAccount | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // #2 & #3 Inscription
  const [signupName, setSignupName] = useState('');
  const [signupPhone, setSignupPhone] = useState('+221 ');
  const [occupantCode, setOccupantCode] = useState(initialQuery.occupantCode);
  const [ownerToken, setOwnerToken] = useState(initialQuery.ownerToken);
  const [ownerSpaceName, setOwnerSpaceName] = useState('');
  const [ownerCity, setOwnerCity] = useState('Dakar');

  // #5 Bonus : changement de numéro sécurisé + appareils
  const [currentPhoneForChange, setCurrentPhoneForChange] = useState('+221 77 000 00 02');
  const [newPhoneInput, setNewPhoneInput] = useState('+221 ');
  const [newPhoneChallenge, setNewPhoneChallenge] = useState<OtpChallengeState | null>(null);
  const [newPhoneOtp, setNewPhoneOtp] = useState('');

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
    setPhoneInput(chosen.phone);
    const nextChallenge = createSmsOtpChallenge(chosen.phone);
    setChallenge(nextChallenge);
    setOtpInput(nextChallenge.code);
  }

  function completeLoginRedirect(account: PortalAccount, membership: PortalSpaceMembership) {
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

  function proceedAfterVerifiedAccount(account: PortalAccount) {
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

  function handleRequestSmsCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    if (!isValidPhone221(phoneInput)) {
      setError(copy.invalidPhoneError);
      return;
    }
    const normalized = normalizePhone221(phoneInput);
    const lockUntil = getPhoneLockUntil(normalized);
    if (lockUntil) {
      setError(copy.lockedError);
      return;
    }

    const account = findAccountByPhone(accounts, normalized);
    if (!account) {
      setError(copy.accountNotFoundError);
      return;
    }

    const nextChallenge = createSmsOtpChallenge(normalized);
    setPhoneInput(normalized);
    setChallenge(nextChallenge);
    setOtpInput('');
  }

  function handleVerifyOtpAndLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!challenge) return;
    setError(null);
    setNotice(null);

    const result = verifySmsOtpCode(challenge, otpInput);
    setChallenge(result.nextChallenge);

    if (!result.ok) {
      if (result.reason === 'LOCKED') {
        setError(copy.lockedError);
      } else if (result.reason === 'EXPIRED') {
        setError(copy.expiredOtpError);
      } else {
        setError(
          copy.invalidOtpError.replace('{{attempts}}', String(result.nextChallenge.attemptsLeft))
        );
      }
      return;
    }

    const account = findAccountByPhone(accounts, challenge.phone);
    if (!account) {
      setError(copy.accountNotFoundError);
      return;
    }

    if (rememberMe && typeof window !== 'undefined') {
      try {
        window.localStorage.setItem('samaplace:remembered_phone', account.phone);
      } catch {
        // ignore
      }
    }

    proceedAfterVerifiedAccount(account);
  }

  function handleSignupSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    try {
      if (signupTab === 'occupant') {
        const res = registerOccupantWithSpaceCode(accounts, {
          fullName: signupName,
          phone: signupPhone,
          inviteCode: occupantCode,
        });
        setAccounts(res.accounts);
        proceedAfterVerifiedAccount(res.account);
      } else {
        const res = registerOwnerWithInviteToken(accounts, {
          inviteToken: ownerToken,
          fullName: signupName,
          phone: signupPhone,
          spaceName: ownerSpaceName,
          city: ownerCity,
        });
        setAccounts(res.accounts);
        proceedAfterVerifiedAccount(res.account);
      }
    } catch (reason) {
      const code = reason instanceof Error ? reason.message : '';
      if (code === 'INVALID_SPACE_CODE') setError(copy.invalidCodeError);
      else if (code === 'INVALID_OWNER_INVITE') setError(copy.invalidOwnerTokenError);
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
    <div className="flex min-h-dvh items-center justify-center bg-fond px-4 py-8">
      <div className="relative w-full max-w-[440px] rounded-carte border border-bordure bg-carte p-6 shadow-carte sm:p-8">
        {/* Barre supérieure : switch langue + bouton fermer optionnel */}
        <div className="mb-4 flex items-center justify-between gap-2">
          {view !== 'login' ? (
            <button
              type="button"
              onClick={() => {
                setView('login');
                setError(null);
                setNotice(null);
              }}
              aria-label={copy.backToLoginLink}
              className="inline-flex size-9 items-center justify-center rounded-xl border border-bordure bg-carte text-primaire transition hover:bg-glace-50"
            >
              <ArrowLeft size={17} aria-hidden="true" />
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2">
            <LanguageSwitch
              value={locale}
              onChange={handleSwitchLocale}
              groupLabel="Langue"
              frLabel="FR"
              woLabel="WO"
            />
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
        </div>

        {/* En-tête centré (style maquette CrousSpace adapté aux couleurs SamaPlace) */}
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3.5 inline-flex size-14 items-center justify-center rounded-2xl bg-accent-doux text-primaire">
            {view === 'security' ? (
              <ShieldCheck size={26} aria-hidden="true" />
            ) : view === 'spaces' ? (
              <Building2 size={26} aria-hidden="true" />
            ) : (
              <Store size={26} aria-hidden="true" />
            )}
          </div>
          <h1 className="text-titre-2 font-extrabold text-primaire">
            {view === 'login'
              ? copy.welcomeTitle
              : view === 'signup'
                ? copy.signupTitle
                : view === 'spaces'
                  ? copy.chooseSpaceTitle
                  : copy.securityTitle}
          </h1>
          <p className="mt-1.5 text-aide text-encre-douce">
            {view === 'login'
              ? copy.welcomeSubtitle
              : view === 'signup'
                ? copy.signupSubtitle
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

        {/* ==================== VUE 1 : CONNEXION (+221 + CODE SMS) ==================== */}
        {view === 'login' && (
          <div className="space-y-5">
            {/* ACCÈS RAPIDE (Compte de démonstration) */}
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

            {!challenge ? (
              <form onSubmit={handleRequestSmsCode} className="space-y-4">
                <div>
                  <label
                    htmlFor="portal-phone-input"
                    className="mb-1.5 block text-[11px] font-bold tracking-wide text-primaire"
                  >
                    {copy.phoneLabel}
                  </label>
                  <div className="flex items-center rounded-xl border border-bordure bg-glace-50/70 px-3.5 py-3 transition focus-within:border-primaire focus-within:bg-carte focus-within:ring-2 focus-within:ring-primaire/15">
                    <Phone size={17} className="mr-2.5 shrink-0 text-encre-douce" aria-hidden="true" />
                    <input
                      id="portal-phone-input"
                      type="tel"
                      required
                      value={phoneInput}
                      onChange={(event) => setPhoneInput(event.target.value)}
                      placeholder={copy.phonePlaceholder}
                      className="w-full bg-transparent text-corps font-medium text-encre placeholder:text-encre-douce/60 focus:outline-none"
                    />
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
                  <span>{copy.sendCodeBtn}</span>
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtpAndLogin} className="space-y-4">
                <div className="rounded-xl border border-primaire/20 bg-accent-doux/70 px-3.5 py-2.5 text-center text-xs font-semibold text-primaire">
                  {copy.demoCodeBanner.replace('{{code}}', challenge.code)}
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[11px] font-bold tracking-wide">
                    <label htmlFor="portal-otp-input" className="text-primaire">
                      {copy.smsCodeLabel}
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setChallenge(null);
                        setOtpInput('');
                        setError(null);
                      }}
                      className="font-semibold text-encre-douce hover:text-primaire"
                    >
                      {copy.changePhoneBtn}
                    </button>
                  </div>
                  <div className="flex items-center rounded-xl border-2 border-primaire bg-carte px-3.5 py-3 shadow-sm">
                    <KeyRound size={17} className="mr-2.5 shrink-0 text-primaire" aria-hidden="true" />
                    <input
                      id="portal-otp-input"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      value={otpInput}
                      onChange={(event) => setOtpInput(event.target.value.replace(/\D/g, ''))}
                      placeholder={copy.smsCodePlaceholder}
                      className="w-full bg-transparent font-mono text-corps-fort font-bold tracking-[0.25em] text-encre placeholder:tracking-normal placeholder:font-sans placeholder:font-normal placeholder:text-encre-douce/60 focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={Boolean(challenge.lockedUntil && challenge.lockedUntil > Date.now())}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primaire px-5 text-corps-fort font-bold text-white shadow-sm transition hover:bg-primaire/90 disabled:cursor-not-allowed disabled:bg-desactive disabled:text-desactive-texte"
                >
                  <span>{copy.loginBtn}</span>
                  <LogIn size={18} aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const refreshed = createSmsOtpChallenge(challenge.phone);
                    setChallenge(refreshed);
                    setOtpInput('');
                    setError(null);
                  }}
                  className="w-full text-center text-aide font-semibold text-primaire hover:underline"
                >
                  {copy.resendCodeBtn}
                </button>
              </form>
            )}

            <p className="pt-2 text-center text-aide text-encre-douce">
              {copy.noAccountYet}{' '}
              <button
                type="button"
                onClick={() => {
                  setView('signup');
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

        {/* ==================== VUE 2 : INSCRIPTION (#2 PROPRIÉTAIRE & #3 OCCUPANT) ==================== */}
        {view === 'signup' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-glace-50 p-1">
              <button
                type="button"
                onClick={() => {
                  setSignupTab('occupant');
                  setError(null);
                }}
                className={`rounded-lg px-3 py-2 text-xs font-bold transition ${
                  signupTab === 'occupant'
                    ? 'bg-primaire text-white shadow-sm'
                    : 'text-encre-douce hover:text-primaire'
                }`}
              >
                {copy.tabOccupant}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSignupTab('owner');
                  setError(null);
                }}
                className={`rounded-lg px-3 py-2 text-xs font-bold transition ${
                  signupTab === 'owner'
                    ? 'bg-primaire text-white shadow-sm'
                    : 'text-encre-douce hover:text-primaire'
                }`}
              >
                {copy.tabOwner}
              </button>
            </div>

            <form onSubmit={handleSignupSubmit} className="space-y-3.5">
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

              {signupTab === 'occupant' ? (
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
              ) : (
                <>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold tracking-wide text-primaire">
                      {copy.ownerTokenLabel}
                    </label>
                    <input
                      type="text"
                      required
                      value={ownerToken}
                      onChange={(event) => setOwnerToken(event.target.value)}
                      placeholder={copy.ownerTokenPlaceholder}
                      className="w-full rounded-xl border border-bordure bg-glace-50/70 px-3.5 py-2.5 font-mono text-aide font-semibold text-primaire focus:border-primaire focus:bg-carte focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-[11px] font-bold tracking-wide text-primaire">
                        {copy.ownerSpaceNameLabel}
                      </label>
                      <input
                        type="text"
                        required
                        value={ownerSpaceName}
                        onChange={(event) => setOwnerSpaceName(event.target.value)}
                        placeholder={copy.ownerSpaceNamePlaceholder}
                        className="w-full rounded-xl border border-bordure bg-glace-50/70 px-3 py-2.5 text-aide text-encre focus:border-primaire focus:bg-carte focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-bold tracking-wide text-primaire">
                        {copy.ownerCityLabel}
                      </label>
                      <input
                        type="text"
                        required
                        value={ownerCity}
                        onChange={(event) => setOwnerCity(event.target.value)}
                        placeholder={copy.ownerCityPlaceholder}
                        className="w-full rounded-xl border border-bordure bg-glace-50/70 px-3 py-2.5 text-aide text-encre focus:border-primaire focus:bg-carte focus:outline-none"
                      />
                    </div>
                  </div>
                </>
              )}

              <button
                type="submit"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primaire px-5 text-corps-fort font-bold text-white shadow-sm transition hover:bg-primaire/90"
              >
                <UserCheck size={18} aria-hidden="true" />
                <span>
                  {signupTab === 'occupant' ? copy.createOccupantBtn : copy.createOwnerBtn}
                </span>
              </button>
            </form>

            <p className="pt-1 text-center text-aide text-encre-douce">
              {copy.alreadyHaveAccount}{' '}
              <button
                type="button"
                onClick={() => {
                  setView('login');
                  setError(null);
                }}
                className="font-bold text-primaire hover:underline"
              >
                {copy.backToLoginLink}
              </button>
            </p>
          </div>
        )}

        {/* ==================== VUE 3 : CHOIX D'ESPACE MULTI-ESPACES (#4) ==================== */}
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

        {/* ==================== VUE 4 : NUMÉRO & APPAREILS CONNECTÉS (#5 BONUS) ==================== */}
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
  );
}
