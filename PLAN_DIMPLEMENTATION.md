# Plan d’implémentation — Backoffice d’administration SamaPlace

**Responsable : Amacodou Ndiaye**  
**Périmètre :** interface d’administration de la plateforme SamaPlace.  
**Module principal :** `src/modules/saas-console/` et contrats partagés nécessaires sous `src/core/contracts/`.

Ce plan décrit un backoffice moderne, centré sur le pilotage, la configuration et l’administration de la plateforme. Il doit permettre à un administrateur de trouver rapidement une information utile, comprendre l’évolution de l’activité et prendre une décision à partir de données lisibles. Le prototype peut s’appuyer sur les adaptateurs et données de démonstration existants ; aucun paiement réel ni backend de production n’est présumé en phase prototype.

## 1. Objectif

Construire un espace d’administration unique qui réunit :

- un tableau de bord de pilotage avec indicateurs, graphiques, comparaisons temporelles et alertes ;
- la configuration centralisée de l’offre commerciale et des règles de la plateforme : abonnements, réductions, codes promotionnels, paiements et paramètres dynamiques ;
- l’administration des comptes, des clients et des accès ;
- la consultation des événements et journaux d’activité pour comprendre les actions réalisées.

L’information importante doit être accessible en peu d’actions. Les vues doivent présenter les chiffres avec leur période, leur unité, leur provenance et leur comparaison, et proposer un accès direct aux listes ou détails qui permettent de les expliquer.

## 2. Périmètre et utilisateurs

### Administrateur de la plateforme

Seul rôle couvert par ce plan. Il pilote la performance globale, configure les règles commerciales et opérationnelles, administre les comptes clients et les autorisations, et consulte les traces d’activité selon ses permissions.

### Hors périmètre

- Espace propriétaire et configuration métier des biens, locaux, loyers ou équipes des propriétaires.
- Inscription ou parcours de configuration destiné aux propriétaires.
- Création, gestion ou publication d’annonces par les propriétaires.
- Vitrine publique, recherche d’annonces et fiches publiques.
- Refonte des espaces clients eux-mêmes. Le backoffice peut consulter leur état et gérer leur compte au niveau plateforme, sans devenir leur interface métier.

## 3. Navigation et organisation de l’espace

Prévoir une navigation persistante, compacte et compréhensible, organisée autour de ces sections :

1. **Vue d’ensemble** — `/saas`
2. **Clients** — `/saas/clients` et `/saas/clients/:clientId`
3. **Abonnements** — `/saas/subscriptions` et `/saas/plans`
4. **Promotions** — `/saas/promotions` et `/saas/coupons`
5. **Paiements** — `/saas/payments` et `/saas/settings/payments`
6. **Comptes et accès** — `/saas/accounts`, `/saas/roles`, `/saas/permissions`
7. **Journaux** — `/saas/audit-logs`
8. **Paramètres de plateforme** — `/saas/settings`

Les chemins sont une proposition à aligner sur le routeur existant. Les pages partagent une recherche globale ou des accès rapides quand cela facilite les tâches fréquentes. Les filtres, périodes et actions importantes restent visibles sans encombrer la navigation.

### Routes d’administration déjà en place

- `/saas` — vue d’ensemble et indicateurs de la plateforme.
- `/saas/tenants` et `/saas/tenants/:tenantId` — liste, recherche et détail des clients.
- `/saas/subscriptions` et `/saas/plans` — liste globale des abonnements, catalogue et configuration des offres.
- `/saas/promotions` — promotions et codes promotionnels.
- `/saas/payments` et `/saas/settings/payments` — transactions de démonstration et règles de paiement.
- `/saas/accounts`, `/saas/roles` et `/saas/permissions` — comptes opérateurs, rôles et référentiel des permissions.
- `/saas/audit-logs` — explorateur de journaux en lecture seule.
- `/saas/settings` et `/saas/settings/trial` — paramètres dynamiques de plateforme et période d’essai.

Les liens de navigation non autorisés pour l’opérateur ne doivent pas être exposés comme actifs.

## 4. Vues et fonctionnalités

### A. Tableau de bord de pilotage — `/saas`

