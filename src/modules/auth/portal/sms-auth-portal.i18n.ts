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
  backToLandingLink: string;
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
  tabOccupantDesc: string;
  tabOwner: string;
  tabOwnerDesc: string;
  fullNameLabel: string;
  fullNamePlaceholder: string;
  occupantCodeLabel: string;
  occupantCodePlaceholder: string;
  ownerTokenLabel: string;
  ownerTokenPlaceholder: string;
  ownerPlanLabel: string;
  ownerPlanMaxSpaces: string;
  ownerPlanPerMonth: string;
  ownerPasswordLabel: string;
  ownerPasswordPlaceholder: string;
  ownerPasswordTooShort: string;
  ownerPlanRequired: string;
  ownerStep1Label: string;
  ownerStep2Label: string;
  ownerContinueBtn: string;
  ownerBackBtn: string;
  ownerChangePlanBtn: string;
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
  // Login mode & default credentials sent
  loginTabSms: string;
  loginTabPassword: string;
  loginIdLabel: string;
  loginIdPlaceholder: string;
  passwordLabel: string;
  passwordPlaceholder: string;
  invalidCredentialsError: string;
  credentialsSentTitle: string;
  credentialsSentSubtitle: string;
  yourLoginId: string;
  yourDefaultPassword: string;
  credentialsHint: string;
  continueToSpaceBtn: string;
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
    backToLandingLink: 'Retour à l’accueil',
    demoCodeBanner: 'Code SMS de démonstration : {{code}} (valide 5 min)',
    invalidPhoneError: 'Numéro sénégalais invalide. Exemple attendu : +221 77 123 45 67.',
    accountNotFoundError: 'Aucun compte trouvé pour ce numéro. Créez un compte ci-dessous.',
    invalidOtpError: 'Code SMS incorrect. Il vous reste {{attempts}} tentative(s).',
    expiredOtpError: 'Ce code SMS a expiré. Demandez un nouveau code.',
    lockedError: 'Trop de tentatives échouées. Connexion bloquée temporairement (5 min) par sécurité.',
    signupTitle: 'Créer un compte SamaPlace',
    signupSubtitle: 'Rejoignez un espace avec un code d’invitation ou activez votre espace Propriétaire.',
    tabOccupant: 'Occupant',
    tabOccupantDesc: 'Je rejoins un espace avec le code de mon propriétaire.',
    tabOwner: 'Propriétaire',
    tabOwnerDesc: 'Je choisis une offre SaaS pour gérer mes locaux et loyers.',
    fullNameLabel: 'NOM COMPLET',
    fullNamePlaceholder: 'Ex. Aminata Fall',
    occupantCodeLabel: 'CODE D’INVITATION DU PROPRIÉTAIRE',
    occupantCodePlaceholder: 'Ex. SP-4K9M-2X8P',
    ownerTokenLabel: 'OFFRE SAAS',
    ownerTokenPlaceholder: '',
    ownerPlanLabel: 'CHOISISSEZ VOTRE OFFRE SAAS',
    ownerPlanMaxSpaces: 'Jusqu’à {{count}} locaux',
    ownerPlanPerMonth: '/ mois',
    ownerPasswordLabel: 'CRÉER VOTRE MOT DE PASSE',
    ownerPasswordPlaceholder: 'Min. 6 caractères',
    ownerPasswordTooShort: 'Le mot de passe doit contenir au moins 6 caractères.',
    ownerPlanRequired: 'Veuillez choisir une offre SaaS.',
    ownerStep1Label: 'Abonnement',
    ownerStep2Label: 'Compte & mot de passe',
    ownerContinueBtn: 'Continuer',
    ownerBackBtn: 'Retour',
    ownerChangePlanBtn: 'Changer',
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
    loginTabSms: 'Première connexion (SMS)',
    loginTabPassword: 'ID & Mot de passe',
    loginIdLabel: 'IDENTIFIANT OU NUMÉRO (+221)',
    loginIdPlaceholder: 'Ex. SP-PRO-0002 ou +221 77…',
    passwordLabel: 'MOT DE PASSE',
    passwordPlaceholder: '••••••••',
    invalidCredentialsError: 'Identifiant ou mot de passe incorrect.',
    credentialsSentTitle: 'Identifiants par défaut envoyés',
    credentialsSentSubtitle: 'Conservez ces accès envoyés par SMS. Vous pourrez modifier votre mot de passe une fois dans votre espace.',
    yourLoginId: 'Votre identifiant',
    yourDefaultPassword: 'Mot de passe par défaut',
    credentialsHint: 'Pour vos prochaines connexions, utilisez cet identifiant et votre mot de passe.',
    continueToSpaceBtn: 'Accéder à mon espace',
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
    backToLandingLink: 'Dellu ci dalal ji',
    demoCodeBanner: 'Koodu SMS misaal : {{code}} (baax na 5 simili)',
    invalidPhoneError: 'Nimero Senegaal bi baaxul. Misaal : +221 77 123 45 67.',
    accountNotFoundError: 'Amul kont ci nimero bii. Sosal kont fii ci suuf.',
    invalidOtpError: 'Koodu SMS bi baaxul. Des na {{attempts}} jéem.',
    expiredOtpError: 'Koodu SMS bi jeex na. Laajal beneen.',
    lockedError: 'Jéem yu bari yu juum. Dugg gi taxaw na 5 simili ngir kàraange.',
    signupTitle: 'Sos kont ci SamaPlace',
    signupSubtitle: 'Bokk ci benn bërab ak koodu wooté walla ubbi sa bërabu Boroom pal.',
    tabOccupant: 'Jëfandikukat',
    tabOccupantDesc: 'Ma ngi bokk ci bërab ak koodu sama boroom pal.',
    tabOwner: 'Boroom pal',
    tabOwnerDesc: 'Ma ngi tànn jotay SaaS ngir saytu samay pal ak fey yi.',
    fullNameLabel: 'TUR WU MAT',
    fullNamePlaceholder: 'Misaal : Aminata Fall',
    occupantCodeLabel: 'KOODU WOOTÉ BOROOM PAL BI',
    occupantCodePlaceholder: 'Misaal : SP-4K9M-2X8P',
    ownerTokenLabel: 'JOTAY SAAS',
    ownerTokenPlaceholder: '',
    ownerPlanLabel: 'TÀNNAL SA JOTAY SAAS',
    ownerPlanMaxSpaces: 'Ba {{count}} pal',
    ownerPlanPerMonth: '/ weer',
    ownerPasswordLabel: 'SOS SA BAATU JÀLL',
    ownerPasswordPlaceholder: '6 araf walla lu ko ëpp',
    ownerPasswordTooShort: 'Baatu jàll bi war na am 6 araf walla lu ko ëpp.',
    ownerPlanRequired: 'Tànnal benn jotay SaaS.',
    ownerStep1Label: 'Jotay SaaS',
    ownerStep2Label: 'Kont & baatu jàll',
    ownerContinueBtn: 'Wéy',
    ownerBackBtn: 'Dellu',
    ownerChangePlanBtn: 'Soppi',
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
    loginTabSms: 'Dugg gu njëkk (SMS)',
    loginTabPassword: 'ID ak Baatu jàll',
    loginIdLabel: 'IDENTIFIANT WALLA NIMERO (+221)',
    loginIdPlaceholder: 'Misaal : SP-PRO-0002 walla +221 77…',
    passwordLabel: 'BAATU JÀLL',
    passwordPlaceholder: '••••••••',
    invalidCredentialsError: 'Identifiant walla baatu jàll bi baaxul.',
    credentialsSentTitle: 'Yónnee nañu say accès ci SMS',
    credentialsSentSubtitle: 'Dencal say accès. Bo duggee ci sa bërab mën nga soppi sa baatu jàll.',
    yourLoginId: 'Sa identifiant',
    yourDefaultPassword: 'Baatu jàll bu njëkk',
    credentialsHint: 'Ci sa yoon yi ñëw, jëfandikool identifiant bii ak sa baatu jàll.',
    continueToSpaceBtn: 'Dugg ci sama bërab',
  },
};
