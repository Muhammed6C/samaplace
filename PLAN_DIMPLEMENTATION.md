# Plan d’implémentation — Console SaaS, configuration des espaces et annonces

**Responsable : Amacodou Ndiaye**  
**Modules concernés :** `src/modules/saas-console/`, `src/modules/institution-setup/`  
**Périmètre complémentaire proposé :** gestion des annonces propriétaire et vitrine publique.

Ce document détaille les fonctionnalités et les vues attendues pour le prototype Frontend SamaPlace. Le prototype simule l’inscription et les abonnements : aucun paiement réel ni backend n’est requis en phase 1.

## 1. Objectif du périmètre

Permettre à l’Administrateur SaaS de piloter les règles générales et les espaces clients, et permettre à chaque propriétaire de créer et configurer son espace sans intervention manuelle. Le propriétaire peut également publier des annonces de locaux qui apparaissent dans la vitrine publique.

## 2. Rôles et interfaces concernés

### Administrateur SaaS — console de la plateforme

Configure les offres et la durée d’essai, consulte les espaces créés par inscription autonome, suit leur statut et peut suspendre ou réactiver un espace.

### Propriétaire — espace de gestion

Configure la structure de ses biens, les règles de loyer, l’encaissement et les membres de son équipe. Il gère également les annonces associées aux locaux.

### Visiteur — vitrine publique

Consulte et recherche les annonces publiées. Il peut ouvrir une fiche détaillée et utiliser le moyen de contact configuré pour l’annonce. La vitrine est publique et ne nécessite pas de connexion.

## 3. Vues détaillées

Les routes ci-dessous suivent le routeur actuel quand une route existe déjà. Les nouveaux parcours réutilisent les préfixes `/saas` et `/app/:tenant` déjà présents dans `src/app/Router/AppRouter.tsx`.

### A. Console Administrateur SaaS — `saas-console`

#### A1. Tableau de bord plateforme — `/saas`

- Afficher le nombre d’espaces en essai, actifs, expirés et suspendus.
- Résumer les abonnements arrivant à expiration et les inscriptions récentes.
- Fournir des accès directs aux espaces, aux offres et aux réglages de l’essai.
- Prévoir les états chargement, vide et erreur.

#### A2. Catalogue des abonnements — `/saas/plans`

- Lister les offres avec nom, prix indicatif, durée, limites et statut publié/brouillon.
- Créer ou modifier une offre : description, prix affiché, périodicité, nombre maximal de locaux et d’utilisateurs, fonctionnalités incluses.
- Activer/désactiver une offre pour les nouvelles inscriptions.
- Afficher une confirmation avant désactivation si des espaces utilisent déjà cette offre.
- Dans le prototype, les prix sont informatifs et ne déclenchent aucun paiement.

#### A3. Réglages de l’essai gratuit — `/saas/settings/trial`

- Définir la durée de l’essai en jours et les fonctionnalités accessibles pendant l’essai.
- Définir l’offre proposée par défaut pendant l’essai, si applicable.
- Montrer un aperçu du message et de la date d’expiration calculée pour une inscription fictive.
- Enregistrer la configuration simulée et afficher un retour de succès.

#### A4. Liste des espaces clients — `/saas/tenants` (route existante)

- Rechercher et filtrer par nom, propriétaire, offre et statut : essai, actif, expiré, suspendu.
- Afficher nom de l’espace, propriétaire, date de création, offre et date de fin d’essai/abonnement.
- Ouvrir le détail d’un espace.
- Suspendre ou réactiver un espace avec confirmation et motif facultatif.
- La suspension bloque l’accès à l’espace dans le prototype sans supprimer ses données.

#### A5. Détail d’un espace — `/saas/tenants/:tenantId`

- Afficher les informations de l’espace, son propriétaire, son offre et son statut.
- Afficher la chronologie d’inscription, d’essai, de changement d’offre et de suspension.
- Permettre le changement d’offre simulé, la suspension et la réactivation.
- Ne pas donner à l’Admin un accès implicite aux données privées de gestion du propriétaire.

### B. Inscription et configuration initiale du propriétaire — `institution-setup` et intégration applicative

#### B1. Inscription autonome et choix d’offre — `/register`

