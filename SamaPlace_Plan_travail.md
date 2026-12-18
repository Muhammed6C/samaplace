# SamaPlace — Plan de Travail de l'Équipe (Dev 1 à Dev 6)

| Rubrique | Information |
| :--- | :--- |
| **Nom du projet** | SamaPlace (Application Web React de gestion des loyers) |
| **Objectif actuel** | Phase 1 : Prototype complet sans serveur (données enregistrées dans le navigateur) |
| **Les 4 utilisateurs** | 1. Administrateur SaaS · 2. Propriétaire d'espace · 3. Occupant (Locataire) · 4. Comptable |
| **Périmètre** | Répartition complète des tâches de Dev 1 à Dev 6 |

---

## 1. C'est quoi SamaPlace en 3 phrases ?

SamaPlace est une application qui aide les propriétaires de marchés, d'immeubles ou de locaux au Sénégal à gérer leurs locations et encaisser les loyers facilement.
Les locataires reçoivent leurs rappels et paient directement par téléphone (**Wave, Orange Money, Free Money**) avec un reçu immédiat vérifiable par QR Code.
Dans cette **Phase 1**, tout fonctionne uniquement sur l'interface React en simulant les paiements, les SMS et la base de données dans le navigateur.

---

## 2. Les Règles d'Or pour tout le monde

*   **Design inspiré de Wave :** Écrans simples, gros boutons faciles à cliquer, montants en gros chiffres (`60 000 F`), et jamais d'icône sans texte à côté.
*   **Ne pas toucher aux dossiers des autres :** Chacun travaille uniquement dans ses propres dossiers pour éviter les conflits de code.
*   **Réutiliser ce qui existe déjà :** Utiliser les boutons, badges de prix et composants déjà créés dans `src/shared/` au lieu d'en recréer de nouveaux.
*   **Tout en Français et Wolof :** Chaque texte affiché à l'écran doit avoir sa traduction dans le fichier de langue du module.

---

## 3. Qui fait quoi ? (Répartition de Dev 1 à Dev 6)

### Dev 1 — Connexion, Sécurité & Composants de base
**Tes dossiers :** `src/core/`, `src/shared/`, `src/app/`, `src/modules/auth/`, `src/data/`

**Ce que tu dois créer :**
1. **Écran de connexion (Tous les utilisateurs) :** Se connecter avec un numéro `+221` et un code SMS simulé, avec blocage après plusieurs erreurs.
2. **Double sécurité (Propriétaire & Comptable) :** Demander une deuxième confirmation avant de modifier un compte bancaire ou un réglage important.
3. **Gestion du compte (Tous les utilisateurs) :** Changer son numéro de téléphone et déconnecter à distance un téléphone perdu.
4. **Accord d'aide technique (Propriétaire) :** Un bouton pour accepter ou refuser qu'un administrateur regarde son espace temporairement.
5. **Boîte à outils visuelle (Tous les écrans) :** Préparer les boutons, formulaires, tableaux et la barre de navigation qui marchent sur téléphone et ordinateur.
6. **Journal de sécurité et Sauvegarde (Propriétaire) :** Afficher l'historique de toutes les actions et permettre de télécharger/restaurer toutes les données en 1 clic.

> **En résumé :** Tu construis la porte d'entrée sécurisée et les briques visuelles dont les 5 autres développeurs ont besoin.

---

### Dev 2 — Gestion des Clients SaaS & Configuration des Locaux
**Tes dossiers :** `src/modules/saas-console/`, `src/modules/institution-setup/`

**Ce que tu dois créer :**
1. **Création des comptes clients (Administrateur SaaS) :** Créer un nouvel espace pour un propriétaire, générer un lien d'invitation, gérer son abonnement ou suspendre son compte sans effacer ses données.
2. **Création des biens (Propriétaire) :** Organiser les locaux par **Site → Zone → Local** (boutique, bureau, logement) avec leur état (*Libre*, *Occupé*, *En travaux*) et leur prix.
3. **Importation rapide par fichier (Propriétaire) :** Importer une liste de locaux depuis un fichier Excel/CSV avec un aperçu qui montre les erreurs avant de valider.
4. **Règles de loyer et frais (Propriétaire) :** Choisir le jour de paiement, le délai de retard autorisé, les frais Mobile Money et tester un exemple avant d'enregistrer.
5. **Compte de réception d'argent (Propriétaire) :** Enregistrer le numéro ou compte qui reçoit les loyers (avec double sécurité) et bloquer les paiements tant que ce n'est pas validé.
6. **Gestion de l'équipe (Propriétaire) :** Inviter un Comptable dans son espace ou lui retirer son accès.

> **En résumé :** Tu permets d'ouvrir de nouveaux comptes clients et tu donnes au Propriétaire tout ce qu'il faut pour enregistrer ses locaux et ses règles de loyer.

---

### Dev 3 — Contrats, Loyers Automatisés & Espace du Locataire
**Tes dossiers :** `src/modules/occupants-leases/`