- Afficher les KPI de la période choisie : chiffre d’affaires, clients actifs, nouveaux clients, abonnements actifs, renouvellements, résiliations et taux de renouvellement.
- Comparer chaque indicateur à la période précédente équivalente et, si les données le permettent, à la même période de l’année précédente. Montrer la variation en valeur et en pourcentage.
- Proposer les périodes courantes (7 jours, 30 jours, mois, trimestre, année) et une plage personnalisée ; indiquer clairement le fuseau horaire et la date de dernière mise à jour.
- Visualiser l’évolution du chiffre d’affaires, des clients et des abonnements avec des graphiques adaptés, légendes, unités et infobulles accessibles.
- Présenter les abonnements/offres les plus souscrits, leur part du total, les tendances de souscription et les échéances à venir.
- Afficher des alertes exploitables : baisse inhabituelle, paiements échoués, renouvellements à risque, offre proche d’une limite ou promotion qui arrive à expiration, lorsque ces données existent.
- Permettre d’ouvrir la liste filtrée correspondant à un KPI, une alerte ou un segment de graphique.
- Inclure des états de chargement, absence de données, erreur et données incomplètes ; ne jamais présenter une absence comme un chiffre nul sans l’indiquer.

### B. Clients et abonnements — `/saas/clients`, `/saas/clients/:clientId`, `/saas/subscriptions`

- Rechercher les clients par nom, identifiant, téléphone ou courriel, puis filtrer par statut, offre, période d’inscription et état de paiement.
- Afficher les informations utiles au support : date de création, statut du compte, abonnement courant, historique des changements, paiements/règlements associés et activité récente autorisée.
- Ouvrir une fiche client avec une chronologie synthétique et des actions d’administration soumises aux permissions.
- Lister les abonnements avec offre, montant, cycle, statut, prochaine échéance et client associé ; filtrer et trier les résultats.
- Permettre les actions plateforme prévues par les règles métier (par exemple suspendre/réactiver un compte ou ajuster un abonnement), avec confirmation, motif et journalisation.
- Afficher clairement les conséquences d’une action et ne supprimer aucune donnée par une action de suspension.

### C. Catalogue et règles d’abonnement — `/saas/plans`, `/saas/subscriptions`

- Créer et modifier les offres : nom, description, prix, devise, périodicité, limites, fonctionnalités incluses et disponibilité.
- Gérer les statuts brouillon, actif et archivé ; confirmer avant désactivation et signaler les abonnements concernés.
- Configurer la durée d’essai, l’offre de référence, les conditions d’éligibilité et les fonctionnalités accessibles pendant l’essai.
- Définir les règles de renouvellement, de changement d’offre, de prorata ou de période de grâce si elles sont supportées par les contrats existants.
- Afficher un aperçu des changements avant leur enregistrement et leur date d’entrée en vigueur.

### D. Réductions et codes promotionnels — `/saas/promotions`, `/saas/coupons`

- Créer des réductions à montant fixe ou en pourcentage, avec période de validité, durée d’application et conditions d’éligibilité.
- Créer des codes promotionnels avec unicité, nombre maximal d’utilisations, limite par client, dates d’activation et offres concernées.
- Lister les promotions avec statut, dates, utilisations, clients concernés et valeur accordée.
- Prévisualiser le calcul d’un prix après réduction et valider les combinaisons incompatibles.
- Activer, mettre en pause ou clôturer une promotion avec confirmation et historique de modification.

### E. Paiements — `/saas/payments`, `/saas/settings/payments`

- Consulter les transactions avec statut, montant, devise, date, client, abonnement et moyen de paiement lorsque disponible.
- Filtrer les paiements réussis, en attente, échoués, remboursés ou contestés ; accéder à une vue de détail et à leur historique.
- Configurer les moyens de paiement activés, les paramètres d’intégration disponibles, les frais, les règles de remboursement et les notifications liées au paiement.
- Distinguer les données simulées des opérations réelles ; toute action financière réelle nécessite un parcours explicite et traçable lorsqu’elle existera.
- Ne pas exposer de données de paiement sensibles dans les listes, journaux ou exports.

### F. Comptes, rôles et permissions — `/saas/accounts`, `/saas/roles`, `/saas/permissions`

- Rechercher et administrer les comptes d’administration : identité, statut, rôle, dernière activité et méthode d’accès selon les données disponibles.
- Créer/modifier des rôles à partir de permissions explicites, avec aperçu des capacités accordées.
- Présenter les permissions par domaine fonctionnel (pilotage, clients, abonnements, promotions, paiements, comptes, journaux, paramètres).
- Appliquer le principe du moindre privilège et empêcher qu’un administrateur retire sa dernière permission d’administration ou se verrouille hors du système.
- Confirmer et journaliser les changements de rôle, désactivations et réactivations de compte.
- Les contrôles d’accès doivent être appliqués par les cas d’usage/guards et pas seulement en masquant des boutons dans l’interface.