- Présenter les offres publiées par l’Admin et la durée d’essai.
- Recueillir les informations du propriétaire et le nom de l’espace.
- Valider les champs et afficher les erreurs près des champs concernés.
- Au clic de validation, simuler la création du compte, de l’espace et de l’abonnement/essai.
- Afficher une confirmation et diriger le propriétaire vers la configuration initiale.
- L’authentification réelle et la facturation sont hors du prototype ; utiliser les mécanismes de démonstration existants.

#### B2. Démarrage de l’espace — `/app/:tenant/setup` (route existante)

- Afficher une liste de configuration avec progression : biens, règles de loyer, encaissement, équipe.
- Permettre de reprendre plus tard et indiquer les éléments requis avant activation des paiements simulés.
- Expliquer clairement l’état de l’essai ou de l’offre choisie.

### C. Configuration des biens — `institution-setup`

#### C1. Vue d’ensemble des biens — `/app/:tenant/properties`

- Présenter l’arborescence **Sites → Zones → Locaux** et les compteurs par statut.
- Rechercher et filtrer les locaux par site, zone et statut : disponible, occupé, en travaux.
- Proposer la création d’un site, d’une zone ou d’un local, et les actions modifier/archiver.
- Afficher pour chaque local son nom/référence, type, statut et loyer courant.
- Prévoir état vide avec un appel à créer le premier site.

#### C2. Formulaire de site, zone ou local — panneau ou route dédiée

- Champs adaptés à l’entité : nom, référence, adresse/localisation, type et statut.
- Pour un local : loyer de référence et date d’effet ; conserver les changements de prix dans un historique.
- Valider les champs requis et prévenir les références dupliquées dans le même espace.
- Demander confirmation avant archivage d’un élément déjà utilisé.

#### C3. Import CSV/Excel — `/app/:tenant/setup/import`

- Choisir ou déposer un fichier et afficher les formats acceptés.
- Mapper les colonnes disponibles vers les champs attendus.
- Présenter un aperçu des lignes, le nombre de créations possibles, les doublons et les erreurs avec leur raison.
- Permettre de corriger les correspondances ou d’ignorer les lignes invalides avant validation.
- Confirmer l’import et afficher son résumé. Les données restent dans le stockage local du prototype.

#### C4. Règles de loyer et frais — `/app/:tenant/settings/rent`

- Régler le jour d’échéance, le délai de tolérance et les frais Mobile Money simulés.
- Afficher un exemple de calcul mis à jour à chaque changement.
- Valider les plages acceptées et demander confirmation avant d’enregistrer.

#### C5. Compte d’encaissement — `/app/:tenant/settings/payouts`

- Choisir le type de compte et saisir les informations nécessaires dans le prototype.
- Simuler une double vérification et afficher explicitement son état.
- Montrer une checklist de configuration et signaler que les paiements simulés restent désactivés tant que les étapes requises ne sont pas terminées.
- Masquer les informations sensibles après enregistrement.

#### C6. Équipe — `/app/:tenant/settings/team`

- Lister les membres, leur numéro, leur rôle et leur statut d’invitation.
- Inviter un comptable et simuler l’envoi de l’invitation.
- Révoquer un accès après confirmation.
- Le contrôle d’accès effectif s’appuie sur les rôles fournis par le socle partagé.

### D. Publications du propriétaire et vitrine publique — fonctionnalité ajoutée

#### D1. Liste des annonces — `/app/:tenant/listings`

- Lister les annonces avec photo de couverture, titre, local associé, date de mise à jour et statut : brouillon, publiée, retirée.
- Rechercher/filtrer par statut et local.
- Actions : créer, modifier, prévisualiser, publier, retirer de la vitrine.
- Indiquer clairement lorsqu’un local n’est pas disponible ou ne peut pas être associé à une nouvelle annonce.

#### D2. Création et modification d’annonce — `/app/:tenant/listings/new` et `/app/:tenant/listings/:listingId/edit`

