# SamaPlace — User stories

**Plateforme de gestion des locaux, des occupations, des paiements et des signalements**

| Rubrique | Valeur |
| --- | --- |
| Version | 0.2 — périmètre et acteurs harmonisés |
| Date | 17 décembre 2026 |
| Document associé | [SamaPlace_Parcours_Utilisateur.md](./SamaPlace_Parcours_Utilisateur.md) |

## 1. Objectif et périmètre

SamaPlace permet à une personne ou une organisation qui possède ou gère des locaux de les enregistrer, de suivre les occupations et les sommes dues, de recevoir les paiements et de traiter les signalements technico-fonctionnels. Les occupants peuvent consulter leur situation, payer, recevoir des rappels et signaler un problème. Le comptable suit les recettes, les impayés et les rapprochements.

Les parcours couvrent les locaux commerciaux, institutionnels ou résidentiels. La vitrine d'annonces publiques, la recherche de logement et les rôles distincts d'agent de terrain, de décideur ou de support ne font pas partie des acteurs métier de ce périmètre.

## 2. Acteurs

| ID | Acteur | Responsabilités principales |
| --- | --- | --- |
| ACT-01 | **Administrateur SaaS** | Gère la plateforme et les espaces clients, leurs accès et leur abonnement. Peut intervenir dans un espace client uniquement avec une autorisation temporaire et tracée. |
| ACT-02 | **Propriétaire d'espace** | Toute personne ou organisation possédant ou gérant des locaux à louer : administrateur d'institution, propriétaire ou responsable d'agence. Configure les locaux, les règles, les occupations et le traitement des signalements. |
| ACT-03 | **Occupant** | Toute personne ayant loué ou reçu l'affectation d'un local. Consulte ses échéances, paie, reçoit ses reçus et relances et signale les problèmes rencontrés. |
| ACT-04 | **Comptable** | Suit les recettes, les impayés et les rapprochements. Examine les écarts et prépare les corrections financières selon les droits accordés par le propriétaire d'espace. |

Un même espace peut avoir plusieurs personnes utilisatrices, mais leurs accès sont limités à ces quatre acteurs. Le propriétaire d'espace peut inviter des personnes et leur attribuer les droits correspondant aux responsabilités du propriétaire ou du comptable. Il n'existe pas de rôle métier distinct pour l'agent, le décideur ou le support.

Les opérateurs de paiement, agrégateurs, services SMS et banques sont des **intégrations externes**, pas des acteurs utilisateurs.

## 3. Conventions et règles communes

- **Must / Should / Could** indiquent respectivement une exigence indispensable, importante ou souhaitable.
- **L1** désigne le socle de gestion locative, paiement et signalement ; **L2** désigne les fonctions avancées de gestion multi-sites et de pilotage.
- `US-XXX-NN` est l'identifiant stable d'une story, utilisé aussi dans les parcours utilisateurs.
- Les montants sont présentés en FCFA, avec le montant dû, les frais éventuels et le total à payer clairement séparés.
- Aucun paiement n'est considéré comme confirmé sur la seule base d'un écran ou d'une déclaration utilisateur : son état est vérifié auprès du prestataire de paiement.
- Chaque action financière ou modification sensible est traçable. Une correction ne supprime pas l'historique initial.

## 4. Parcours fonctionnel et ordre de réalisation

| Étape | Besoin couvert | Stories |
| --- | --- | --- |
| 1. Ouvrir et sécuriser un espace | Création SaaS, connexion, invitations et droits | ADM-01 à 04, AUT-01 à 05 |
| 2. Configurer les locaux | Sites, locaux, tarifs, échéances et réception des paiements | PAR-01 à 06 |
| 3. Enregistrer les occupants | Fiches, contrats/occupations, information et consentement | OCC-01 à 05 |
| 4. Suivre les sommes dues | Génération des échéances, solde, paiements et reçus | ECH-01 à 04, PAY-01 à 07, REC-01 à 04 |
| 5. Traiter les retards et problèmes | Relances, impayés, signalements et résolution | IMP-01 à 03, SIG-01 à 05 |
| 6. Contrôler et rendre compte | Recettes, rapprochements, exports, audit et sécurité | PAY-08 à 09, TDB-01 à 04, CON-01 à 04 |