### G. Journaux d’activité — `/saas/audit-logs`

- Afficher une chronologie filtrable par période, acteur, type d’action, domaine, cible et résultat.
- Enregistrer les actions sensibles : connexion pertinente, changement de configuration, modification d’offre ou promotion, action sur un client, changement de rôle/permission et opération liée à un paiement.
- Pour chaque événement, présenter acteur, action, date, cible, résultat et motif éventuel ; fournir un détail lisible des champs modifiés sans enregistrer de secrets.
- Prévoir pagination et conservation cohérente avec la politique de la plateforme ; toute exportation doit respecter les permissions.
- Les journaux sont consultables mais non modifiables depuis le backoffice.

### H. Paramètres dynamiques de plateforme — `/saas/settings`

- Administrer les paramètres modifiables sans déploiement : devise et formats d’affichage, coordonnées et identité de plateforme, règles d’essai, notifications, options disponibles et valeurs par défaut.
- Regrouper les réglages par thème avec recherche, description, valeur courante et date de modification.
- Valider types, plages et dépendances ; afficher un aperçu et demander confirmation pour les paramètres à fort impact.
- Enregistrer l’auteur, l’ancienne et la nouvelle valeur dans le journal d’audit, en excluant les secrets.
- Les clés et secrets d’intégration ne doivent pas être révélés après saisie ; leur stockage de production relève du backend sécurisé.

## 5. Principes de données et d’indicateurs

- Chaque KPI définit son nom, sa formule, son unité, sa période, son fuseau horaire, sa source et sa règle d’inclusion/exclusion.
- Le chiffre d’affaires doit distinguer clairement montants facturés, encaissés, remboursés et en attente. Ne pas les agréger sous un libellé ambigu.
- Les comparaisons utilisent des périodes équivalentes et signalent les périodes partielles ou les données manquantes.
- Les graphiques et tableaux proviennent d’un même jeu de données cohérent ; cliquer sur un segment ouvre une liste qui explique le total.
- Les contrats domaine restent sans dépendance UI. Les vues consomment les ports de `src/core/contracts/` et les adaptateurs configurés par le projet.
- Les données de démonstration doivent couvrir plusieurs mois, différents statuts et cas limites afin de rendre les comparaisons utiles.

### Définitions des KPI (ISSUE-03)

- **Convention temporelle :** utiliser `Africa/Dakar` comme fuseau par défaut et stocker les instants en ISO 8601. Toutes les périodes sont semi-ouvertes `[début, fin)` : l’instant de début est inclus et celui de fin exclu. Les intervalles personnalisés suivent la même règle.
- **Comparaison :** comparer par défaut à l’intervalle immédiatement précédent de même durée. Pour une période en cours, comparer la partie écoulée à la même durée précédente et afficher le caractère partiel. Un taux de variation est indisponible si la valeur précédente vaut zéro ; ne pas afficher l’infini ni fabriquer un pourcentage.
- **Facturé :** somme des montants dus dont la date d’émission tombe dans la période. **Encaissé brut :** somme des transactions `SUCCEEDED` selon `settledAt`. **Remboursé :** somme des remboursements selon `refundedAt`. **Encaissé net :** encaissé brut moins remboursements. Les transactions `PENDING` sont affichées à part ; `FAILED` et `DISPUTED` ne sont pas des encaissements. Devise de calcul XOF, affichage FCFA.
- **Clients actifs :** nombre de comptes client au statut actif à la date `asOf` ; **nouveaux clients :** comptes dont `createdAt` tombe dans l’intervalle. Ces métriques décrivent les comptes et ne sont pas déduites de l’état d’abonnement.
- **Abonnements actifs :** souscriptions actives à `asOf` dont `startsAt <= asOf` et dont `endsAt` est nul ou postérieur à `asOf`. Les essais sont comptés séparément. **Offres populaires :** répartition des souscriptions actives par offre à `asOf` ; afficher les essais séparément si la vue les inclut.
- **Renouvellements et résiliations :** compter les événements métier horodatés dans l’intervalle, une fois chacun. Un état courant seul ne permet pas de reconstruire ces événements historiques ; tant que leur source n’existe pas, la valeur doit être indisponible ou partielle, jamais zéro par défaut.
- **Disponibilité :** `AVAILABLE` indique une mesure complète, `PARTIAL` une couverture incomplète et `UNAVAILABLE` l’absence de source fiable. Une valeur nulle signifie inconnue/indisponible ; zéro signifie une mesure disponible sans occurrence. Propager cette distinction aux KPI, séries et comparaisons.