- Associer l’annonce à un local du propriétaire.
- Saisir titre, description, type de bien, localisation affichable, prix/loyer demandé, conditions, moyen de contact et disponibilité.
- Ajouter une ou plusieurs photos avec aperçu, suppression et ordre de présentation. Compresser les images côté client si l’utilitaire partagé convient.
- Prévisualiser l’annonce telle qu’elle apparaîtra dans la vitrine.
- Enregistrer en brouillon ou publier après validation des champs requis.
- Empêcher d’exposer les données privées du locataire, les informations d’encaissement ou l’adresse précise si le propriétaire ne l’a pas choisie pour affichage.

#### D3. Vitrine publique — `/annonces`

- Présenter les annonces publiées uniquement, sous forme de cartes lisibles sur mobile.
- Rechercher par texte et filtrer au minimum par type de bien et zone/localité ; afficher le prix et le statut de disponibilité.
- Prévoir états chargement, absence de résultat et erreur, ainsi qu’une pagination ou un chargement progressif adapté au prototype.
- Chaque carte mène à la fiche publique de l’annonce.

#### D4. Détail public d’annonce — `/annonces/:slug`

- Afficher photos, titre, description, prix, localisation publique, caractéristiques et disponibilité.
- Proposer un contact (appel ou WhatsApp simulé/affiché selon le choix produit), sans exposer de données non destinées au public.
- Si l’annonce est retirée ou le local n’est plus disponible, afficher un état clair et ne pas la présenter comme une offre active.

La vitrine est servie par les routes publiques `/annonces` et `/annonces/:slug` de l’application principale (`index.html`), avec chargement différé de ses pages. Elle reste séparée de `public-lite.html` et `src/public-lite/`, qui gardent le parcours Express de paiement et de vérification des reçus sous 150 Ko. Ainsi, la vitrine peut utiliser ses propres vues sans augmenter le bundle Express.

## 4. Modèles de données indicatifs

Les types définitifs doivent suivre les contrats du projet et rester isolés par espace client.

- **Plan** : `id`, `name`, `description`, `priceDisplay`, `billingPeriod`, `limits`, `features`, `status`.
- **TrialPolicy** : `durationDays`, `defaultPlanId`, `enabledFeatures`.
- **Tenant/Space** : `id`, `name`, `owner`, `planId`, `status`, `createdAt`, `trialEndsAt`, `suspendedAt`.
- **Property hierarchy** : site, zone, local, avec `tenantId`, références, statut et historique de prix.
- **Listing** : `id`, `tenantId`, `propertyId`, `title`, `description`, `publicLocation`, `price`, `photos`, `contact`, `status`, `publishedAt`, `updatedAt`.

Les annonces publiques ne renvoient que les champs explicitement destinés à la publication. Toute lecture ou modification privée doit être filtrée par espace client conformément au tenant guard.

## 5. Découpage technique suggéré

1. Définir les types et cas d’usage des offres, de la politique d’essai, des espaces, des biens et des annonces.
2. Étendre `saas-console` pour gérer les offres, la politique d’essai, la liste et le détail des espaces.
3. Construire le parcours simulé d’inscription et création automatique d’espace, en coordination avec `auth` et `app` pour les routes et le rôle.
4. Étendre `institution-setup` pour l’arborescence de biens, l’import, les réglages d’encaissement, les loyers et l’équipe.
5. Ajouter la gestion propriétaire des annonces et un contrat de lecture publique minimal.
6. Construire la vitrine et les fiches publiques sans coupler leurs composants au module privé. Valider avec le mainteneur l’emplacement d’entrée publique et son budget.
7. Préparer les dictionnaires français/wolof et les jeux de données de démonstration pour chaque vue.

Les échanges avec les autres modules passent par des contrats sous `src/core/contracts/`; aucun import direct d’un module métier vers un autre. Les vues utilisent les composants et tokens de `@shared/design-system`.

## 6. Critères d’acceptation du prototype

- L’Admin peut simuler la configuration des offres et de la durée d’essai.
- Un visiteur peut choisir une offre, renseigner ses informations et obtenir un espace de démonstration sans création manuelle par l’Admin.
- L’Admin peut retrouver cet espace, consulter son statut et simuler sa suspension/réactivation sans effacer les données.
- Le propriétaire peut créer et organiser sites, zones et locaux, simuler l’import et modifier ses réglages.
- Le propriétaire peut créer une annonce liée à un local, la prévisualiser, la publier et la retirer.
- La vitrine publique montre les annonces publiées et ses fiches n’exposent que les informations explicitement publiques.
- Les vues sont utilisables sur petit écran, accessibles au clavier, et disposent d’états vide/erreur/chargement pertinents.
- Toutes les mutations du prototype sont simulées et persistées localement selon les adaptateurs existants ; aucun paiement réel n’est effectué.

