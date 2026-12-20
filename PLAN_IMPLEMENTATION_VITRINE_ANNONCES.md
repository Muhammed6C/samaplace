# Plan d’implémentation — Vitrine publique et annonces

**Responsable :** Mbaye Babacar Diagne  
**Projet :** SamaPlace — MVP V3 (décembre 2026)  
**Module principal :** `src/modules/public-listings/`  
**Périmètre :** vitrine publique, consultation des annonces et publication/gestion des annonces côté Propriétaire.

> Ce document décrit exclusivement le périmètre confié à Mbaye Babacar Diagne. Il complète le `PLAN_DIMPLEMENTATION.md` général sans reprendre les responsabilités des autres développeurs. Le prototype est une application Frontend React : les données sont simulées et persistées localement. Aucun backend ni paiement réel n’est introduit dans cette phase.

---

## 1. Objectif du périmètre

Permettre à toute personne de découvrir les locaux disponibles sur SamaPlace sans créer de compte, de rechercher des annonces, de consulter leur détail et de contacter leur propriétaire. Permettre également à chaque Propriétaire de créer, prévisualiser, publier et gérer les annonces liées à ses propres locaux disponibles.

La Vitrine doit être simple, responsive, accessible et disponible en français et en wolof. Elle doit présenter uniquement des annonces publiées et ne jamais exposer les informations privées du propriétaire, de son espace ou de ses occupants.

## 2. Acteurs et responsabilités

### 2.1 Visiteur public

- Accéder à la Vitrine sans authentification.
- Consulter les annonces publiées.
- Rechercher et filtrer les annonces par ville, type de local et prix.
- Consulter la fiche détaillée d’une annonce.
- Contacter le propriétaire par appel ou WhatsApp, selon le moyen choisi pour l’annonce.
- Consulter les pages « Comment ça marche » et « Contact ».
- Basculer instantanément entre le français et le wolof.
- Envoyer une demande d’ouverture d’espace SamaPlace.

### 2.2 Propriétaire

- Accéder à la gestion de ses annonces depuis son espace.
- Créer une annonce uniquement à partir d’un local disponible qui lui appartient.
- Ajouter des photos ; leur réduction/compression est effectuée côté client.
- Enregistrer une annonce en brouillon ou la publier.
- Modifier, prévisualiser, mettre en pause ou retirer ses annonces.
- Ne consulter et ne modifier que les annonces rattachées à son espace.

### 2.3 Administrateur SaaS et autres acteurs

La modération administrative et la gestion des espaces relèvent des autres périmètres. Notre module applique les informations de statut fournies par les contrats partagés : une annonce rattachée à un espace suspendu ne doit pas être présentée publiquement. Nous ne développons pas l’interface d’administration ni les fonctionnalités de gestion des locaux.

## 3. Fonctionnalités et priorités — MVP V3

| Réf. | Fonctionnalité | Priorité | Résultat attendu |
|---|---|---|---|
| VIT-01 | Publication d’une annonce depuis un local disponible | Essentielle | Formulaire, photos compressées, titre, prix, description, lieu, brouillon ou publication |
| VIT-02 | Accueil de la Vitrine | Essentielle | Présentation de SamaPlace, trois étapes, annonces récentes et appel à l’action |
| VIT-03 | Catalogue des annonces | Essentielle | Liste publique, recherche et filtres par ville, type de local et prix |
| VIT-04 | Détail d’une annonce | Essentielle | Galerie, prix, lieu, description, caractéristiques et contact |
| VIT-05 | Navigation de la Vitrine | Essentielle | Accueil, Annonces, Comment ça marche, Contact, Se connecter et Créer mon compte |
| VIT-06 | Gestion des annonces du Propriétaire | Importante | Liste, modification, mise en pause/retrait et statut des annonces |
| VIT-07 | Bascule français / wolof | Importante | Changement de langue immédiat sur toutes les vues du périmètre |
| VIT-08 | Demande d’ouverture d’espace | Importante | Formulaire court : nom, numéro de téléphone et activité |

Les priorités et le contenu fonctionnel de cette section suivent la feuille de route MVP V3. Les textes définitifs de présentation de la Vitrine et le contenu wolof seront soumis à validation de l’équipe.

## 4. Routes et navigation

Les routes doivent respecter l’architecture applicative existante et être enregistrées dans le routeur principal.