### Contrats et ports d’administration (ISSUE-02)

Les contrats de domaine sont regroupés dans `src/core/contracts/domain-types/` et les ports dans `src/core/contracts/ports/`. Les adaptateurs sont à raccorder dans les issues de réalisation ; la présence d’un port ne signifie pas qu’une source réelle existe.

| Vue / domaine | Contrat réutilisé ou port dédié | État |
|---|---|---|
| Clients | `TenantPort` | Port existant réutilisé |
| Offres, essais, souscriptions | `SubscriptionAdminPort` | Port existant réutilisé |
| Pilotage et graphiques | `PlatformAnalyticsPort` | Port défini ; adapter dans les issues dashboard |
| Promotions et codes | `PlatformPromotionAdminPort` | Port défini ; adapter dans ISSUE-10 |
| Transactions et règles de paiement plateforme | `PlatformPaymentAdminPort` | Port défini ; adapter dans ISSUE-11/12 |
| Comptes administrateurs | `PlatformAccountAdminPort` | Port défini ; adapter dans ISSUE-13 |
| Rôles, permissions, affectations | `PlatformAccessControlPort` | Port défini ; adapter dans ISSUE-14 |
| Paramètres dynamiques | `PlatformSettingsPort` | Port défini ; adapter dans ISSUE-15 |
| Audit plateforme | `PlatformAuditPort` | Port append-only défini ; adapter dans ISSUE-16/17 |

Les unions de statuts et la disponibilité des métriques sont définies avec les modèles associés. Le modèle de paiement plateforme est une projection sans secret de fournisseur ; `PaymentPort` reste réservé aux paiements métier tenant-scoped. Les clients et souscriptions administrés conservent ainsi leurs contrats déjà existants.

## 6. Découpage technique suggéré

1. Inventorier les routes, contrats, adaptateurs et vues d’administration déjà présentes ; conserver les éléments réutilisables et retirer de ce périmètre les parcours propriétaires et annonces.
2. Définir les contrats d’indicateurs, clients, abonnements, promotions, paiements, comptes, rôles, permissions, paramètres et événements d’audit.
3. Mettre en place la navigation du backoffice et ses contrôles d’accès par permission.
4. Construire les vues d’administration et de configuration avec des états cohérents et des composants partagés.
5. Alimenter le tableau de bord par des agrégations réutilisables et des données de démonstration couvrant plusieurs périodes.
6. Ajouter la journalisation des mutations administratives et les vues de consultation des journaux.
7. Harmoniser les vues avec `@shared/design-system`, les conventions d’architecture et les dictionnaires de langue existants.

Les échanges entre modules passent par les contrats sous `src/core/contracts/`. Les vues utilisent les composants et tokens de `@shared/design-system`.

## 7. Critères d’acceptation

- L’administrateur retrouve rapidement le chiffre d’affaires, le nombre de clients, les abonnements actifs et les offres les plus demandées.
- Les KPI peuvent être filtrés par période et comparés à une période précédente équivalente ; formule, unité et fraîcheur des données sont compréhensibles.
- Les graphiques, tableaux et alertes permettent d’ouvrir les données détaillées qui composent leurs résultats.
- Les offres, essais, réductions, codes promotionnels, paiements et paramètres dynamiques peuvent être consultés et configurés selon les règles définies.
- Les comptes clients et administrateurs, rôles et permissions peuvent être administrés avec des validations, confirmations et protections contre le verrouillage.
- Les actions sensibles sont consignées et consultables dans des journaux filtrables, sans secret ni donnée de paiement sensible.
- Les permissions sont appliquées aux actions et aux données, pas seulement à l’affichage de l’interface.
- Les pages sont utilisables sur petit écran et au clavier, avec états de chargement, vide, erreur et données indisponibles adaptés.
- Le prototype n’effectue aucune opération financière réelle ; les données et mutations simulées sont identifiées comme telles.

## 8. Hors périmètre prototype