## 5. Stories

### Épopée ADM — Administration SaaS

#### US-ADM-01 — Créer un espace client
**En tant qu'Administrateur SaaS, je veux créer un espace pour un propriétaire d'espace, afin qu'il puisse configurer ses locaux et commencer à utiliser SamaPlace.**  
**Priorité :** Must · **Lot :** L1

- Étant donné les informations du client et de son contact principal, quand je valide la création, alors un espace isolé avec un identifiant unique est créé.
- Étant donné que l'espace est créé, quand j'envoie l'invitation, alors le contact reçoit un lien sécurisé à durée limitée.
- Étant donné qu'un utilisateur est connecté à un espace, quand il consulte les données, alors il ne peut accéder aux données d'aucun autre espace.

#### US-ADM-02 — Gérer l'abonnement d'un espace
**En tant qu'Administrateur SaaS, je veux associer un abonnement et ses limites à chaque espace, afin de gérer l'offre souscrite.**  
**Priorité :** Must · **Lot :** L1

- Les limites applicables (nombre de locaux, fonctions incluses et dates) sont visibles par l'Administrateur SaaS et le Propriétaire d'espace.
- Un dépassement de limite est signalé avant validation et ne provoque aucune perte de données.
- Toute modification d'abonnement est datée et attribuée à son auteur.

#### US-ADM-03 — Suspendre ou réactiver un espace
**En tant qu'Administrateur SaaS, je veux suspendre ou réactiver un espace, afin d'appliquer les conditions d'abonnement sans effacer les données du client.**  
**Priorité :** Should · **Lot :** L1

- Une suspension informe le Propriétaire d'espace de son motif et de ses conséquences.
- La suspension ne supprime ni les données ni l'historique des paiements.
- Une réactivation rétablit les fonctions autorisées et laisse une trace d'audit.

#### US-ADM-04 — Intervenir temporairement dans un espace client
**En tant qu'Administrateur SaaS, je veux demander un accès temporaire à un espace, afin de diagnostiquer un problème avec l'accord du Propriétaire d'espace.**  
**Priorité :** Should · **Lot :** L1

- L'accès n'est accordé qu'après approbation explicite du Propriétaire d'espace et pour une durée limitée.
- L'accès est en lecture seule par défaut ; toute permission supplémentaire doit être explicitement autorisée.
- Les consultations et actions sont journalisées, et l'accès expire automatiquement.

### Épopée AUT — Connexion et autorisations

#### US-AUT-01 — Se connecter à son espace
**En tant qu'utilisateur SamaPlace, je veux me connecter avec un moyen d'authentification adapté à mon profil, afin d'accéder à mes informations de manière sécurisée.**  
**Priorité :** Must · **Lot :** L1

- Les utilisateurs peuvent se connecter par téléphone et code à usage unique ; les comptes de gestion peuvent exiger un second facteur.
- Un code expiré ou incorrect produit un message explicite sans révéler si un numéro appartient à un compte.
- Les tentatives répétées sont limitées et l'utilisateur peut demander un nouveau code après le délai prévu.

#### US-AUT-02 — Protéger les comptes de gestion
**En tant que Propriétaire d'espace ou Comptable, je veux protéger mon compte avec une authentification renforcée, afin de sécuriser les données financières et personnelles.**  
**Priorité :** Must · **Lot :** L1

- Un second facteur est requis pour accéder aux fonctions financières et aux réglages sensibles.
- La récupération d'un compte perdu nécessite une vérification et laisse une trace.

#### US-AUT-03 — Inviter une personne et lui attribuer un accès
**En tant que Propriétaire d'espace, je veux inviter un Comptable ou un Occupant, afin de donner à chacun l'accès nécessaire à son usage.**  
**Priorité :** Must · **Lot :** L1

- Une invitation précise l'espace, le destinataire, le type d'accès et sa durée de validité.
- Le Propriétaire d'espace peut révoquer un accès ; les sessions concernées sont alors invalidées.
- Une personne ne peut consulter que les locaux et données associés à son espace et à ses autorisations.