## 7. Hors périmètre de la phase prototype

- Encaissement réel des abonnements, renouvellement bancaire et facturation légale.
- Envoi réel de SMS, invitations ou messages WhatsApp.
- Backend, modération automatisée, géolocalisation précise ou publication sur des plateformes externes.
- Garantie de sécurité d’une authentification de production ou stockage réel de données bancaires.

Ces éléments pourront être raccordés lors de la phase backend, en conservant les contrats et adaptateurs du prototype.

## 8. Backlog d’issues à cocher

Traiter les issues dans l’ordre proposé. Une issue est terminée lorsque ses critères de fin sont satisfaits et que son parcours fonctionne avec les données de démonstration. Les issues marquées **coordination** nécessitent un accord avec le développeur responsable du socle, de l’authentification ou de la route publique.

### Étape 0 — Cadrage et contrats

- [x] **ISSUE-01 — Confirmer les parcours et les routes**
  Conserver `/saas/tenants` pour la liste d’espaces déjà présente, utiliser `/saas` pour le nouveau tableau de bord, garder `/app/:tenant/setup` et servir `/annonces` ainsi que `/annonces/:slug` depuis l’application principale. La vitrine ne partage pas l’entrée `public-lite.html` d’Express.
  **Terminé quand :** les routes existantes sont respectées, les nouveaux chemins sont documentés et la vitrine est séparée du bundle Express.

- [x] **ISSUE-02 — Définir les types métier et les statuts**
  Définir `SubscriptionPlan`, `TrialPolicy`, `TenantSubscription`, `SpacePriceHistoryEntry`, `Listing` et sa projection `PublicListing` dans les contrats domaine partagés. Les types existants `Tenant`, `Site`, `Zone` et `Space` restent la base des espaces et des biens.
  **Terminé quand :** les types n’ont pas de dépendance UI, les statuts sont documentés et la projection publique ne contient ni identifiant d’espace ni identifiant de local.

- [x] **ISSUE-03 — Définir les contrats et les frontières entre modules** *(coordination)*
  Publier les ports de gestion des abonnements, d’inscription autonome et de gestion/lecture publique des annonces dans `src/core/contracts/ports/`. L’inscription est un cas d’usage unique qui renvoie le propriétaire, son espace et sa souscription ; la vitrine ne reçoit que `PublicListing`, jamais le modèle privé `Listing`.
  **Terminé quand :** les contrats sont publiés dans `src/core/contracts/`, les frontières inter-modules sont explicites et les adaptateurs peuvent être branchés sans import direct entre modules métier.

- [x] **ISSUE-04 — Préparer persistance locale et jeux de démonstration**
  Ajouter les tables IndexedDB pour plans, politique d’essai, souscriptions, historique des prix et annonces ; faire évoluer le seed marker pour initialiser les nouvelles données sans effacer les anciennes ; ajouter des exemples d’offres, d’essai, d’espace disponible et d’annonce publiée/brouillon.
  **Terminé quand :** les nouveaux modèles ont des tables indexées par espace lorsque nécessaire et les seeds sont rejouables sans doublons.

### Étape 1 — Administration des offres et de l’essai

- [x] **ISSUE-05 — Afficher le tableau de bord Admin**
  Construire `/saas` avec les compteurs d’espaces par statut, les inscriptions récentes, les échéances proches et les raccourcis vers les offres et l’essai.
  **Terminé quand :** les indicateurs s’appuient sur les souscriptions locales et les états vide/chargement/erreur sont prévus.

- [x] **ISSUE-06 — Lister et gérer les offres**
  Construire `/saas/plans` avec liste des offres, formulaire de création/modification, périodes mensuelle/annuelle et statuts brouillon/publié/désactivé. Confirmer la désactivation et signaler les espaces qui utilisent encore l’offre.
  **Terminé quand :** les offres sont persistées localement, les validations de prix et quotas sont appliquées et une offre désactivée est exclue des offres actives.