- Traitement de paiements, remboursements ou versements réels.
- Garanties de sécurité de production, gestion réelle des secrets ou conformité comptable/juridique.
- Interface métier des propriétaires, configuration de leurs biens et équipe, annonces et vitrine publique.
- Collecte de données analytiques non présentes dans les contrats ou adaptateurs actuels.

Ces sujets pourront être raccordés ultérieurement aux contrats et services sécurisés appropriés.

## 9. Backlog d’issues

Les cases reflètent l’avancement de ce plan révisé. Les éléments marqués terminés dans l’ancien plan ne sont pas automatiquement considérés terminés ici lorsque le besoin a changé ou s’est élargi.

### Étape 0 — Cadrage du backoffice

- [x] **ISSUE-01 — Cartographier et recentrer le périmètre Admin**
  Relever les routes et fonctionnalités existantes de la console, puis documenter celles qui restent dans le backoffice.  
  **Terminé quand :** les routes existantes sont distinguées des routes planifiées, la navigation Admin est définie et les parcours propriétaire/vitrine restent explicitement hors du périmètre Admin.

- [x] **ISSUE-02 — Définir les contrats d’administration**
  Définir les contrats sans dépendance UI pour KPI, clients, souscriptions, promotions, paiements, comptes, rôles, permissions, paramètres et audit.  
  **Terminé quand :** chaque vue prévue dispose d’un port/adaptateur identifié et les statuts métier sont documentés.

- [x] **ISSUE-03 — Définir les formules et périodes des KPI**
  Documenter les définitions de chiffre d’affaires, clients, souscriptions, renouvellements, résiliations et comparaisons.  
  **Terminé quand :** unités, périodes, fuseau, règles d’inclusion et états de données manquantes sont spécifiés.

### Étape 1 — Pilotage et analyse

- [x] **ISSUE-04 — Construire le tableau de bord exécutif**
  Présenter les KPI principaux, périodes, comparaisons, fraîcheur des données et états de page.  
  **Terminé quand :** l’administrateur peut comprendre la performance globale et la variation de chaque indicateur.

- [x] **ISSUE-05 — Ajouter graphiques et analyses d’abonnement**
  Visualiser l’évolution du chiffre d’affaires, des clients et souscriptions, ainsi que les offres les plus sollicitées.  
  **Terminé quand :** légendes, unités, infobulles et filtres de période sont disponibles et lisibles.

- [x] **ISSUE-06 — Relier les indicateurs aux données détaillées**  
  Les indicateurs d’abonnements et d’essais ainsi que les segments d’état du tableau de bord ouvrent la liste clients avec le statut correspondant. La page accepte aussi le filtre d’offre (`planId`) dans l’URL pour les analyses par offre.  
  **Terminé quand :** l’utilisateur peut retrouver les enregistrements qui expliquent un chiffre agrégé.

- [x] **ISSUE-07 — Préparer les données de démonstration analytiques**
  Fournir plusieurs périodes et des scénarios de hausse, baisse, échec et échéance.  
  **Terminé quand :** les comparaisons montrent des tendances cohérentes et les données simulées sont identifiées.

### Étape 2 — Clients, abonnements et revenus

- [x] **ISSUE-08 — Administrer les clients**  
  Recherche, filtres par statut et offre, liste et fiche client disponibles. Suspension/réactivation confirmée, motif obligatoire pour suspendre, données conservées et historique de souscription consultable.  
  **Terminé quand :** les actions sont confirmées, motivées si nécessaire et journalisées.

- [x] **ISSUE-09 — Gérer les abonnements et le catalogue d’offres**  
  Le catalogue valide les prix et limites, gère les statuts et la période d’essai. Un aperçu confirmé présente les valeurs avant enregistrement et précise l’impact sur les souscriptions existantes ; l’archivage et le changement d’offre affichent aussi leurs conséquences.  
  **Terminé quand :** les validations, aperçus et conséquences sur les clients existants sont visibles.

- [x] **ISSUE-10 — Gérer réductions et codes promotionnels**  
  Créer, modifier, activer et clôturer des promotions avec conditions et limites d’utilisation.  
  **Terminé quand :** le calcul de prix remisé est prévisualisé et les usages sont consultables.

- [x] **ISSUE-11 — Consulter les paiements**  
  Construire la liste filtrable et le détail des transactions disponibles.  
  **Terminé quand :** statuts, montants, devise et liens client/abonnement sont présentés sans données sensibles.