#### US-AUT-04 — Appliquer les permissions des quatre acteurs
**En tant que Propriétaire d'espace, je veux que les permissions correspondent aux responsabilités du Propriétaire, du Comptable et de l'Occupant, afin de limiter les accès inappropriés.**  
**Priorité :** Must · **Lot :** L1

- Le Propriétaire d'espace gère les locaux, les occupations, les réglages et les signalements.
- Le Comptable consulte les recettes, les impayés et les rapprochements ; les corrections sensibles nécessitent l'autorisation prévue.
- L'Occupant consulte ses propres échéances, paiements, reçus et signalements.
- L'Administrateur SaaS n'accède pas au contenu d'un espace client sans autorisation temporaire.

#### US-AUT-05 — Modifier son numéro ou fermer une session
**En tant qu'utilisateur SamaPlace, je veux récupérer mon compte après un changement de téléphone ou fermer une session perdue, afin de protéger mon historique et mes données.**  
**Priorité :** Should · **Lot :** L1

- Le changement de numéro est vérifié et confirmé sur le nouveau numéro ; les sessions anciennes peuvent être révoquées.
- La déconnexion d'un appareil invalide sa session et conserve l'historique du compte.

### Épopée PAR — Configuration des locaux et des règles

#### US-PAR-01 — Organiser les sites et les zones
**En tant que Propriétaire d'espace, je veux organiser mes locaux par site et zone, afin de retrouver facilement chaque bien.**  
**Priorité :** Must · **Lot :** L1

- Je peux créer et modifier des sites et des zones.
- Une zone qui contient des locaux ne peut pas être supprimée sans déplacer ou traiter ces locaux.
- Les listes et rapports peuvent être filtrés par site et zone.

#### US-PAR-02 — Créer et gérer un local
**En tant que Propriétaire d'espace, je veux enregistrer chaque local avec ses caractéristiques et son tarif, afin de suivre sa disponibilité et sa location.**  
**Priorité :** Must · **Lot :** L1

- Un local a un identifiant unique dans l'espace, un type, une zone, un tarif et un statut.
- Une modification de tarif s'applique aux échéances futures ; les anciens tarifs restent consultables.
- Le type de local peut correspondre à un espace commercial, institutionnel ou résidentiel.

#### US-PAR-03 — Importer les locaux existants
**En tant que Propriétaire d'espace, je veux importer une liste de locaux, afin d'éviter une ressaisie manuelle.**  
**Priorité :** Should · **Lot :** L1

- Un aperçu présente les lignes valides, les avertissements et les erreurs avant tout import.
- Les doublons ne sont pas créés et les erreurs indiquent la ligne concernée.
- Après import, un bilan des éléments créés, ignorés et rejetés est disponible.

#### US-PAR-04 — Définir les règles de location et de paiement
**En tant que Propriétaire d'espace, je veux définir les échéances, les délais de grâce, les rappels et les règles de frais, afin que SamaPlace applique les conditions convenues.**  
**Priorité :** Must · **Lot :** L1

- Les règles comprennent la périodicité, la date d'échéance, le délai de grâce et les rappels.
- Toute modification est datée et ne change pas rétroactivement les montants dus, sauf décision explicite.
- Les frais de transaction et leur prise en charge sont présentés avant toute validation de paiement.

#### US-PAR-05 — Définir les montants dus
**En tant que Propriétaire d'espace, je veux distinguer les loyers, charges, cautions et autres redevances, afin d'expliquer clairement le solde de chaque Occupant.**  
**Priorité :** Should · **Lot :** L1

- Chaque type de montant indique s'il est récurrent ou ponctuel.
- Un montant dû est détaillé par type, période et local.
- L'ordre d'affectation d'un paiement à plusieurs montants dus est défini et visible.

#### US-PAR-06 — Configurer la réception des paiements
**En tant que Propriétaire d'espace, je veux configurer le compte de réception des paiements, afin que les fonds soient versés au bénéficiaire prévu.**  
**Priorité :** Must · **Lot :** L1

- La configuration est vérifiée par le prestataire de paiement avant l'activation des paiements réels.
- La modification d'un compte de réception demande une authentification renforcée et une confirmation explicite.
- SamaPlace ne présente jamais comme reçu un paiement dont la confirmation n'a pas été vérifiée.

