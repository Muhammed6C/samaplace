# SamaPlace — Plan de Travail de l'Équipe MVP (Dev 1 à Dev 6)
 
| Rubrique | Information |
| :--- | :--- |
| **Nom du projet** | SamaPlace (Application Web React de gestion des loyers) |
| **Objectif actuel** | Phase 1 : Prototype complet sans serveur (données enregistrées dans le navigateur) |
| **Les 3 utilisateurs du MVP** | 1. Administrateur SaaS · 2. Propriétaire de local · 3. Occupant (Locataire) |
| **Autres interfaces** | Vitrine publique (accueil + annonces) · Authentification et inscription · Pages Express publiques |
| **Mainteneur de la branche `main`** | Seydina Muhammed CISSE |
| **Périmètre** | Répartition des tâches de Dev 1 à Dev 6 |
 
---
 
## 1. C'est quoi SamaPlace en 3 phrases ?
 
SamaPlace est une application qui aide les propriétaires de marchés, d'immeubles ou de locaux au Sénégal à gérer leurs locaux, publier leurs annonces et encaisser les loyers facilement.
Les occupants rejoignent l'espace de leur propriétaire avec un **code d'invitation**, reçoivent des notifications de rappel et paient directement par téléphone (**Wave, Orange Money, Free Money**) avec un reçu immédiat vérifiable par QR Code.
Dans cette **Phase 1**, tout fonctionne uniquement sur l'interface React en simulant les paiements, les SMS et la base de données dans le navigateur.
 
---
 
## 2. Les Règles d'Or pour tout le monde
 
*   **Design inspiré de Wave :** Écrans simples, gros boutons faciles à cliquer, montants en gros chiffres (`60 000 F`), et jamais d'icône sans texte à côté.
*   **Ne pas toucher aux dossiers des autres :** Chacun travaille uniquement dans ses propres dossiers pour éviter les conflits de code.
*   **Réutiliser ce qui existe déjà :** Utiliser les boutons, badges de prix et composants déjà créés dans `src/shared/` au lieu d'en recréer de nouveaux.
*   **Tout en Français et Wolof :** Chaque texte affiché à l'écran doit avoir sa traduction dans le fichier de langue du module.
 
### Règles du produit (MVP)
 
*   **Pas de solde pour l'Occupant :** SamaPlace n'est pas un Mobile Money. L'occupant voit son loyer du mois, sa date limite et son statut (*à venir*, *à payer*, *en retard*, *payé*), jamais un solde.
*   **Pas de contrat de location pour l'instant :** Le Propriétaire attribue simplement un local à un occupant.
*   **Code d'invitation :** Le Propriétaire génère un code pour son espace et le partage à ses occupants, comme un lien d'invitation. Un occupant peut saisir plusieurs codes de propriétaires différents : il a alors plusieurs espaces avec un seul compte, et les loyers, reçus et signalements restent séparés par espace.
*   **Priorités :** **[Essentiel]** = indispensable au MVP · **[Important]** = attendu juste après · **[Bonus]** = si le temps le permet, sinon reporté. **[Nouveau]** = ajouté dans la dernière version.
 
---
 
## 3. Qui fait quoi ? (Répartition de Dev 1 à Dev 6)
 
> Les interfaces **Propriétaire** (Dev 1 et Dev 6) et **Occupant** (Dev 3 et Dev 4) sont partagées en binôme. Les dossiers ci-dessous sont proposés pour le nouveau découpage : à valider avant d'ouvrir les branches.
 
### Dev 1 — Abdourahmane BA — Interface Propriétaire (Biens, Loyers) & Composants de base
**Tes dossiers :** `src/core/`, `src/shared/`, `src/app/`, `src/data/`, `src/modules/owner-properties/`
**Binôme :** Dev 6 (Interface Propriétaire)
 
