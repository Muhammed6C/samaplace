import type { SupportedLocale } from '@core/contracts/domain-types';

export interface AuthPortalCopy {
  welcomeTitle: string;
  welcomeSubtitle: string;
  quickAccessLabel: string;
  demoAccountTag: string;
  chooseProfilePlaceholder: string;
  phoneLabel: string;
  phonePlaceholder: string;
  smsCodeLabel: string;
  smsCodePlaceholder: string;
  rememberMe: string;
  securityManageLink: string;
  sendCodeBtn: string;
  resendCodeBtn: string;
  loginBtn: string;
  changePhoneBtn: string;
  noAccountYet: string;
  createAccountLink: string;
  alreadyHaveAccount: string;
  backToLoginLink: string;
  demoCodeBanner: string;
  invalidPhoneError: string;
  accountNotFoundError: string;
  invalidOtpError: string;
  expiredOtpError: string;
  lockedError: string;
  // Signup tabs (#2 & #3)
  signupTitle: string;
  signupSubtitle: string;
  tabOccupant: string;
  tabOwner: string;
  fullNameLabel: string;
  fullNamePlaceholder: string;
  occupantCodeLabel: string;
  occupantCodePlaceholder: string;
  ownerTokenLabel: string;
  ownerTokenPlaceholder: string;
  ownerSpaceNameLabel: string;
  ownerSpaceNamePlaceholder: string;
  ownerCityLabel: string;
  ownerCityPlaceholder: string;
  createOccupantBtn: string;
  createOwnerBtn: string;
  invalidCodeError: string;
  invalidOwnerTokenError: string;
  phoneExistsError: string;
  // Role & space picker (#4)
  chooseSpaceTitle: string;
  chooseSpaceSubtitle: string;
  openSpaceBtn: string;
  roleAdmin: string;
  roleOwner: string;
  roleOccupant: string;
  // Security: phone & devices (#5)
  securityTitle: string;
  securitySubtitle: string;
  changeNumberTitle: string;
  newPhoneLabel: string;
  verifyNewPhoneBtn: string;
  confirmNewPhoneBtn: string;
  phoneChangedSuccess: string;
  devicesTitle: string;
  deviceCurrentBadge: string;
  deviceRevokedBadge: string;
  disconnectDeviceBtn: string;
  deviceDisconnectedNotice: string;
}