### Épopée OCC — Occupations et dossiers des occupants

#### US-OCC-01 — Créer le dossier d'un Occupant
**En tant que Propriétaire d'espace, je veux créer le dossier d'un Occupant, afin de le rattacher à un local et de suivre sa location.**  
**Priorité :** Must · **Lot :** L1

- Le dossier contient les informations nécessaires au contrat et au contact, avec validation du numéro de téléphone.
- Un numéro déjà présent déclenche un avertissement et permet de vérifier le dossier existant.
- Les données personnelles sont limitées à ce qui est nécessaire et visibles selon les permissions.

#### US-OCC-02 — Affecter un Occupant à un local
**En tant que Propriétaire d'espace, je veux enregistrer l'occupation d'un local, afin de démarrer le suivi du contrat et des échéances.**  
**Priorité :** Must · **Lot :** L1

- L'affectation précise le local, l'Occupant, les dates, le montant et la périodicité.
- Un local déjà occupé ne peut recevoir une nouvelle affectation active incompatible.
- Un tarif dérogatoire exige un motif et reste historisé.

#### US-OCC-03 — Informer l'Occupant et recueillir son accord
**En tant qu'Occupant, je veux comprendre quelles données sont utilisées et pourquoi, afin de savoir comment SamaPlace gère mon dossier.**  
**Priorité :** Must · **Lot :** L1

- Le message d'accueil présente le Propriétaire d'espace, le service et les moyens de contact.
- Les conditions et informations requises sont présentées dans un langage compréhensible, sur mobile ou par un canal alternatif.
- La version de l'information présentée, la date et la réponse de l'Occupant sont enregistrées.

#### US-OCC-04 — Mettre à jour ou transférer une occupation
**En tant que Propriétaire d'espace, je veux enregistrer le transfert d'un local ou la fin d'une occupation, afin de conserver un historique exact.**  
**Priorité :** Must · **Lot :** L1

- Les dates de fin et de début sont enregistrées et les échéances futures sont affectées à la bonne occupation.
- Les paiements passés et les impayés restent rattachés à l'Occupant concerné.
- Le solde de clôture est présenté à l'Occupant et au Comptable.

#### US-OCC-05 — Consulter son dossier de location
**En tant qu'Occupant, je veux consulter les informations de mon local et de mon occupation, afin de vérifier les conditions qui me sont appliquées.**  
**Priorité :** Must · **Lot :** L1

- Je peux consulter le local, la période d'occupation, les montants dus et les règles applicables.
- Une correction de dossier est historisée et les changements ayant un impact financier sont signalés.

### Épopée ECH — Échéances et soldes

#### US-ECH-01 — Générer les échéances
**En tant que Propriétaire d'espace, je veux que les échéances soient générées selon les occupations actives, afin de ne pas créer chaque montant dû manuellement.**  
**Priorité :** Must · **Lot :** L1

- Chaque échéance est liée à un Occupant, un local, une période et un montant.
- Une relance du traitement ne crée pas de doublon.
- Les dates et montants sont calculés selon les règles applicables à la période.

#### US-ECH-02 — Consulter le solde et l'historique
**En tant qu'Occupant, je veux consulter ce que je dois, ce que j'ai payé et mes reçus, afin de savoir où j'en suis.**  
**Priorité :** Must · **Lot :** L1

- Le solde distingue les montants à venir, exigibles, en retard et réglés.
- Chaque montant affiche sa période, son statut et son local.
- L'historique des paiements permet de retrouver les reçus correspondants.

#### US-ECH-03 — Gérer les paiements partiels ou anticipés
**En tant qu'Occupant, je veux payer une partie de mon solde ou plusieurs échéances, si les règles le permettent, afin d'adapter le paiement à ma situation.**  
**Priorité :** Should · **Lot :** L1

- Le système applique les règles définies par le Propriétaire d'espace et affiche le reste dû.
- Un paiement couvrant plusieurs échéances est réparti selon l'ordre annoncé avant validation.
- Le reçu détaille chaque échéance couverte et tout solde restant.