**Ce que tu dois créer :**
1. **[Essentiel] Boîte à outils visuelle FR / Wolof (Tous les écrans) :** Préparer les boutons, formulaires, tableaux, cartes et la barre de navigation lisibles en plein soleil, adaptés aux petits téléphones, avec traduction instantanée Français / Wolof.
2. **[Essentiel] Organisation des biens (Propriétaire) :** Organiser les locaux par **Site → Zone → Local** (boutique, bureau, logement) avec leur état (*Disponible*, *Occupé*, *En travaux*) et l'historique des prix.
3. **[Essentiel] Règles de loyer et frais (Propriétaire) :** Choisir le jour de paiement, le délai de retard autorisé, les frais Mobile Money et tester un exemple avant d'enregistrer.
4. **[Essentiel] Génération des loyers (Propriétaire) :** Créer automatiquement les loyers du mois sans doublon à partir du loyer du local, avec une réduction ou une pénalité possible si on écrit pourquoi.
5. **[Essentiel] Liste des retards (Propriétaire) :** Regrouper les loyers en retard par occupant et par durée (`0-7 jours`, `8-30 jours`, `+30 jours`), en tenant compte des paiements en cours de vérification, avec la possibilité d'enregistrer un paiement en plusieurs fois.
6. **[Important] Compte de réception d'argent (Propriétaire) :** Enregistrer le compte qui reçoit les loyers avec une double sécurité (deuxième confirmation), et bloquer les paiements tant que la configuration n'est pas terminée.
7. **[Bonus] Importation par fichier (Propriétaire) :** Importer une liste de locaux depuis un fichier Excel/CSV avec un aperçu qui montre les doublons et les erreurs avant de valider.
8. **[Bonus] Journal de sécurité et Sauvegarde (Propriétaire) :** Afficher l'historique de toutes les modifications de l'espace et permettre de télécharger/restaurer les données en 1 clic.
 
> **En résumé :** Tu construis les briques visuelles dont les 5 autres développeurs ont besoin et tu donnes au Propriétaire tout ce qu'il faut pour enregistrer ses locaux, fixer ses règles et suivre ses loyers.
 
---
 
### Dev 2 — Amacodou NDIAYE — Interface Administrateur SaaS
**Tes dossiers :** `src/modules/saas-console/`
 
**Ce que tu dois créer :**
1. **[Essentiel] Création d'un espace client (Administrateur SaaS) :** Créer un espace privé pour un nouveau Propriétaire de local et lui envoyer un lien d'invitation temporaire.
2. **[Essentiel] Contrôle total des espaces (Administrateur SaaS) :** Consulter, modifier, suspendre, réactiver ou archiver n'importe quel espace, sans jamais effacer ses données.
3. **[Essentiel] Gestion des abonnements (Administrateur SaaS) :** Définir les formules, suivre l'abonnement de chaque client (échéance, statut) et le modifier, le prolonger ou l'interrompre.
4. **[Essentiel] [Nouveau] Gains de la plateforme (Administrateur SaaS) :** Afficher les totaux des revenus issus des abonnements, par période, par formule et par client.
5. **[Essentiel] [Nouveau] Traçabilité complète du système (Administrateur SaaS) :** Journal non modifiable de toutes les actions (qui, quoi, quand, dans quel espace), filtrable et consultable.
6. **[Important] Contrôle des utilisateurs et des annonces (Administrateur SaaS) :** Voir tous les comptes (Propriétaires, Occupants), bloquer un compte et retirer une annonce non conforme.
7. **[Important] Vue d'ensemble de la plateforme (Administrateur SaaS) :** Afficher les chiffres clés : espaces actifs, locaux, occupants, annonces publiées, abonnements à renouveler.
8. **[Bonus] Aide technique temporaire (Administrateur SaaS & Propriétaire) :** L'Administrateur demande un accès temporaire ; le Propriétaire accepte ou refuse avec un bouton, et l'accès se coupe automatiquement à la fin du temps prévu.
 
> **En résumé :** Tu donnes à l'Administrateur le contrôle complet de la plateforme, la traçabilité de tout ce qui s'y passe et le total de ses gains d'abonnements.
 
---
 
### Dev 3 — Papa Aly NDIAYE — Interface Occupant (Accès, Loyer & Notifications)
**Tes dossiers :** `src/modules/occupant-portal/`
**Binôme :** Dev 4 (Interface Occupant)
 