- [x] **ISSUE-12 — Configurer les règles de paiement**  
  Gérer les options et paramètres supportés par le prototype.  
  **Terminé quand :** les réglages sont validés, leur état simulé/réel est explicite et les changements sensibles sont audités.

### Étape 3 — Comptes et contrôle d’accès

- [x] **ISSUE-13 — Administrer les comptes de plateforme**  
  Lister, rechercher, activer/désactiver les comptes et consulter leur activité utile.  
  **Terminé quand :** les actions respectent les autorisations et sont consignées.

- [x] **ISSUE-14 — Gérer les rôles et permissions**  
  Créer des rôles, associer des permissions par domaine et appliquer les guards associés.  
  **Terminé quand :** les permissions limitent réellement les cas d’usage et aucun administrateur ne peut supprimer le dernier accès d’administration.

### Étape 4 — Configuration dynamique et audit

- [x] **ISSUE-15 — Construire les paramètres dynamiques**  
  Regrouper les réglages de plateforme, valider les valeurs et présenter un aperçu avant sauvegarde.  
  **Terminé quand :** l’auteur et la date des changements sont enregistrés et les valeurs sensibles restent masquées.

- [x] **ISSUE-16 — Enregistrer les événements d’audit**  
  Journaliser les mutations administratives sensibles avec acteur, cible, date, résultat et motif.  
  **Terminé quand :** les secrets et données sensibles sont exclus et les événements ne peuvent pas être modifiés depuis l’interface.

- [x] **ISSUE-17 — Construire l’explorateur de journaux**  
  Ajouter recherche, filtres, pagination et détail d’événement.  
  **Terminé quand :** un administrateur autorisé peut retracer les actions selon les filtres disponibles.

### Étape 5 — Finition et intégration

- [x] **ISSUE-18 — Harmoniser navigation, accessibilité et états**  
  Aligner les pages sur le design system et assurer clavier, focus, contraste, adaptation mobile et états d’interface.  
  **Terminé quand :** les parcours principaux sont cohérents et utilisables dans les tailles d’écran visées.

- [x] **ISSUE-19 — Préparer la revue d’intégration Admin**  
  Documenter routes, contrats, adaptateurs, données de démonstration, permissions et décisions de configuration.  
  **Terminé quand :** le périmètre d’administration est relisible et prêt à être raccordé aux services disponibles.

### Étape 6 — Correctifs et mise en conformité (audit du backoffice)

Les incohérences ci-dessous ont été relevées lors de l’audit du code existant par rapport aux sections 3 à 7 du présent plan et doivent être corrigées une à une :

- [x] **ISSUE-20 — Corriger le câblage de `savePlan` et les erreurs TypeScript bloquantes**  
  Exposer `savePlan` dans `useSaasTenants.ts` (crash runtime actuel sur `SaasPlansPage`), corriger les erreurs TS du backoffice (`SaasPaymentSettingsPage`, `SaasRolesPage`, `SaasPaymentsPage`, `SaasPromotionsPage`, `SaasConsolePage`, `local-payment-admin.adapter.ts`, `AppShell.tsx`) ainsi que les erreurs bloquantes hors module (`seed-loader/index.ts`, `SpacesImportPage.tsx`).  
  **Terminé quand :** `npm run typecheck` et `npm run build` réussissent sans erreur et la création/édition/désactivation d’offre fonctionne.

- [x] **ISSUE-21 — Raccorder `PlatformAnalyticsPort` et aligner les KPI du tableau de bord (`/saas`)**  
  Implémenter un adaptateur `PlatformAnalyticsPort` consommé par `SaasConsolePage`, ajouter les périodes `7j`, `30j`, `mois`, `trimestre`, `année` et plage personnalisée, afficher le fuseau `Africa/Dakar` et la date de mise à jour, distinguer facturé / encaissé brut / remboursé / encaissé net / en attente, calculer renouvellements, résiliations, taux de renouvellement et comparaison N-1 avec `AVAILABLE`/`PARTIAL`/`UNAVAILABLE` (`null` vs `0`), compléter les alertes exploitables et activer le drill-down depuis les graphiques et offres populaires (`?planId=...`).  
  **Terminé quand :** tous les KPI, périodes, alertes et liens vers les listes filtrées respectent les définitions de la section 5.