#### US-ECH-04 — Corriger un montant dû avec justification
**En tant que Propriétaire d'espace, je veux corriger un montant dû avec un motif, afin de résoudre une erreur sans effacer la trace initiale.**  
**Priorité :** Must · **Lot :** L1

- Le motif est obligatoire et l'ajustement apparaît distinctement dans l'historique.
- Une correction après paiement suit le processus de validation défini avec le Comptable.
- L'Occupant concerné est informé si la correction modifie son solde.

### Épopée PAY — Paiements

#### US-PAY-01 — Payer depuis son téléphone
**En tant qu'Occupant, je veux payer une échéance depuis mon téléphone, afin de régler ma location sans déplacement inutile.**  
**Priorité :** Must · **Lot :** L1

- Avant de confirmer, je vois le montant dû, les frais éventuels et le total à débiter.
- Le code secret de paiement est saisi auprès du prestataire de paiement, jamais dans SamaPlace.
- Après confirmation vérifiée, le solde est mis à jour et un reçu est disponible.

#### US-PAY-02 — Choisir un moyen de paiement
**En tant qu'Occupant, je veux choisir parmi les moyens de paiement disponibles, afin d'utiliser celui auquel j'ai accès.**  
**Priorité :** Must · **Lot :** L1

- Les moyens indisponibles sont signalés et ne peuvent pas être sélectionnés.
- Le choix ne modifie pas le montant dû ; tous frais applicables sont affichés avant validation.

#### US-PAY-03 — Vérifier la confirmation d'un paiement
**En tant qu'Occupant, je veux voir un état fiable de mon paiement, afin de savoir s'il est confirmé, en attente ou échoué.**  
**Priorité :** Must · **Lot :** L1

- Un paiement n'est marqué « confirmé » qu'après vérification auprès du prestataire.
- En cas de délai, l'application indique que la vérification continue et évite d'inciter à payer une seconde fois.
- L'état final est communiqué à l'Occupant et transmis au suivi comptable.

#### US-PAY-04 — Empêcher le double paiement
**En tant qu'Occupant, je veux que des validations répétées ne créent pas plusieurs paiements, afin d'éviter un double débit.**  
**Priorité :** Must · **Lot :** L1

- La répétition d'une même demande ne crée qu'une seule transaction SamaPlace.
- Une transaction déjà en cours est retrouvée et affichée avant de proposer une nouvelle tentative.

#### US-PAY-05 — Payer avec un lien reçu par SMS
**En tant qu'Occupant, je veux ouvrir un lien de paiement reçu par SMS, afin de payer sans installer l'application.**  
**Priorité :** Must · **Lot :** L1

- Le lien présente l'identité du Propriétaire d'espace, le local, l'échéance et le montant.
- Le lien est temporaire, sécurisé et ne donne accès qu'au paiement concerné.
- Le reçu est ensuite envoyé par SMS et reste consultable par l'Occupant.

#### US-PAY-06 — Retrouver un paiement incertain
**En tant qu'Occupant, je veux retrouver l'état d'un paiement interrompu, afin de ne pas le recommencer à l'aveugle.**  
**Priorité :** Must · **Lot :** L1

- Après une coupure ou une fermeture de l'application, l'état réel de la transaction est affiché.
- Tant que la transaction est en vérification, un message clair indique de ne pas recommencer le paiement.
- En cas d'échec confirmé, l'Occupant peut réessayer ou choisir un autre moyen de paiement.

#### US-PAY-07 — Recevoir et retrouver un reçu
**En tant qu'Occupant, je veux recevoir un reçu vérifiable après le paiement, afin de conserver une preuve.**  
**Priorité :** Must · **Lot :** L1

- Le reçu inclut un numéro unique, la date, le montant, le local, la période et le statut.
- Il est disponible dans l'application et envoyé par SMS si le numéro est valide.
- Un tiers peut vérifier son authenticité sans accéder aux autres données de l'Occupant.

#### US-PAY-08 — Rapprocher les transactions
**En tant que Comptable, je veux comparer les paiements SamaPlace aux relevés des prestataires, afin d'identifier les écarts et confirmer les recettes.**  
**Priorité :** Must · **Lot :** L1