**Ce que tu dois créer :**
1. **[Essentiel] [Nouveau] Rejoindre un espace avec un code d'invitation (Occupant) :** Saisir le code reçu du Propriétaire pour être rattaché à son espace ; un code invalide ou expiré affiche un message calme qui dit quoi faire.
2. **[Essentiel] [Nouveau] Plusieurs espaces, un seul compte (Occupant) :** Ajouter d'autres codes de propriétaires différents et changer d'espace depuis l'accueil, avec des loyers, reçus et signalements séparés par espace.
3. **[Essentiel] Accueil et loyer à payer (Occupant) :** Afficher le loyer du mois en gros chiffres avec sa date limite et son statut, le détail du local et un message clair sur l'utilisation des données personnelles. Aucun solde.
4. **[Essentiel] [Nouveau] Notifications de rappel de paiement (Occupant) :** Envoyer une notification 5 jours avant l'échéance, puis des rappels d'impayé tant que le loyer n'est pas payé ; arrêt dès le paiement ou dès qu'une réclamation est en cours.
5. **[Important] Signaler un problème avec photo (Occupant) :** Un formulaire simple sur téléphone pour signaler une panne, avec réduction automatique du poids de la photo, puis suivi jusqu'à « réglé » ou réouverture de la demande.
6. **[Important] Réclamer un paiement non affiché (Occupant) :** Un formulaire spécial pour envoyer la référence d'un transfert Mobile Money débité mais non affiché (sans jamais demander le code secret).
7. **[Bonus] Fonctionnement sans internet (Occupant) :** Permettre d'enregistrer un signalement même sans connexion, avec envoi automatique dès que le réseau revient.
 
> **En résumé :** Tu donnes à l'Occupant un espace clair pour rejoindre ses espaces, voir son loyer, recevoir ses rappels et signaler un problème.
 
---
 
### Dev 4 — Seydina Muhammed CISSE — Interface Occupant (Paiements, Reçus QR & Lien Express)
**Tes dossiers :** `src/modules/payments-receipts/`, `src/public-lite/`
**Binôme :** Dev 3 (Interface Occupant) · **Mainteneur de `main`**
 
**Ce que tu dois créer :**
1. **[Essentiel] Paiement Mobile Money (Occupant) :** Payer tout ou partie du loyer avec **Wave, Orange Money ou Free Money**, en affichant clairement le loyer, les frais et le total avant de confirmer.
2. **[Essentiel] Protection contre le double paiement (Occupant) :** Empêcher qu'un double clic ne paie 2 fois, et afficher un message rassurant (*« Vérification en cours — ne pas repayer »*) si internet coupe pendant l'opération.
3. **[Essentiel] Reçus officiels avec QR Code (Occupant) :** Créer un reçu numéroté après chaque paiement réussi, téléchargeable, imprimable et envoyé par SMS.
4. **[Important] Page Express par lien SMS — moins de 150 Ko (Public) :** Une page ultra-légère qui s'ouvre quand on clique sur un lien SMS pour payer son loyer en 3 clics, sans créer de compte.
5. **[Bonus] Vérification publique de reçu — moins de 150 Ko (Public) :** Une page ouverte à tous permettant de vérifier qu'un reçu est vrai grâce à son numéro ou son QR Code, sans montrer les infos privées de l'occupant.
 
> **En résumé :** Tu rends le paiement aussi simple et sûr que Wave, même avec une mauvaise connexion ou sans compte.
 
---
 
### Dev 5 — Mbaye Babacar DIAGNE — Vitrine publique & Annonces
**Tes dossiers :** `src/modules/showcase/`, `src/modules/listings/`
 
**Ce que tu dois créer :**
1. **[Essentiel] [Nouveau] Publication d'une annonce (Propriétaire) :** À partir d'un local *Disponible*, publier une annonce avec titre, photos réduites automatiquement, prix, description et lieu (brouillon ou publiée).
2. **[Important] Gestion de mes annonces (Propriétaire) :** Lister, modifier, mettre en pause ou retirer ses annonces ; une annonce se retire d'elle-même quand le local devient *Occupé*.
3. **[Essentiel] Page d'accueil de la Vitrine (Public) :** Une promesse en une phrase, trois étapes « comment ça marche », les annonces récentes et un bouton principal.
4. **[Essentiel] [Nouveau] Page Annonces (Public) :** Afficher les annonces de tous les Propriétaires avec recherche et filtres (ville, type de local, prix).
5. **[Essentiel] Détail d'une annonce (Public) :** Photos, prix, lieu, description et bouton pour contacter le Propriétaire (appel ou WhatsApp).
6. **[Essentiel] Onglets essentiels et connexion (Public) :** Navigation par onglets : Accueil · Annonces · Comment ça marche · Contact, avec « Se connecter » et « Créer mon compte » toujours visibles.
7. **[Important] Version FR / Wolof (Public) :** Bascule instantanée de langue sur toute la Vitrine.
8. **[Important] Demande d'ouverture d'espace (Public) :** Un formulaire court (nom, numéro, activité) pour qu'un futur client demande l'ouverture d'un espace à l'Administrateur.
 