- [x] **ISSUE-22 — Ajouter la route et la vue globale des abonnements (`/saas/subscriptions`)**  
  Créer la page dédiée listant les abonnements (offre, montant, cycle, statut, prochaine échéance, client associé) avec filtres, tri et actions confirmées, puis l’enregistrer dans `AppRouter.tsx`, `saasConsoleManifest` et `AppShell.tsx`.  
  **Terminé quand :** `/saas/subscriptions` est accessible depuis la navigation et reliée aux fiches clients et offres.

- [x] **ISSUE-23 — Compléter les filtres et actions sur les clients (`/saas/tenants`, `/saas/tenants/:tenantId`)**  
  Ajouter les filtres par période d’inscription et état de paiement sur `SaasTenantsPage`, afficher les paiements associés et la gestion des modules activés (`updateModules`) sur `SaasTenantDetailPage`, exposer le démarrage d’une session support lecture seule (`startSupportSession`), imposer le motif de suspension dans `LocalTenantAdapter` et afficher date d’effet/conséquences lors d’un changement d’offre.  
  **Terminé quand :** toutes les opérations clients prévues en section 4.B sont accessibles, validées dans l’adaptateur et tracées.

- [x] **ISSUE-24 — Permettre l’invitation d’administrateurs et appliquer le RBAC en lecture et navigation**  
  Ajouter l’invitation/création de comptes admin dans `PlatformAccountAdminPort`, `LocalPlatformAccountAdapter` et `SaasAccountsPage`, afficher les rôles attribués sur la liste des comptes, appliquer `assertPlatformPermission` sur les méthodes de lecture (`list*`/`get*`), filtrer `ADMIN_NAV_GROUPS` dans `AppShell.tsx` selon les permissions actives et ajouter une recherche globale/accès rapide.  
  **Terminé quand :** un opérateur ne voit et ne lit que ce que ses rôles autorisent et peut inviter un nouvel administrateur.

- [ ] **ISSUE-25 — Compléter les règles d’offres, promotions et paiements**  
  Ajouter date d’entrée en vigueur et règles de renouvellement/prorata dans l’aperçu des offres (`SaasPlansPage`), traduire les statuts des codes promo, afficher les clients concernés et valider les combinaisons incompatibles (`SaasPromotionsPage`), ajouter pagination et liens client/abonnement dans `SaasPaymentsPage`, et intégrer règles de remboursement et notifications dans `SaasPaymentSettingsPage`.  
  **Terminé quand :** les écrans d’offres, promotions et paiements couvrent toutes les règles décrites aux sections 4.C, 4.D et 4.E.

- [ ] **ISSUE-26 — Unifier les paramètres dynamiques et corriger le détail des journaux d’audit**  
  Synchroniser `security.trialDurationDays` avec `TrialPolicy` (`/saas/settings/trial`), exploiter `billing.currencyCode` et `billing.timezone` dans les vues admin, ajouter la couverture `INTEGRATIONS` (`secretConfigured`), corriger `LocalPlatformAuditAdapter.mapEvent` pour afficher `reason` et `result` des événements `auditService.append`, et ajouter l’export des journaux soumis aux permissions.  
  **Terminé quand :** les paramètres sont cohérents et effectifs, et les motifs/résultats et exports d’audit fonctionnent.

- [ ] **ISSUE-27 — Compléter l’i18n (`fr`/`wo`), le lint et les tests automatisés du backoffice**  
  Compléter `src/modules/saas-console/i18n/dictionaries.ts` et traduire les libellés du backoffice pour le basculement `fr`/`wo`, configurer ESLint pour `npm run lint`, et ajouter des tests unitaires et d’intégration couvrant RBAC, anti-verrouillage, calculs KPI, promotions et masquage d’audit.  
  **Terminé quand :** le backoffice supporte `fr`/`wo` et `npm run typecheck`, `npm run lint`, `npm run build` et les tests passent.

## 10. Ordre de livraison conseillé

Commencer par le cadrage et les définitions des indicateurs (ISSUE-01 à ISSUE-03), puis livrer le tableau de bord et l’analyse (ISSUE-04 à ISSUE-07). Enchaîner avec les clients, abonnements, promotions et paiements (ISSUE-08 à ISSUE-12), puis les comptes et accès (ISSUE-13 à ISSUE-14). Terminer par les paramètres dynamiques, l’audit et l’intégration (ISSUE-15 à ISSUE-19), puis dérouler les correctifs et mises en conformité un à un (ISSUE-20 à ISSUE-27) en commençant impérativement par `ISSUE-20` pour restaurer la compilation.

## 11. Revue d’intégration du backoffice (prototype L1)