- Le rapprochement compare référence, montant, date et statut.
- Les correspondances, transactions absentes et écarts sont distingués et filtrables.
- Toute anomalie reste visible jusqu'à sa résolution et conserve son historique.

#### US-PAY-09 — Corriger ou réaffecter un paiement
**En tant que Comptable, je veux proposer une correction ou une réaffectation documentée, afin de résoudre les paiements mal associés.**  
**Priorité :** Should · **Lot :** L1

- Une correction exige un motif et conserve la transaction d'origine.
- Les opérations dépassant les droits du Comptable attendent la validation du Propriétaire d'espace.
- L'Occupant reçoit un reçu corrigé ou une explication du résultat.

### Épopée REC — Notifications et rappels

#### US-REC-01 — Envoyer les rappels d'échéance
**En tant qu'Occupant, je veux recevoir des rappels clairs avant et après l'échéance, afin de ne pas oublier un paiement.**  
**Priorité :** Must · **Lot :** L1

- Les rappels suivent le calendrier configuré par le Propriétaire d'espace.
- Un rappel est annulé lorsque le paiement est confirmé.
- Le message indique le montant, la date, le moyen de paiement et un contact en cas d'erreur.

#### US-REC-02 — Notifier un paiement et son reçu
**En tant qu'Occupant, je veux être informé de la confirmation ou de l'échec d'un paiement, afin de connaître son résultat même sans ouvrir l'application.**  
**Priorité :** Must · **Lot :** L1

- Le message correspond au statut vérifié de la transaction.
- Un SMS non délivré ne modifie pas le statut comptable du paiement ; le reçu reste consultable dans l'espace.

#### US-REC-03 — Informer de l'évolution d'un signalement
**En tant qu'Occupant, je veux être informé quand mon signalement change de statut, afin de savoir qu'il est pris en charge.**  
**Priorité :** Must · **Lot :** L1

- Les notifications indiquent le numéro du signalement, son statut et la prochaine action si elle est connue.
- Les messages ne contiennent pas de données sensibles inutiles.

#### US-REC-04 — Paramétrer les messages
**En tant que Propriétaire d'espace, je veux contrôler les modèles de notifications et leur fréquence, afin d'informer les occupants sans messages excessifs.**  
**Priorité :** Should · **Lot :** L1

- Les modèles affichent un aperçu avec les montants, dates et variables utilisées.
- Les rappels peuvent être adaptés aux règles de l'espace et regroupés lorsqu'ils concernent plusieurs échéances.

### Épopée IMP — Impayés

#### US-IMP-01 — Suivre les impayés
**En tant que Comptable, je veux consulter les montants en retard par Occupant, local et ancienneté, afin de suivre le recouvrement.**  
**Priorité :** Must · **Lot :** L1

- Les échéances en retard sont regroupées par Occupant avec détail des périodes.
- Les totaux, dates et statuts correspondent aux paiements confirmés et aux ajustements tracés.
- Je peux filtrer par site, local, période, ancienneté et statut.

#### US-IMP-02 — Gérer les relances
**En tant que Propriétaire d'espace ou Comptable, je veux suivre les relances dues et leur historique, afin de traiter les retards de façon cohérente.**  
**Priorité :** Must · **Lot :** L1

- Les relances suivent les règles paramétrées et sont suspendues lorsqu'un paiement est confirmé ou qu'un litige est en examen.
- Chaque message envoyé et son statut sont consultables.
- Une action manuelle de relance est attribuée à l'utilisateur qui l'a déclenchée et historisée.

#### US-IMP-03 — Enregistrer un accord de paiement
**En tant que Propriétaire d'espace, je veux enregistrer un échéancier convenu avec un Occupant, afin de suivre le règlement progressif d'un impayé.**  
**Priorité :** Should · **Lot :** L1

- Le plan précise les montants, dates et échéances concernées.
- Le Comptable peut suivre les versements dus, reçus et manqués.
- Les relances sont adaptées aux échéances couvertes par le plan ; tout changement est historisé.

### Épopée SIG — Signalements technico-fonctionnels