| Route | Accès | Vue |
|---|---|---|
| `/` | Public | Accueil de la Vitrine |
| `/annonces` | Public | Catalogue et filtres |
| `/annonces/:slug` | Public | Détail public d’une annonce |
| `/comment-ca-marche` | Public | Explication du fonctionnement en trois étapes |
| `/contact` | Public | Informations et formulaire de contact/demande d’ouverture |
| `/app/:tenant/listings` | Propriétaire authentifié | Liste et gestion de ses annonces |
| `/app/:tenant/listings/new` | Propriétaire authentifié | Création d’une annonce |
| `/app/:tenant/listings/:listingId/edit` | Propriétaire authentifié | Modification d’une annonce |

**Décision de cohérence :** les routes privées de gestion des annonces utilisent le préfixe `/app/:tenant`, conformément aux parcours du propriétaire et aux User Stories du projet. Le chemin `/owner/listings` cité dans une version antérieure du plan général n’est pas retenu pour ce périmètre.

La Vitrine publique est intégrée à l’application principale (`index.html`) avec chargement différé de ses vues. Elle ne doit pas être déplacée dans `public-lite.html` ou `src/public-lite/`, qui sont réservés au parcours Express de paiement et de vérification des reçus.

Les liens « Se connecter » et « Créer mon compte » pointent vers les parcours d’authentification/inscription fournis par l’équipe responsable. Nous ne réimplémentons pas ces parcours.

## 5. Règles de gestion

### 5.1 Éligibilité d’un local à la publication

- Une nouvelle annonce doit obligatoirement être associée à un local du Propriétaire courant.
- Le local doit être au statut `AVAILABLE` au moment de la création et de la publication.
- Un local occupé, en maintenance ou archivé ne peut pas être utilisé pour publier une nouvelle annonce.
- Le module ne crée, ne modifie et n’archive jamais les locaux : il consomme les données et contrats du module responsable des biens.

### 5.2 Cycle de vie d’une annonce

- `DRAFT` : annonce enregistrée mais non visible dans la Vitrine.
- `PUBLISHED` : annonce visible publiquement si l’espace associé est actif et si le local reste disponible.
- `WITHDRAWN` : annonce retirée de la Vitrine ; elle reste consultable dans l’espace du Propriétaire selon les règles de gestion.
- Une annonce publiée doit pouvoir être mise en pause ou retirée. La traduction technique de « mise en pause » (statut existant ou transition dédiée) sera arrêtée après vérification des contrats partagés ; aucun nouveau statut ne sera ajouté sans accord.
- Si le local devient occupé ou indisponible, l’annonce ne doit plus être présentée comme une offre active. Le retrait/invalidation automatique doit être déclenché par un mécanisme convenu avec le module des biens, sans couplage direct entre modules.

### 5.3 Visibilité et confidentialité

- La Vitrine ne retourne que les annonces `PUBLISHED`.
- Les annonces d’un espace suspendu ne sont pas visibles.
- La projection publique ne contient que les champs explicitement autorisés : aucun identifiant de locataire/espace, donnée privée, information d’encaissement ou donnée interne du local.
- La localisation affichée est la localisation publique renseignée pour l’annonce ; l’adresse exacte n’est pas exposée par défaut.
- Le contact public est celui explicitement configuré pour l’annonce.

### 5.4 Photos et contact

- Accepter les formats d’image définis par les contraintes du navigateur et les composants partagés.
- Afficher un aperçu avant enregistrement, permettre la suppression et l’organisation des photos.
- Compresser/redimensionner les photos côté client avant persistance, en réutilisant un utilitaire partagé s’il existe.
- Le bouton d’appel utilise le numéro public configuré ; le bouton WhatsApp ouvre une conversation vers ce numéro. Aucun message n’est envoyé automatiquement.

### 5.5 Recherche et filtres

- Recherche textuelle sur les champs publics pertinents.
- Filtres : ville, type de local et prix (bornes minimale et maximale si le modèle le permet).
- Les filtres doivent pouvoir être combinés et réinitialisés.
- Les résultats sont triés par date de publication décroissante, sauf décision produit différente.

## 6. État initial du code et points de départ

L’analyse de l’archive du projet transmise le 20 décembre 2026 a identifié les éléments suivants. Ils devront être revérifiés dans la branche de travail actuelle avant toute modification, car l’archive peut ne pas contenir les derniers changements des collaborateurs.