Cette section reprend et centralise la revue d’intégration technique du backoffice SaaS du prototype L1. Les routes sont protégées dans `src/app/Router/AppRouter.tsx` ; les adaptateurs locaux servent les pages tant que les services de production ne sont pas raccordés.

### Routes et permissions plateforme

Toutes les routes `/saas` exigent une session `SAMAPLACE_ADMIN` et le garde historique `tenant:manage`. Elles vérifient aussi une permission plateforme depuis les rôles actifs de l’opérateur.

| Route | Permission plateforme | Vue |
| --- | --- | --- |
| `/saas` | `dashboard:read` | Tableau de bord |
| `/saas/tenants` | `clients:read` | Liste et filtres clients |
| `/saas/tenants/:tenantId` | `clients:manage` | Fiche, suspension, réactivation, changement d’offre |
| `/saas/subscriptions` | `subscriptions:read` | Liste globale, filtres, tri et ajustements d’abonnement |
| `/saas/plans` | `subscriptions:manage` | Catalogue et période d’essai |
| `/saas/promotions` | `promotions:manage` | Promotions, codes et aperçu de remise |
| `/saas/payments` | `payments:read` | Transactions de démonstration |
| `/saas/settings/payments` | `payments:manage` | Moyens activés, frais et délai de grâce |
| `/saas/accounts` | `accounts:manage` | Comptes opérateurs et statut |
| `/saas/roles` | `roles:manage` | Rôles et affectations |
| `/saas/permissions` | `roles:read` | Référentiel des permissions |
| `/saas/settings` | `settings:manage` | Paramètres de plateforme |
| `/saas/settings/trial` | `settings:manage` | Politique d’essai |
| `/saas/audit-logs` | `audit:read` | Journal filtrable en lecture seule |

Le rôle protégé `role_system_admin` est créé à l’initialisation des contrôles d’accès et reçoit toutes les permissions déclarées dans `src/core/domain-engines/platform-rbac/index.ts`. Les commandes sensibles vérifient également leur permission dans l’adaptateur (les lectures et le filtrage du menu sont à compléter dans `ISSUE-24`). Les règles bloquent la désactivation de son propre compte et la suppression du dernier accès d’administration.

### Ports et adaptateurs

Les contrats sont définis dans `src/core/contracts/ports/index.ts` : `PlatformAnalyticsPort`, `PlatformPromotionAdminPort`, `PlatformPaymentAdminPort`, `PlatformAccountAdminPort`, `PlatformAccessControlPort`, `PlatformSettingsPort` et `PlatformAuditPort`.

Les implémentations locales vivent dans `src/modules/saas-console/infrastructure/` et sont exposées par `application/useSaasTenants.ts`. Elles doivent être remplacées par des adaptateurs HTTP quand les API de plateforme seront disponibles.

### Stockage du prototype

- IndexedDB (`SamaPlaceL1DB`) contient les promotions et codes (schéma v5), comptes opérateurs (v6), rôles (v7) et journaux append-only partagés.
- Les préférences de paiement et paramètres plateforme non secrets sont conservés dans `localStorage`, propres au navigateur.
- Le tableau de bord conserve ses agrégats mensuels simulés. La liste de paiements est générée à partir des clients de démonstration ; elle ne décrit aucun encaissement réel.
- Les compteurs d’utilisation des promotions sont consultables et leurs plafonds validés. Aucun tunnel d’abonnement réel ne consomme encore ces codes.
- La période d’essai existante reste enregistrée dans IndexedDB avec le catalogue de plans.

### Sécurité et audit

Les résumés d’audit plateforme masquent les propriétés dont le nom indique un secret, mot de passe, jeton, OTP ou numéro de compte/carte. Aucun champ de secret d’intégration n’est proposé dans le prototype. Le stockage des clés d’intégration et l’exécution des paiements relèvent d’un backend sécurisé.

Les événements de connexion administrateur, changements de compte, de rôle, de plan, de promotion et de paramètres sont écrits via le journal append-only. Les événements ne peuvent pas être modifiés depuis le backoffice.

### Raccordement aux services (Lot L2)

Avant le passage en production, les adaptateurs locaux devront être remplacés, les rôles et comptes devront être chargés depuis une source serveur faisant autorité, et toutes les commandes devront être autorisées côté serveur. Les paiements, remboursements, notifications et calculs d’usage de code promotionnel ne sont pas des opérations réelles dans ce prototype.