- [x] **ISSUE-07 — Configurer la durée et les règles d’essai**
  Construire `/saas/settings/trial` avec activation, durée, offre de référence, fonctionnalités disponibles et aperçu de date de fin.
  **Terminé quand :** les règles sont validées et persistées dans la politique locale de la plateforme.

### Étape 2 — Inscription autonome et suivi des espaces

- [x] **ISSUE-08 — Construire le choix d’offre et le formulaire d’inscription** *(coordination auth/app)*
  Construire `/register` avec les offres actives, les informations du propriétaire et de l’espace, la langue, le type d’organisation et la durée d’essai configurée.
  **Terminé quand :** seules les offres actives sont proposées et les erreurs de nom, espace, téléphone sénégalais ou offre choisie sont affichées près du champ.

- [x] **ISSUE-09 — Simuler la création automatique de l’espace** *(coordination auth/app)*
  À la soumission, créer dans une transaction locale l’espace, le propriétaire et sa souscription d’essai/abonnement, puis ouvrir une session de démonstration et diriger vers la configuration initiale.
  **Terminé quand :** aucune création manuelle par l’Admin n’est nécessaire, le téléphone ne peut pas être inscrit deux fois et le nouvel espace apparaît dans la console Admin.

- [x] **ISSUE-10 — Lister, rechercher et filtrer les espaces Admin**
  Conserver `/saas/tenants` pour la liste des espaces, avec recherche par espace/propriétaire, filtres par statut et offre, et accès au détail.
  **Terminé quand :** un espace inscrit apparaît avec son propriétaire, son offre, ses dates et son statut ; les filtres et la recherche réduisent la liste correctement.

- [x] **ISSUE-11 — Afficher le détail et gérer le statut d’un espace**
  Construire `/saas/tenants/:tenantId` avec les informations, le propriétaire, l’abonnement, l’historique et les actions confirmées de changement d’offre, suspension et réactivation.
  **Terminé quand :** les mutations sont persistées atomiquement avec les quotas/statuts concernés, les motifs facultatifs sont historisés et aucune donnée n’est supprimée.

- [x] **ISSUE-12 — Créer le parcours de démarrage propriétaire**
  Construire `/app/:tenant/setup` avec checklist et progression vers biens, règles, encaissement et équipe. La vue de gestion des biens est accessible sur `/app/:tenant/properties`.
  **Terminé quand :** la progression reflète les biens/règles configurés, le propriétaire peut reprendre plus tard et les paiements restent signalés comme bloqués tant que les étapes requises sont incomplètes.

### Étape 3 — Configuration des biens et de l’espace

- [x] **ISSUE-13 — Construire la vue Sites → Zones → Locaux**
  Construire `/app/:tenant/properties` avec la hiérarchie des biens, les compteurs par statut, la recherche et les filtres par site/statut.
  **Terminé quand :** les données de démonstration sont présentées dans la hiérarchie et filtrables, avec des états vides explicites.

- [x] **ISSUE-14 — Créer et modifier sites, zones et locaux**
  Ajouter les formulaires et validations, archivage confirmé des éléments sans enfants actifs, validation des références locales et enregistrement de chaque changement de loyer dans l’historique.
  **Terminé quand :** les éléments créés/modifiés sont persistés sous le tenant courant, les références dupliquées sont signalées et l’historique des prix est visible sur chaque local.

- [x] **ISSUE-15 — Importer des locaux depuis CSV/Excel**
  Construire `/app/:tenant/setup/import` pour lire CSV et XLSX, associer les colonnes, choisir une zone par défaut, prévisualiser les données et repérer doublons/erreurs avant import.
  **Terminé quand :** seules les lignes valides cochées sont ajoutées, les doublons/erreurs restent exclus et un résumé indique les lignes importées/ignorées.

- [x] **ISSUE-16 — Configurer les règles de loyer et les frais**
  Construire `/app/:tenant/settings/rent` avec jour d’échéance, délai de tolérance, frais Mobile Money et aperçu dynamique du loyer, des frais et du total.
  **Terminé quand :** les plages sont validées, le calcul change immédiatement et les règles sont persistées dans l’espace courant.