| Élément | État observé dans l’archive | Action prévue |
|---|---|---|
| `src/modules/public-listings/application/usePublicListings.ts` | Hook de lecture publique existant | Étendre/compléter les cas d’usage sans contourner les ports |
| `src/modules/public-listings/infrastructure/local-public-listing.adapter.ts` | Adaptateur public existant, filtre les annonces publiées et les espaces actifs, projette `PublicListing` | Vérifier et tester les règles, notamment l’indisponibilité du local |
| `src/modules/public-listings/manifest.ts` | Déclare `/annonces` et `/annonces/:slug` | Aligner le manifeste avec les routes réellement retenues |
| `Listing` et `PublicListing` | Modèles présents dans `src/core/contracts/domain-types/` | Les réutiliser ; éviter les doublons de modèles |
| `ListingManagementPort` | Contrat présent dans `src/core/contracts/ports/` | Le brancher à un adaptateur local de gestion, après vérification de l’API exacte |
| `PublicListingPort` | Contrat présent et déjà consommé par l’adaptateur public | Le conserver comme frontière de lecture publique |
| IndexedDB `listings` | Table déjà déclarée dans le schéma Dexie | Réutiliser la table ; aucune migration ne sera ajoutée sans besoin démontré |
| `appPorts.publicListings` | Adaptateur public déjà injecté dans le conteneur DI | Étudier l’ajout du port de gestion dans le conteneur, en coordination avec le mainteneur |
| `AppRouter.tsx` | Les routes publiques ne semblaient pas encore enregistrées dans le routeur | Ajouter les routes publiques et privées en coordination avec le responsable du routeur |
| UI du module | Pas de vues UI complètes de Vitrine/gestion repérées | Créer les pages et composants dans le module `public-listings` |

## 7. Organisation technique cible

Le module reste organisé selon les couches définies dans `ARCHITECTURE.md` :

```text
src/modules/public-listings/
├── domain/
│   ├── ...                 # règles métier propres aux annonces
│   └── ...
├── application/
│   ├── ...                 # cas d’usage et hooks
│   └── ...
├── infrastructure/
│   ├── ...                 # adaptateurs IndexedDB et médias locaux
│   └── ...
├── ui/
│   ├── public/             # accueil, catalogue, détail, contact
│   ├── owner/              # liste, formulaire, prévisualisation
│   └── components/         # composants propres au module
├── i18n/
│   ├── fr.ts
│   └── wo.ts
└── manifest.ts
```

Cette arborescence est indicative : avant de créer un fichier, vérifier les conventions réelles et les composants déjà présents dans le dépôt.

Principes obligatoires :

- Respecter l’architecture hexagonale et les contrats de `src/core/contracts/`.
- Ne pas importer directement les composants, services ou modèles internes d’un autre module métier.
- Passer par les ports partagés et le conteneur de dépendances.
- Réutiliser `@shared/design-system` et ses tokens ; ne pas recréer les composants communs.
- Centraliser les textes métier dans les dictionnaires français et wolof.
- Garder les vues publiques légères et chargées à la demande.
- Préserver le cloisonnement par `tenant` pour toute opération privée.
- Ne pas modifier le module des locaux, l’authentification ou la console Admin dans le cadre de ce travail ; demander une coordination lorsqu’un contrat ou une route partagée doit évoluer.

## 8. Dépendances et coordination inter-développeurs

| Dépendance | Équipe concernée | Besoin pour notre périmètre | Limite de responsabilité |
|---|---|---|---|
| Liste des locaux disponibles et statut d’occupation | Abdourahmane Ba / Bara Thiam — Propriétaire | Lire les locaux du tenant courant et vérifier leur disponibilité | Nous ne développons pas la gestion des locaux |
| Authentification, rôle et tenant courant | Bara Thiam / responsable Auth | Protéger les routes privées et identifier le propriétaire courant | Nous ne développons pas l’authentification |
| Routes et shell applicatif | Responsable du socle applicatif | Enregistrer les routes et intégrer la navigation publique | Toute modification partagée doit être coordonnée |
| Statut d’un espace | Amacodou Ndiaye — Admin SaaS | Exclure les annonces d’espaces suspendus | Nous ne développons pas la suspension d’espace |
| Design system | Équipe / mainteneur du design system | Réutiliser les composants et tokens existants | Pas de duplication de composants partagés |

Tout besoin d’évolution d’un contrat partagé doit être documenté et validé avec son responsable avant implémentation.

## 9. Découpage de l’implémentation

### Étape 0 — Vérification et cadrage technique