export const AUTH_PORTAL_COPY: Record<SupportedLocale, AuthPortalCopy> = {
  fr: {
    welcomeTitle: 'Bienvenue sur SamaPlace',
    welcomeSubtitle: 'Connectez-vous par numéro +221 et code SMS pour accéder à votre espace.',
    quickAccessLabel: 'ACCÈS RAPIDE',
    demoAccountTag: 'Compte de démonstration',
    chooseProfilePlaceholder: 'Choisir un profil',
    phoneLabel: 'NUMÉRO DE TÉLÉPHONE (+221)',
    phonePlaceholder: '+221 77 123 45 67',
    smsCodeLabel: 'CODE REÇU PAR SMS',
    smsCodePlaceholder: '6 chiffres (ex. 482910)',
    rememberMe: 'Se souvenir de moi',
    securityManageLink: 'Numéro & appareils ?',
    sendCodeBtn: 'Recevoir le code SMS',
    resendCodeBtn: 'Renvoyer un code',
    loginBtn: 'Se connecter',
    changePhoneBtn: 'Changer de numéro',
    noAccountYet: 'Pas encore de compte ?',
    createAccountLink: 'Créer un compte',
    alreadyHaveAccount: 'Déjà un compte ?',
    backToLoginLink: 'Se connecter',
    demoCodeBanner: 'Code SMS de démonstration : {{code}} (valide 5 min)',
    invalidPhoneError: 'Numéro sénégalais invalide. Exemple attendu : +221 77 123 45 67.',
    accountNotFoundError: 'Aucun compte trouvé pour ce numéro. Créez un compte ci-dessous.',
    invalidOtpError: 'Code SMS incorrect. Il vous reste {{attempts}} tentative(s).',
    expiredOtpError: 'Ce code SMS a expiré. Demandez un nouveau code.',
    lockedError: 'Trop de tentatives échouées. Connexion bloquée temporairement (5 min) par sécurité.',
    signupTitle: 'Créer un compte SamaPlace',
    signupSubtitle: 'Rejoignez un espace avec un code d’invitation ou activez votre espace Propriétaire.',
    tabOccupant: 'Occupant (avec code)',
    tabOwner: 'Propriétaire (lien SaaS)',
    fullNameLabel: 'NOM COMPLET',
    fullNamePlaceholder: 'Ex. Aminata Fall',
    occupantCodeLabel: 'CODE D’INVITATION DU PROPRIÉTAIRE',
    occupantCodePlaceholder: 'Ex. SP-4K9M-2X8P',
    ownerTokenLabel: 'LIEN OU JETON D’INVITATION SAAS',
    ownerTokenPlaceholder: 'Ex. INV-SAAS-2026-SANDAGA',
    ownerSpaceNameLabel: 'NOM DE VOTRE ESPACE / SITE',
    ownerSpaceNamePlaceholder: 'Ex. Marché Tilène',
    ownerCityLabel: 'VILLE',
    ownerCityPlaceholder: 'Ex. Dakar',
    createOccupantBtn: 'Rejoindre l’espace',
    createOwnerBtn: 'Activer mon espace Propriétaire',
    invalidCodeError: 'Code d’invitation invalide (format attendu : SP-XXXX-XXXX).',
    invalidOwnerTokenError: 'Lien ou jeton d’invitation temporaire invalide.',
    phoneExistsError: 'Un compte existe déjà avec ce numéro +221.',
    chooseSpaceTitle: 'Choisissez votre espace',
    chooseSpaceSubtitle: 'Votre numéro est rattaché à plusieurs espaces SamaPlace.',
    openSpaceBtn: 'Accéder',
    roleAdmin: 'Administrateur SaaS',
    roleOwner: 'Propriétaire de local',
    roleOccupant: 'Occupant',
    securityTitle: 'Numéro & appareils connectés',
    securitySubtitle: 'Changez votre numéro en sécurité ou déconnectez un téléphone perdu ou volé.',
    changeNumberTitle: 'Changer mon numéro +221',
    newPhoneLabel: 'NOUVEAU NUMÉRO (+221)',
    verifyNewPhoneBtn: 'Envoyer un code de vérification',
    confirmNewPhoneBtn: 'Confirmer le changement',
    phoneChangedSuccess: 'Votre numéro a été mis à jour de façon sécurisée.',
    devicesTitle: 'Appareils connectés',
    deviceCurrentBadge: 'Cet appareil',
    deviceRevokedBadge: 'Déconnecté',
    disconnectDeviceBtn: 'Déconnecter',
    deviceDisconnectedNotice: 'Appareil déconnecté à distance avec succès.',
  },
  wo: {
    welcomeTitle: 'Dalal ak jàmm ci SamaPlace',
    welcomeSubtitle: 'Dugalal sa nimero +221 ak koodu SMS ngir ubbi sa bërab.',
    quickAccessLabel: 'UBBI BU GAAW',
    demoAccountTag: 'Kontu misaal',
    chooseProfilePlaceholder: 'Tànn benn melokaan',
    phoneLabel: 'NIMERO TELEFON (+221)',
    phonePlaceholder: '+221 77 123 45 67',
    smsCodeLabel: 'KOOD BI NGA JOT CI SMS',
    smsCodePlaceholder: '6 lim (misaal : 482910)',
    rememberMe: 'Fàttaliku ma',
    securityManageLink: 'Nimero ak jumtukaay?',
    sendCodeBtn: 'Jot koodu SMS bi',
    resendCodeBtn: 'Yónneewaat kood',
    loginBtn: 'Dugg ci sa bërab',
    changePhoneBtn: 'Soppi nimero',
    noAccountYet: 'Amagoo kont?',
    createAccountLink: 'Sos kont',
    alreadyHaveAccount: 'Am nga kont ba pare?',
    backToLoginLink: 'Dugg',
    demoCodeBanner: 'Koodu SMS misaal : {{code}} (baax na 5 simili)',
    invalidPhoneError: 'Nimero Senegaal bi baaxul. Misaal : +221 77 123 45 67.',
    accountNotFoundError: 'Amul kont ci nimero bii. Sosal kont fii ci suuf.',
    invalidOtpError: 'Koodu SMS bi baaxul. Des na {{attempts}} jéem.',
    expiredOtpError: 'Koodu SMS bi jeex na. Laajal beneen.',
    lockedError: 'Jéem yu bari yu juum. Dugg gi taxaw na 5 simili ngir kàraange.',
    signupTitle: 'Sos kont ci SamaPlace',
    signupSubtitle: 'Bokk ci benn bërab ak koodu wooté walla ubbi sa bërabu Boroom pal.',
    tabOccupant: 'Jëfandikukat (ak kood)',
    tabOwner: 'Boroom pal (lëkkalekaay SaaS)',
    fullNameLabel: 'TUR WU MAT',
    fullNamePlaceholder: 'Misaal : Aminata Fall',
    occupantCodeLabel: 'KOODU WOOTÉ BOROOM PAL BI',
    occupantCodePlaceholder: 'Misaal : SP-4K9M-2X8P',
    ownerTokenLabel: 'LËKKALEKAAY WALLA KOODU SAAS',
    ownerTokenPlaceholder: 'Misaal : INV-SAAS-2026-SANDAGA',
    ownerSpaceNameLabel: 'TURU SA BËRAB',
    ownerSpaceNamePlaceholder: 'Misaal : Marsee Tilène',
    ownerCityLabel: 'DËKK BI',
    ownerCityPlaceholder: 'Misaal : Ndakaaru',
    createOccupantBtn: 'Bokk ci bërab bi',
    createOwnerBtn: 'Ubbi sama bërabu Boroom pal',
    invalidCodeError: 'Koodu wooté bi baaxul (misaal : SP-XXXX-XXXX).',
    invalidOwnerTokenError: 'Lëkkalekaay bi baaxul.',
    phoneExistsError: 'Am na kont ci nimero +221 bii ba pare.',
    chooseSpaceTitle: 'Tànnal sa bërab',
    chooseSpaceSubtitle: 'Sa nimero mi ngi lëkkaloo ak ay bërab yu bari.',
    openSpaceBtn: 'Ubbi',
    roleAdmin: 'Kilifa SaaS',
    roleOwner: 'Boroom pal',
    roleOccupant: 'Jëfandikukat',
    securityTitle: 'Nimero ak telefon yi lëkkaloo',
    securitySubtitle: 'Soppi sa nimero ci kàraange walla taxawal telefon bu réer.',
    changeNumberTitle: 'Soppi sama nimero +221',
    newPhoneLabel: 'NIMERO BU BEES (+221)',
    verifyNewPhoneBtn: 'Yónnee koodu seetlu',
    confirmNewPhoneBtn: 'Dëggal soppi gi',
    phoneChangedSuccess: 'Soppi nañu sa nimero ci kàraange.',
    devicesTitle: 'Jumtukaay yi lëkkaloo',
    deviceCurrentBadge: 'Telefon bii',
    deviceRevokedBadge: 'Taxaw na',
    disconnectDeviceBtn: 'Taxawal',
    deviceDisconnectedNotice: 'Taxawal nañu jumtukaay bi.',
  },
};