- [x] **ISSUE-17 — Configurer le compte d’encaissement simulé**
  Construire `/app/:tenant/settings/payouts`, la double vérification simulée, le masquage après enregistrement et la checklist. Seuls les quatre derniers chiffres sont conservés ; les paiements restent bloqués tant que le compte n’est pas vérifié et que les biens/règles ne sont pas configurés.
  **Terminé quand :** l’état incomplet/terminé est visible et les paiements de démonstration reflètent la checklist.

- [x] **ISSUE-18 — Gérer les membres de l’équipe**
  Construire `/app/:tenant/settings/team`, l’invitation simulée d’un comptable, l’activation d’accès et la révocation confirmée. Les invitations sont isolées par tenant et ne déclenchent aucun SMS ni compte de connexion réel.
  **Terminé quand :** les statuts d’invitation et les changements d’accès sont visibles après confirmation.

### Étape 4 — Annonces et vitrine publique

- [x] **ISSUE-19 — Définir le contrat de lecture publique des annonces** *(coordination route publique)*
  Brancher `PublicListingPort` à un adaptateur public dédié qui ne projette que les champs autorisés, filtre les annonces non publiées et les espaces suspendus, et déclare `/annonces` dans l’application principale sans ajouter de dépendance à Express.
  **Terminé quand :** la vitrine peut lire des annonces publiées sans importer l’interface privée ni exposer les données du locataire.

- [ ] **ISSUE-20 — Lister et filtrer les annonces du propriétaire**  
  Construire `/owner/listings` avec statuts brouillon/publiée/retirée, filtres et actions.  
  **Terminé quand :** les actions sont limitées aux annonces de l’espace courant et les statuts sont lisibles.

- [ ] **ISSUE-21 — Créer, modifier et prévisualiser une annonce**  
  Construire les formulaires avec association à un local, contenu, localisation publique, prix, contact et photos.  
  **Terminé quand :** le propriétaire peut enregistrer un brouillon et visualiser le rendu public sans publier.

- [ ] **ISSUE-22 — Publier et retirer une annonce**  
  Ajouter les règles de validation et les transitions brouillon → publiée → retirée.  
  **Terminé quand :** une annonce publiée apparaît dans la vitrine et une annonce retirée n’y apparaît plus.

- [ ] **ISSUE-23 — Construire la vitrine publique des annonces**  
  Construire `/annonces` avec cartes, recherche, filtres et états vide/chargement/erreur.  
  **Terminé quand :** seules les annonces publiées sont visibles et les filtres fonctionnent avec les données de démo.

- [ ] **ISSUE-24 — Construire la fiche publique d’annonce**  
  Construire `/annonces/:slug` avec photos, description, prix, localisation publique, disponibilité et contact.  
  **Terminé quand :** une annonce retirée ou indisponible ne se présente pas comme une offre active et aucune donnée privée n’est rendue.

### Étape 5 — Finition et préparation de l’intégration

- [ ] **ISSUE-25 — Compléter les textes français et wolof**  
  Ajouter les dictionnaires pour toutes les vues et erreurs utilisateur de ce périmètre.  
  **Terminé quand :** aucun texte métier de ces vues n’est codé en dur hors des dictionnaires.

- [ ] **ISSUE-26 — Harmoniser les vues avec le design system**  
  Utiliser les composants et tokens de `@shared/design-system`, vérifier mobile, clavier, focus, contraste et tailles tactiles.  
  **Terminé quand :** les écrans respectent les règles d’interface de `ARCHITECTURE.md` et les états principaux sont représentés.

- [ ] **ISSUE-27 — Préparer la revue d’intégration**  
  Résumer les routes, contrats, adaptateurs, données de démo et décisions à transmettre au mainteneur.  
  **Terminé quand :** les changements du périmètre peuvent être intégrés sans import inter-module direct et les points de coordination sont documentés.

## 9. Ordre de livraison conseillé

Pour une démonstration de bout en bout, viser d’abord **ISSUE-01 à ISSUE-12** (offres → inscription → espace créé → console Admin), puis **ISSUE-13 à ISSUE-18** (configuration propriétaire), et enfin **ISSUE-19 à ISSUE-24** (publication → vitrine). Les issues de finition **ISSUE-25 à ISSUE-27** accompagnent l’intégration. Les cases restent à cocher au fur et à mesure du développement.