#### US-SIG-01 — Créer un signalement
**En tant qu'Occupant, je veux signaler un problème lié à mon local, à un service ou à un paiement, afin que le Propriétaire d'espace puisse le traiter.**  
**Priorité :** Must · **Lot :** L1

- Je peux choisir une catégorie, décrire le problème et joindre des photos.
- Le formulaire fonctionne sur mobile et indique clairement si l'envoi est en attente ou terminé.
- Après enregistrement, un numéro de suivi est communiqué à l'Occupant.

#### US-SIG-02 — Recevoir et traiter les signalements
**En tant que Propriétaire d'espace, je veux consulter, prioriser et mettre à jour les signalements, afin qu'aucun problème ne reste sans suivi.**  
**Priorité :** Must · **Lot :** L1

- Chaque signalement a un statut, une catégorie, une date de création et un historique.
- Le Propriétaire d'espace peut ajouter une réponse, préciser la prochaine action et marquer le signalement urgent.
- Les signalements liés à un paiement peuvent être transmis au Comptable.

#### US-SIG-03 — Suivre son signalement
**En tant qu'Occupant, je veux consulter l'état et les réponses de mon signalement, afin de savoir où en est sa résolution.**  
**Priorité :** Must · **Lot :** L1

- L'Occupant ne consulte que ses propres signalements.
- Chaque changement de statut et chaque réponse restent dans l'historique et sont notifiés.

#### US-SIG-04 — Confirmer ou contester une résolution
**En tant qu'Occupant, je veux confirmer qu'un problème est résolu ou demander sa réouverture, afin que le statut reflète ma situation.**  
**Priorité :** Should · **Lot :** L1

- Une résolution peut être confirmée ou contestée par l'Occupant.
- Une réouverture conserve l'historique et informe le Propriétaire d'espace.
- Une clôture sans réponse est identifiée comme telle, distincte d'une confirmation.

#### US-SIG-05 — Signaler un paiement non reconnu
**En tant qu'Occupant, je veux signaler un paiement débité mais absent de mon historique, afin qu'il soit vérifié sans que je paie une seconde fois.**  
**Priorité :** Must · **Lot :** L1

- Je peux transmettre la référence, la date et le montant, avec une preuve facultative.
- Le Comptable reçoit le dossier et peut le comparer au relevé de paiement.
- L'Occupant est informé du résultat ; un paiement retrouvé génère un reçu sans créer un second débit.

### Épopée TDB — Suivi et rapports

#### US-TDB-01 — Voir l'activité de l'espace
**En tant que Propriétaire d'espace, je veux voir les locaux occupés, les recettes, les impayés et les signalements ouverts, afin de piloter mon activité.**  
**Priorité :** Must · **Lot :** L1

- Les indicateurs présentent période, date de mise à jour et définitions.
- Chaque indicateur ouvre le détail des données qui le composent, selon les permissions.

#### US-TDB-02 — Analyser les recettes et les impayés
**En tant que Comptable, je veux filtrer les recettes et les impayés par période, local et moyen de paiement, afin de contrôler les comptes.**  
**Priorité :** Must · **Lot :** L1

- Les filtres appliqués sont visibles et pris en compte dans les totaux.
- Les recettes sont distinguées des frais de transaction et des montants en attente.
- Les montants concordent avec le rapprochement des transactions confirmées.

#### US-TDB-03 — Produire un rapport périodique
**En tant que Propriétaire d'espace ou Comptable, je veux générer un rapport d'activité, afin de partager une synthèse vérifiable.**  
**Priorité :** Should · **Lot :** L1

- Le rapport récapitule locaux, occupations, recettes, impayés, rapprochements et signalements.
- La période, les filtres et la date de génération sont indiqués.
- Les données personnelles sont limitées aux destinataires autorisés.

#### US-TDB-04 — Exporter les données autorisées
**En tant que Propriétaire d'espace ou Comptable, je veux exporter les données auxquelles j'ai accès, afin de les archiver ou de poursuivre mon suivi.**  
**Priorité :** Must · **Lot :** L1

- L'export reflète les filtres et permissions actifs.
- Les exports sensibles sont journalisés et ne sont accessibles que par un lien sécurisé à durée limitée.

### Épopée CON — Sécurité, audit et données