- [ ] Récupérer et confirmer la dernière version de la branche de travail (non vérifiable depuis l’état du dépôt consulté).
- [x] Vérifier les principaux fichiers du module, les contrats, les adaptateurs, le DI et le routeur.
- [ ] Confirmer avec l’équipe le comportement « mettre en pause » et le mécanisme partagé de retrait lors d’une indisponibilité.
- [x] Identifier les composants du design system et l’utilitaire local de compression d’images.
- [x] Actualiser ce plan selon l’état constaté du dépôt.

**Livrable :** état des lieux validé et liste des éventuels contrats à faire évoluer.

### Étape 1 — Gestion privée des annonces

- [x] Implémenter l’adaptateur local du `ListingManagementPort`.
- [x] Brancher les opérations au conteneur DI.
- [x] Implémenter les opérations de liste, consultation, enregistrement, publication et retrait.
- [x] Appliquer le tenant du contexte d’exécution et vérifier l’appartenance/disponibilité du local dans l’adaptateur.
- [ ] Compléter la liste propriétaire : recherche présente, mais filtres dédiés par statut et aperçu manquants.
- [ ] Compléter le formulaire : création/modification et compression présentes ; validation métier dans l’adaptateur, mais aperçu et réorganisation des photos manquants.
- [ ] Ajouter la prévisualisation avant publication (non présente dans l’interface observée).

**Livrable :** le Propriétaire peut gérer ses annonces en brouillon et prévisualiser leur rendu sans qu’elles soient visibles publiquement.

### Étape 2 — Publication et règles de disponibilité

- [x] Appliquer les validations de publication dans l’adaptateur de gestion.
- [x] Exiger un local disponible appartenant au tenant courant et un espace actif lors de la publication.
- [ ] Finaliser et vérifier toutes les transitions, notamment « mettre en pause » (pas de statut/action de pause constaté).
- [ ] Définir avec le module des biens le signal ou contrat de réaction à l’indisponibilité (coordination non constatée).
- [x] Exclure du catalogue et du détail les annonces retirées, les locaux indisponibles/archivés et les espaces inactifs.

**Livrable :** parcours complet création → brouillon → publication → retrait, avec respect de la disponibilité du local.

### Étape 3 — Catalogue public et fiche annonce

- [x] Enregistrer `/annonces` et `/annonces/:slug` dans le routeur principal avec chargement différé.
- [ ] Compléter le catalogue : cartes, recherche, filtres combinables, tri et états présents ; le budget ne propose que des plafonds, sans borne minimale, et la synchronisation URL n’est pas maintenue après modification des filtres.
- [ ] Compléter la fiche avec une véritable galerie (l’interface observée affiche uniquement la première photo).
- [x] Ajouter les actions d’appel et WhatsApp à partir du contact public de l’annonce.
- [x] Projeter explicitement les champs publics et exclure les annonces non publiables du catalogue et du détail.

**Livrable :** un visiteur non connecté peut trouver une annonce, consulter sa fiche et contacter le propriétaire.

### Étape 4 — Accueil, navigation et demande d’ouverture

- [x] Construire l’accueil et sa promesse produit.
- [x] Présenter les trois étapes « Comment ça marche ».
- [x] Afficher les annonces récentes et les appels à l’action.
- [ ] Finaliser les vues dédiées : les sections « Comment ça marche » et « Contact » existent comme ancres de l’accueil, mais les routes `/comment-ca-marche` et `/contact` ne sont pas enregistrées.
- [ ] Rendre la demande d’ouverture effective : le formulaire actuel affiche un succès côté interface puis propose WhatsApp ; aucune persistance/transmission locale de la demande n’est constatée, et l’activité n’est pas recueillie comme champ dédié.
- [x] Relier « Se connecter » et « Créer mon compte » aux routes `/login` et `/register` existantes.

**Livrable :** Vitrine navigable de bout en bout avec formulaire de demande d’ouverture.

### Étape 5 — Français, wolof, responsive et accessibilité

- [x] Ajouter les dictionnaires français et wolof du module pour les vues présentes.
- [x] Utiliser la bascule globale de langue, immédiate et persistée via les préférences locales.
- [ ] Vérifier visuellement les vues sur mobile, tablette et ordinateur (non validé dans cette analyse ; le serveur local partagé ne répondait pas).
- [ ] Réaliser une vérification d’accessibilité complète : labels et quelques attributs ARIA existent, mais les tests clavier, focus, contrastes et zones tactiles ne sont pas documentés.
- [ ] Harmoniser toutes les vues avec le design system (la gestion propriétaire l’utilise, mais les pages publiques reposent largement sur des styles locaux).