> **En résumé :** Tu fais vivre les annonces : le Propriétaire publie un local disponible, le visiteur le découvre sur la Vitrine et peut contacter le propriétaire ou créer son compte.
 
---
 
### Dev 6 — Mouhamadou Lamine Bara THIAM — Authentification & Interface Propriétaire (Invitations, Occupants)
**Tes dossiers :** `src/modules/auth/`, `src/modules/owner-tenants/`
**Binôme :** Dev 1 (Interface Propriétaire)
 
**Partie A — Authentification et inscription (Tous les utilisateurs) :**
1. **[Essentiel] Connexion par numéro `+221` et code SMS simulé :** Avec blocage après plusieurs erreurs pour éviter le piratage.
2. **[Essentiel] Inscription du Propriétaire :** Activer son compte et son espace grâce au lien d'invitation temporaire envoyé par l'Administrateur SaaS.
3. **[Essentiel] [Nouveau] Inscription de l'Occupant avec code :** Créer son compte (nom, numéro `+221`) puis saisir le code d'invitation du Propriétaire ; un lien peut préremplir le code.
4. **[Essentiel] Redirection selon le rôle :** Après la connexion, envoyer chacun vers son interface (Administrateur SaaS, Propriétaire de local ou Occupant, avec choix d'espace s'il en a plusieurs).
5. **[Bonus] Gestion du numéro et des appareils :** Changer son numéro de téléphone de manière sécurisée et déconnecter à distance un téléphone perdu.
 
**Partie B — Interface Propriétaire (Invitations, occupants, suivi) :**
1. **[Essentiel] [Nouveau] Code d'invitation de l'espace (Propriétaire) :** Générer un code unique pour son espace, le partager (SMS, WhatsApp), voir qui l'a utilisé, le renouveler ou le désactiver à tout moment.
2. **[Essentiel] Occupants rattachés (Propriétaire) :** Afficher la liste des occupants de l'espace avec leur fiche, vérifier automatiquement le numéro `+221` et alerter si la personne existe déjà.
3. **[Essentiel] [Nouveau] Attribution d'un local à un occupant (Propriétaire) :** Lier un occupant rattaché à un local *Disponible* (impossible d'attribuer 2 fois le même local) avec un loyer spécial possible si on écrit pourquoi.
4. **[Important] Libération du local et changement d'occupant (Propriétaire) :** Libérer un local (il redevient *Disponible*) puis l'attribuer à un nouvel occupant sans mélanger les loyers des deux personnes.
5. **[Important] Réclamations de paiement (Propriétaire) :** Vérifier la référence Mobile Money envoyée par un occupant, puis confirmer le paiement ou répondre avec une explication.
6. **[Important] Signalements et réparations (Propriétaire) :** Recevoir les signalements, classer les urgences, répondre, puis suivre jusqu'à la confirmation de l'occupant.
7. **[Important] [Nouveau] Réglage des rappels de paiement (Propriétaire) :** Activer les rappels (5 jours avant, puis impayés), choisir le message en Français ou Wolof et suivre les envois ; arrêt dès que le loyer est payé.
 
> **En résumé :** Tu construis la porte d'entrée de l'application et tu permets au Propriétaire d'inviter ses occupants avec un code, de leur attribuer un local et de répondre à leurs demandes.
 
---
 
## 4. Comment on travaille ensemble ? (Ordre des étapes)
 
| Étape | Ce qu'on fait | Règle simple |
| :--- | :--- | :--- |
| **Étape 1 : Les bases** | **Dev 1** termine les composants visuels ; **Dev 6** termine la connexion ; **Dev 2 à 5** préparent leurs écrans principaux avec les données de test. | Personne ne modifie les fichiers partagés de `src/core/` sans prévenir le groupe. |
 