**Ce que tu dois créer :**
1. **Fiches des locataires (Propriétaire) :** Enregistrer un locataire avec son numéro `+221` en vérifiant automatiquement qu'il n'est pas déjà enregistré.
2. **Création de contrat (Propriétaire) :** Lier un locataire à un local libre (impossible de louer 2 fois le même local en même temps) et autoriser un prix spécial si on écrit pourquoi.
3. **Fin de contrat et changement de locataire (Propriétaire) :** Arrêter un contrat en calculant automatiquement ce qu'il reste à payer selon les jours occupés, et passer le local à un nouveau locataire sans mélanger les dettes.
4. **Génération des loyers et Paiement en plusieurs fois (Propriétaire) :** Créer automatiquement les loyers du mois sans doublon, ajouter une réduction/pénalité justifiée, et créer un plan de paiement en plusieurs fois pour aider un locataire en retard.
5. **Espace personnel du Locataire (Occupant) :** Afficher son contrat, l'utilisation de ses données, et son solde clair (*à venir*, *à payer maintenant*, *en retard*, *déjà payé*).

> **En résumé :** Tu automatises les contrats et les loyers pour le Propriétaire, et tu donnes au Locataire un écran clair pour voir sa situation.

---

### Dev 4 — Paiements Mobile Money, Reçus QR & Lien Express
**Tes dossiers :** `src/modules/payments-receipts/`, `src/public-lite/`

**Ce que tu dois créer :**
1. **Paiement Mobile Money (Occupant) :** Payer tout ou partie du loyer avec **Wave, Orange Money ou Free Money**, en affichant clairement le loyer, les frais et le total avant de confirmer.
2. **Protection contre le double paiement (Occupant) :** Empêcher qu'un double clic ne paie 2 fois, et afficher un message rassurant (*« Vérification en cours — ne pas repayer »*) si internet coupe pendant l'opération.
3. **Reçus officiels avec QR Code (Occupant) :** Créer un reçu numéroté après chaque paiement réussi, téléchargeable, imprimable et envoyé par SMS.
4. **Page Express par lien SMS — moins de 150 Ko (Public) :** Une page ultra-légère qui s'ouvre quand on clique sur un lien SMS pour payer son loyer en 3 clics, sans créer de compte.
5. **Vérification publique de reçu (Public) :** Une page ouverte à tous permettant de vérifier qu'un reçu est vrai grâce à son numéro ou son QR Code, sans montrer les infos privées du locataire.

> **En résumé :** Tu rends le paiement aussi simple et sûr que Wave, même avec une mauvaise connexion ou sans compte.

---

### Dev 5 — Signalements de Problèmes, Relances SMS & Mode Hors-Ligne
**Tes dossiers :** `src/modules/arrears-incidents/`, `src/modules/field-agent/`

**Ce que tu dois créer :**
1. **Signaler un problème avec photo (Occupant) :** Un formulaire simple sur téléphone pour signaler une panne, avec réduction automatique du poids de la photo pour que ça passe même en 3G.
2. **Réclamer un paiement non affiché (Occupant) :** Un formulaire spécial pour envoyer la référence d'un transfert Mobile Money débité mais non affiché (sans jamais demander le code secret).
3. **Suivi des réparations (Propriétaire & Occupant) :** Permettre au Propriétaire de classer les urgences et répondre, et permettre à l'Occupant de confirmer que c'est réparé ou de rouvrir le ticket.
4. **Rappels SMS automatiques (Propriétaire & Comptable) :** Envoyer des SMS de rappel personnalisés (Français / Wolof) avant et après la date limite, et les arrêter dès que le loyer est payé.
5. **Fonctionnement sans internet (Occupant & Propriétaire) :** Permettre d'enregistrer un signalement même sans connexion internet, avec envoi automatique dès que le réseau revient.

> **En résumé :** Tu assures la communication entre locataires et propriétaires, et tu fais en sorte que l'application marche même quand internet coupe.

---

### Dev 6 — Comptabilité, Vérification des Comptes & Tableaux de Bord
**Tes dossiers :** `src/modules/analytics-reconciliation/`

**Ce que tu dois créer :**
1. **Liste des retards de paiement (Comptable & Propriétaire) :** Regrouper les loyers en retard par locataire et par durée (`0-7 jours`, `8-30 jours`, `+30 jours`), en tenant compte des paiements en cours de vérification.
2. **Vérification des relevés Mobile Money (Comptable) :** Comparer les paiements de SamaPlace avec les relevés Wave / Orange Money / Free Money pour repérer les paiements manquants ou les erreurs de montant.
3. **Correction d'erreur de paiement (Comptable & Propriétaire) :** Rattacher un paiement mal classé au bon loyer en écrivant une justification obligatoire (avec accord du Propriétaire si le montant est élevé) et créer un reçu corrigé.
4. **Tableau de bord en temps réel (Propriétaire & Comptable) :** Afficher les chiffres clés (taux d'occupation, argent encaissé, frais, retards, problèmes en cours) avec possibilité de cliquer sur chaque chiffre pour voir le détail.
5. **Bilans et Exports Excel/PDF (Propriétaire & Comptable) :** Créer des rapports mensuels et exporter les tableaux en Excel, CSV ou PDF.

> **En résumé :** Tu donnes au Comptable et au Propriétaire des comptes justes au franc près et des tableaux de bord clairs pour piloter leur activité.

---

## 4. Comment on travaille ensemble ? (Ordre des étapes)

| Étape | Ce qu'on fait | Règle simple |
| :--- | :--- | :--- |
| **Étape 1 : Les bases** | **Dev 1** termine la connexion et les composants visuels ; **Dev 2 à 6** préparent leurs écrans principaux avec les données de test. | Personne ne modifie les fichiers partagés de `src/core/` sans prévenir le groupe. |