**Livrable :** toutes les vues du périmètre sont utilisables dans les deux langues et sur les formats d’écran cibles.

### Étape 6 — Tests et intégration

- [ ] Ajouter/exécuter des tests des règles métier et transitions (aucun script `test` ni test dédié au module n’a été trouvé).
- [ ] Ajouter/exécuter des tests d’isolation par tenant.
- [ ] Ajouter/exécuter des tests de projection publique et d’exclusion des données non publiables.
- [ ] Tester recherche, filtres, contacts et compression d’images.
- [ ] Tester les parcours complets propriétaire et visiteur.
- [x] Vérifier l’enregistrement des routes principales et leur chargement différé ; aucun lien direct vers `public-lite` n’a été relevé dans ce module.
- [ ] Documenter/valider les contrats partagés et les points de coordination avec les équipes concernées.

**Livrable :** module prêt pour revue et intégration dans le prototype global.

## 10. Backlog de travail

Les cases sont cochées uniquement après implémentation et vérification dans le dépôt de travail. Les identifiants ISSUE-20 à ISSUE-27 reprennent la continuité du plan général ; les sous-tâches détaillent notre périmètre conformément à la V3.

**État du dépôt analysé le 20 décembre 2026 :** les huit tickets ci-dessous sont partiellement réalisés, mais aucun ne satisfait encore tous ses critères de fin. Les cases de ticket restent donc décochées ; les sous-étapes vérifiées sont cochées à la section 9. L’analyse a porté sur le code présent, sans exécution des tests/builds ni validation visuelle complète.

### Étape A — Gestion des annonces côté Propriétaire

- [ ] **ISSUE-20 — Lister et gérer les annonces du Propriétaire**  
  Construire `/app/:tenant/listings` : liste, recherche, filtres, statuts, modification, prévisualisation, mise en pause/retrait.  
  **État : partiel.** Liste, recherche, modification et retrait sont présents ; restent notamment le filtre par statut, la prévisualisation et la mise en pause. L’adaptateur cloisonne les lectures/écritures par tenant.
  **Terminé quand :** le Propriétaire ne voit et ne modifie que les annonces de son espace ; les actions et statuts sont cohérents.

- [ ] **ISSUE-21 — Créer, modifier et prévisualiser une annonce**  
  Construire les formulaires de création et de modification, l’association à un local disponible, les champs publics, les photos et la prévisualisation.  
  **État : partiel.** Création/modification, brouillon, choix d’un local disponible et compression côté client sont présents ; l’aperçu avant publication et la réorganisation des photos restent à faire.
  **Terminé quand :** une annonce peut être enregistrée en brouillon, modifiée et prévisualisée ; les photos sont optimisées côté client.

- [ ] **ISSUE-22 — Publier, mettre en pause et retirer une annonce**  
  Appliquer les validations et transitions de statut ; empêcher la publication si le local n’est pas disponible ; coordonner le retrait automatique avec le module des biens.  
  **État : partiel.** Publication et retrait avec contrôles d’éligibilité sont présents, et la lecture publique exclut les locaux indisponibles ; l’action de pause et la coordination d’un mécanisme automatique partagé ne sont pas établies.
  **Terminé quand :** seules les annonces valides et publiées sont visibles dans la Vitrine ; une annonce retirée ou indisponible n’est plus présentée comme active.

### Étape B — Vitrine publique

- [ ] **ISSUE-23 — Construire l’accueil de la Vitrine et la navigation**  
  Construire l’accueil, les trois étapes de fonctionnement, les annonces récentes, les liens de navigation et les appels à l’action.  
  **État : partiel.** L’accueil, les trois étapes, les annonces récentes, la navigation et les liens Auth sont présents ; les destinations « Contact » et « Comment ça marche » sont des ancres de l’accueil, pas les routes prévues.
  **Terminé quand :** le visiteur comprend la proposition SamaPlace et accède facilement au catalogue, au contact et aux parcours Auth.

- [ ] **ISSUE-24 — Construire le catalogue et la recherche d’annonces**  
  Construire `/annonces` avec cartes, recherche textuelle et filtres par ville, type de local et prix.  
  **État : partiel.** Catalogue, recherche, filtres combinables, tri et états d’interface sont présents ; le prix est filtré par plafond uniquement, et les paramètres URL ne suivent pas les changements de filtres.
  **Terminé quand :** les filtres combinés fonctionnent et seuls les résultats publiables sont affichés, avec états vide/chargement/erreur.