#### US-CON-01 — Historiser les actions sensibles
**En tant que Propriétaire d'espace, je veux retrouver l'auteur, la date et le motif des actions sensibles, afin de pouvoir expliquer les changements.**  
**Priorité :** Must · **Lot :** L1

- Les changements de droits, tarifs, paiements, ajustements, occupations et signalements laissent une trace.
- Les utilisateurs ordinaires ne peuvent ni modifier ni supprimer cette trace.

#### US-CON-02 — Isoler les espaces clients
**En tant que Propriétaire d'espace, je veux que les données de mon espace restent séparées, afin qu'aucun autre client ne puisse les consulter.**  
**Priorité :** Must · **Lot :** L1

- Toute lecture et écriture est limitée à l'espace authentifié.
- Une requête sans espace ou avec un espace non autorisé est refusée.

#### US-CON-03 — Protéger les données personnelles
**En tant qu'Occupant, je veux que mes données soient utilisées uniquement pour gérer ma location, mes paiements et mes signalements, afin de préserver ma vie privée.**  
**Priorité :** Must · **Lot :** L1

- Les données visibles sont limitées au besoin de chaque acteur.
- Une demande d'accès ou de correction peut être transmise au Propriétaire d'espace et suivie.
- Les durées de conservation et modalités d'effacement sont communiquées et appliquées selon les obligations applicables.

#### US-CON-04 — Sauvegarder et exporter les données d'un espace
**En tant que Propriétaire d'espace, je veux pouvoir récupérer les données de mon espace, afin d'en conserver une copie et d'assurer la continuité de mon activité.**  
**Priorité :** Must · **Lot :** L1

- Les données essentielles (locaux, occupations, échéances, paiements, reçus et signalements) peuvent être exportées.
- L'export est journalisé, vérifiable et accessible uniquement au Propriétaire d'espace autorisé.
- Les sauvegardes permettent de restaurer les données selon les procédures d'exploitation de la plateforme.

## 6. Cas à tester avant mise en production

| Situation | Comportement attendu | Stories |
| --- | --- | --- |
| L'Occupant valide deux fois le paiement | Une seule transaction est créée ; l'état existant est retrouvé. | PAY-03, PAY-04 |
| Le réseau coupe après le débit | L'état reste « en vérification » jusqu'à confirmation ; aucune incitation à repayer. | PAY-03, PAY-06 |
| Le prestataire confirme un paiement mais le SMS n'arrive pas | Le paiement reste confirmé et le reçu est disponible dans l'espace. | PAY-07, REC-02 |
| Un paiement ne correspond pas au relevé | Il apparaît comme écart non résolu, avec historique et responsable de suivi. | PAY-08, PAY-09 |
| Un local est transféré à un nouvel Occupant | Les prochaines échéances changent d'affectation, l'historique ancien est conservé. | OCC-04 |
| L'Occupant signale un paiement manquant | Le dossier est transmis au Comptable et l'Occupant est informé du suivi. | SIG-05, PAY-08 |
| Un utilisateur essaie d'accéder à un autre espace | L'accès est refusé et l'événement est traçable. | ADM-01, AUT-04, CON-02 |
| Un signalement est marqué résolu à tort | L'Occupant peut le contester ou le rouvrir ; l'historique est conservé. | SIG-03, SIG-04 |

## 7. Glossaire

| Terme | Définition |
| --- | --- |
| Espace | Environnement privé d'un client SamaPlace, contenant ses locaux et ses données. |
| Local | Bien ou espace mis à disposition d'un Occupant : boutique, emplacement, bureau, logement ou autre local loué. |
| Occupation | Relation entre un Occupant, un local, une période et les conditions financières applicables. |
| Échéance | Montant dû pour une période ou une charge donnée. |
| Impayé | Échéance arrivée à terme et non réglée en totalité. |
| Rapprochement | Comparaison des transactions SamaPlace avec les relevés des prestataires de paiement. |
| Intégration externe | Service technique tiers (paiement, SMS ou autre) utilisé par SamaPlace, sans constituer un acteur métier. |

*Fin du document. Le document associé décrit les parcours dans le même ordre et utilise les mêmes acteurs et identifiants de stories.*