- [ ] **ISSUE-25 — Construire la fiche publique d’annonce et les contacts**  
  Construire `/annonces/:slug` avec galerie, prix, lieu, description, caractéristiques, disponibilité, appel et WhatsApp.  
  **État : partiel.** Détail et contacts sont présents, et l’adaptateur filtre les annonces non publiables ; la fiche affiche actuellement une seule photo plutôt qu’une galerie.
  **Terminé quand :** la fiche n’expose que les champs publics et ne présente pas une annonce retirée ou indisponible comme active.

### Étape C — Compléments V3 et finition

- [ ] **ISSUE-26 — Ajouter le français, le wolof et la demande d’ouverture d’espace**  
  Compléter les dictionnaires, la bascule instantanée et le formulaire nom/téléphone/activité.  
  **État : partiel.** Dictionnaires FR/WO et bascule persistée sont présents ; le formulaire n’enregistre pas la demande, ne recueille pas l’activité comme champ dédié et affiche un succès avant toute transmission.
  **Terminé quand :** toutes les vues sont traduites et la demande est validée puis enregistrée dans le mécanisme local convenu.

- [ ] **ISSUE-27 — Vérifier l’accessibilité, le responsive et préparer l’intégration**  
  Harmoniser avec le design system, tester les parcours et documenter routes, contrats, adaptateurs et dépendances.  
  **État : partiel.** Routes lazy et adaptateurs/ports sont présents ; restent la vérification responsive et accessibilité, les tests fonctionnels, et la coordination/documentation des décisions partagées.
  **Terminé quand :** le périmètre passe les tests fonctionnels ciblés et peut être intégré sans dépendance directe à un autre module métier.

## 11. Critères d’acceptation globaux

Le périmètre est considéré comme livré lorsque :

- Le visiteur accède à la Vitrine sans compte.
- L’accueil présente clairement SamaPlace, les trois étapes et des annonces récentes.
- Le catalogue permet la recherche et les filtres par ville, type de local et prix.
- La fiche d’annonce affiche les informations publiques et permet le contact par appel ou WhatsApp.
- Le Propriétaire peut créer une annonce liée à un local disponible, enregistrer un brouillon, prévisualiser, publier, modifier et retirer/mettre en pause ses annonces.
- Les photos sont réduites/compressées côté client.
- Une annonce liée à un local occupé ou indisponible n’est pas présentée comme active ; le retrait automatique est coordonné avec le module responsable du local.
- Les annonces d’un espace suspendu ou non actif ne sont pas exposées.
- Aucune donnée privée de l’espace, du local ou des occupants n’est publiée.
- La navigation et toutes les vues du périmètre sont disponibles en français et en wolof.
- Le formulaire de demande d’ouverture d’espace recueille le nom, le numéro et l’activité.
- Les vues sont responsive, accessibles au clavier et disposent d’états vide, chargement et erreur.
- Les données et actions restent simulées et persistées localement ; aucun backend ni paiement réel n’est ajouté.

## 12. Hors périmètre

- Développement du module de gestion des locaux, sites et zones.
- Développement de l’authentification, de l’inscription des comptes et de la gestion des rôles.
- Développement de la console Administrateur SaaS et de la modération administrative.
- Développement d’un backend, d’une API distante ou d’un service de stockage cloud.
- Paiement réel, abonnement payant, encaissement ou transfert Mobile Money.
- Envoi réel de SMS ou de messages WhatsApp ; le contact ouvre l’application ou le composeur du visiteur.
- Gestion de contrats de location ou d’un espace Occupant.
- Géolocalisation précise et diffusion automatique des annonces sur des plateformes externes.

Toute évolution de ces limites devra faire l’objet d’une décision collective et d’une mise à jour de la feuille de route.

## 13. Décisions à faire valider avec l’équipe

- [ ] Confirmer le mécanisme partagé qui signale qu’un local passe de disponible à occupé/indisponible.
- [ ] Confirmer le comportement exact de « mettre en pause » : statut dédié ou retrait de la publication.
- [ ] Confirmer les règles de localisation publique et le niveau de précision autorisé.
- [ ] Valider les textes de l’accueil, les trois étapes et la page Contact.
- [ ] Valider les libellés wolof et la terminologie produit.
- [ ] Confirmer le chemin de destination des liens « Se connecter » et « Créer mon compte ».
- [ ] Confirmer le mécanisme local de réception des demandes d’ouverture d’espace et le responsable de leur traitement.

---

**Fin du plan d’implémentation — Vitrine publique et annonces | SamaPlace MVP V3**
