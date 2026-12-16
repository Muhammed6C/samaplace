# SamaPlace — Document de User Stories

**Plateforme SaaS de gestion numérique des espaces marchands et des loyers · Sénégal**

| Rubrique | Valeur |
| --- | --- |
| Version | 0.1 (brouillon pour discussion) |
| Date | 15 décembre 2026 |
| Statut | À valider par l'équipe fondatrice |
| Source | Business plan SamaPlace (14 décembre 2026) |
| Nom du produit | « SamaPlace » est provisoire (vérification OAPI en cours) |

---

## 1. Comment lire ce document

### 1.1 Format d'une user story

Chaque story suit ce modèle :

> **US-XXX-NN — Titre**
> **En tant que** [acteur], **je veux** [action], **afin de** [bénéfice].
> **Priorité** (MoSCoW) · **Lot** (L1, L2, L3) · **Taille** (S, M, L, XL)
> **Critères d'acceptation** au format *Étant donné / Quand / Alors*
> **Règles et notes** : règles de gestion, cas limites, dépendances

### 1.2 Conventions

| Élément | Signification |
| --- | --- |
| `US-ADM-01` | Identifiant : `US` + code de l'épopée + numéro. Il sert à la traçabilité (backlog, tests, recette). |
| **Must** | Indispensable : sans cela, le pilote ne peut pas démarrer. |
| **Should** | Important, mais le pilote peut démarrer sans (contournement possible). |
| **Could** | Souhaitable, à faire si le temps le permet. |
| **Won't (now)** | Décidé hors périmètre pour ce lot. Documenté pour plus tard. |
| **S / M / L / XL** | Taille relative : S ≈ 1 à 2 jours, M ≈ 3 à 5 jours, L ≈ 1 à 2 semaines, XL > 2 semaines (à découper avant développement). |
| **L1 / L2 / L3** | Lot 1 = pilote (campus du CROUS-T) ; Lot 2 = logements, vitrine, agences ; Lot 3 = extension (mairies, grands comptes, publicité). |

### 1.3 Définition de « prête » (Definition of Ready)

Une story peut entrer dans un sprint si :

1. son acteur, son besoin et son bénéfice sont clairs ;
2. ses critères d'acceptation sont écrits et testables ;
3. ses dépendances sont identifiées et levées ;
4. elle tient dans un sprint de deux semaines (sinon, elle est découpée) ;
5. les maquettes ou règles de gestion nécessaires existent.

### 1.4 Définition de « terminée » (Definition of Done)

Une story est terminée si :

1. tous les critères d'acceptation passent en test automatisé ou en test manuel documenté ;
2. le code est relu par un autre fondateur et fusionné ;
3. les actions sensibles sont tracées dans le journal d'audit ;
4. les messages (écrans, SMS) existent en français et, quand c'est prévu, en wolof ;
5. l'écran fonctionne sur un téléphone Android d'entrée de gamme (voir exigences non fonctionnelles) ;
6. la documentation utilisateur concernée est mise à jour ;
7. elle est déployée en préproduction et validée par le responsable du domaine.

---

## 2. Acteurs

| ID | Acteur | Description | Lot |
| --- | --- | --- | --- |
| ACT-01 | **Administrateur SamaPlace** | Équipe fondatrice. Crée et gère les clients (institutions), les licences, les fonctionnalités activées. | L1 |
| ACT-02 | **Support SamaPlace** | Stagiaires et fondateurs qui aident les clients. Accès en lecture, toujours tracé. | L1 |
| ACT-03 | **Administrateur d'institution** | Responsable chez le client (CROUS-T, mairie, centre commercial). Paramètre le site, l'équipe et les règles. | L1 |
| ACT-04 | **Gestionnaire / comptable** | Suit les recettes, les impayés et les rapprochements. | L1 |
| ACT-05 | **Agent de terrain** | Visite les occupants, constate, assiste les paiements. Travaille souvent sans réseau. | L1 |
| ACT-06 | **Décideur** | Directeur, maire, recteur. Consulte des synthèses, ne saisit rien. | L1 |
| ACT-07 | **Occupant commerçant** | Paie sa redevance d'emplacement, signale des problèmes. Peut n'avoir qu'un téléphone simple. | L1 |
| ACT-08 | **Locataire** | Paie son loyer, signale des problèmes, constitue son historique de bon payeur. | L2 |
| ACT-09 | **Propriétaire / agence** | Gère un parc de logements, encaisse, publie des annonces avec l'option publication. | L2 |
| ACT-10 | **Visiteur de la vitrine** | Consulte les annonces sans compte et contacte l'annonceur. | L2 |
| SYS-01 | **Agrégateur de paiement** | PayDunya : envoie les confirmations de paiement et les relevés. | L1 |
| SYS-02 | **Fournisseur SMS** | API Sonatel : envoie reçus, rappels et codes de connexion. | L1 |
| SYS-03 | **Opérateurs mobile money** | Wave, Orange Money, Mixx by Yas : exécutent le paiement. | L1 |

---

## 3. Vue d'ensemble des épopées

| Code | Épopée | Lot principal | Stories |
| --- | --- | --- | --- |
| ADM | Administration SaaS (clients, licences, support) | L1 | 7 |
| AUT | Comptes, connexion et droits | L1 | 6 |
| PAR | Paramétrage de l'institution | L1 | 6 |
| OCC | Occupants et affectations | L1 | 6 |
| ECH | Échéances et règles de calcul | L1 | 6 |
| PAY | Paiement | L1 | 9 |
| REC | Reçus et notifications | L1 | 6 |
| AGT | Agent de terrain et mode hors ligne | L1 | 6 |
| IMP | Impayés et recouvrement | L1 | 4 |
| SIG | Signalements | L1 | 5 |
| TDB | Tableau de bord et rapports | L1 | 5 |
| CON | Conformité, sécurité et audit | L1 | 6 |
| LOG | Logements en location | L2 | 5 |
| VIT | Vitrine d'annonces | L2 | 6 |
| MON | Monétisation et métriques SaaS | L2 | 4 |
| **Total** | | | **87** |

### Feuille de route par lot

| Lot | Contenu | Objectif |
| --- | --- | --- |
| **L1 — Pilote** | ADM, AUT, PAR, OCC, ECH, PAY, REC, AGT, IMP, SIG, TDB, CON | Prouver sur le campus du CROUS-T que le recouvrement s'améliore et que les commerçants adoptent le paiement mobile. |
| **L2 — Extension privée** | LOG, VIT, MON, import avancé | Ouvrir aux agences, propriétaires et centres commerciaux, avec abonnements par paliers. |
| **L3 — Collectivités** | Mairies, multi-sites, hébergement certifié, publicité | Passer aux cycles longs avec références chiffrées. |

---

## ÉPOPÉE ADM — Administration SaaS

*Objectif : permettre à l'équipe SamaPlace de vendre, créer, suivre et clôturer des clients sans intervention technique.*

### US-ADM-01 — Créer l'espace d'un client
**En tant qu'**administrateur SamaPlace, **je veux** créer l'espace d'une nouvelle institution en quelques minutes, **afin de** démarrer un client dès la signature de sa convention.
**Priorité** Must · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** que je suis connecté à la console SamaPlace, **quand** je saisis le nom de l'institution, son type (campus, marché, centre commercial, agence, mairie), son contact principal et sa licence, **alors** un espace étanche est créé avec un identifiant unique.
- **Étant donné** qu'un espace vient d'être créé, **quand** je génère l'invitation, **alors** le contact principal reçoit un SMS d'invitation à valeur limitée dans le temps (72 h).
- **Étant donné** que deux institutions existent, **quand** un utilisateur de l'une interroge l'API, **alors** il ne reçoit jamais de donnée de l'autre (test d'isolation automatisé obligatoire).
- **Étant donné** que le nom saisi existe déjà, **quand** je valide, **alors** le système signale un doublon probable et demande confirmation.

**Règles et notes** : l'isolation par `tenant_id` est appliquée automatiquement sur toutes les requêtes ; une requête sans identifiant de client doit être refusée.

### US-ADM-02 — Attribuer et modifier une licence ou un palier
**En tant qu'**administrateur SamaPlace, **je veux** associer à chaque client une licence annuelle ou un palier d'abonnement, **afin de** limiter l'usage aux quotas achetés.
**Priorité** Must · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** un client institution, **quand** j'attribue la licence « petit site » (moins de 150 biens), **alors** le quota de biens est fixé à 150 et affiché à l'administrateur du client.
- **Étant donné** un client abonné au palier « Standard » (4 à 10 biens), **quand** il tente d'ajouter un 11ᵉ bien, **alors** il est informé du dépassement et invité à passer au palier supérieur, sans perte de données.
- **Étant donné** un changement de palier en cours de mois, **quand** je le valide, **alors** il est tracé avec date d'effet et auteur.
- **Étant donné** une licence arrivée à échéance, **quand** la date est dépassée, **alors** les alertes de renouvellement partent 60, 30 et 7 jours avant.

**Règles et notes** : les grilles de prix du business plan (2 000 à 20 000 F/mois ; licences 400 000 F et plus) sont des paramètres modifiables, jamais écrits dans le code. Dépend de US-MON-01 en L2 pour la facturation automatique ; en L1, le suivi est manuel.

### US-ADM-03 — Activer ou désactiver des fonctionnalités par client
**En tant qu'**administrateur SamaPlace, **je veux** activer des modules (signalements, vitrine, publication, SMS en wolof) client par client, **afin de** adapter l'offre au contrat.
**Priorité** Should · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** un client sans l'option publication, **quand** un de ses utilisateurs ouvre le menu, **alors** la vitrine n'apparaît pas et l'API répond « accès non inclus » (pas d'erreur technique).
- **Étant donné** que j'active une option, **quand** j'enregistre, **alors** elle est disponible dans les 60 secondes sans redéploiement.

### US-ADM-04 — Suspendre et réactiver un client
**En tant qu'**administrateur SamaPlace, **je veux** suspendre un client qui ne paie pas sa licence, **afin de** protéger l'équilibre financier tout en préservant ses données et celles de ses occupants.
**Priorité** Should · **Lot** L1 · **Taille** S

**Critères d'acceptation**
- **Étant donné** un client suspendu, **quand** un occupant veut **payer** son échéance, **alors** le paiement reste possible (les occupants ne sont pas pénalisés par le litige entre SamaPlace et l'institution) et un reçu est émis.
- **Étant donné** un client suspendu, **quand** son administrateur se connecte, **alors** il voit un message clair et peut seulement consulter et exporter ses données.
- **Étant donné** une réactivation, **quand** je la valide, **alors** tout redevient disponible immédiatement et l'événement est tracé.

**Règles et notes** : décision à valider avec le juriste : la continuité du paiement pendant la suspension.

### US-ADM-05 — Accéder à un espace client pour le support, avec traçabilité
**En tant que** membre du support, **je veux** consulter l'espace d'un client avec son accord, **afin de** résoudre un problème sans lui demander de captures d'écran.
**Priorité** Should · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** une demande de support ouverte, **quand** je demande l'accès, **alors** l'administrateur du client reçoit une demande à approuver, limitée à 2 heures.
- **Étant donné** un accès accordé, **quand** je navigue, **alors** je suis en **lecture seule** et chaque page consultée est inscrite au journal d'audit avec mon identité.
- **Étant donné** la fin de la période, **quand** le délai expire, **alors** l'accès est retiré automatiquement.

### US-ADM-06 — Exporter toutes les données d'un client
**En tant qu'**administrateur d'institution, **je veux** exporter l'intégralité de mes données, **afin de** rester propriétaire de mes informations et de pouvoir quitter le service.
**Priorité** Must · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** que je suis administrateur d'institution, **quand** je demande un export complet, **alors** je reçois sous 24 heures une archive contenant biens, occupants, échéances, paiements, reçus et signalements (CSV et PDF).
- **Étant donné** l'export, **quand** je l'ouvre, **alors** les montants, dates et statuts sont identiques à ceux de l'application (test de cohérence automatisé).
- **Étant donné** une demande d'export, **quand** elle est traitée, **alors** elle est tracée et notifiée par SMS à l'administrateur.

### US-ADM-07 — Clôturer un client et effacer ses données
**En tant qu'**administrateur SamaPlace, **je veux** clôturer un contrat et effacer les données selon des règles définies, **afin de** respecter la protection des données personnelles.
**Priorité** Should · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** une résiliation, **quand** elle est enregistrée, **alors** une période de conservation de 90 jours démarre (export possible) avant effacement définitif.
- **Étant donné** la fin de cette période, **quand** l'effacement s'exécute, **alors** les données personnelles sont supprimées ou anonymisées, et un certificat d'effacement est généré.
- **Étant donné** des obligations légales de conservation (pièces comptables), **quand** l'effacement s'exécute, **alors** seules les données soumises à ces obligations sont conservées, séparées et signalées.

**Règles et notes** : durées exactes à confirmer avec le juriste et la CDP.

---

## ÉPOPÉE AUT — Comptes, connexion et droits

*Objectif : permettre une connexion simple pour des utilisateurs souvent sans e-mail, tout en protégeant les comptes à fort pouvoir.*

### US-AUT-01 — Se connecter par code SMS (OTP)
**En tant qu'**occupant, **je veux** me connecter avec mon numéro de téléphone et un code reçu par SMS, **afin de** ne pas avoir à retenir un mot de passe.
**Priorité** Must · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** que mon numéro est enregistré, **quand** je le saisis, **alors** je reçois un code à 6 chiffres valable 5 minutes.
- **Étant donné** un code correct, **quand** je le saisis, **alors** ma session s'ouvre et reste active 30 jours sur cet appareil.
- **Étant donné** 5 codes erronés consécutifs, **quand** je réessaie, **alors** la connexion est bloquée 15 minutes et un SMS m'en informe.
- **Étant donné** un numéro inconnu, **quand** je le saisis, **alors** le message ne révèle pas si le numéro existe (pas de fuite d'information).
- **Étant donné** que le SMS n'arrive pas, **quand** j'appuie sur « Renvoyer », **alors** un nouveau code est envoyé après 60 secondes, avec un maximum de 5 envois par heure.

**Règles et notes** : le coût SMS est une charge récurrente à surveiller ; prévoir une alerte si la consommation dépasse le budget.

### US-AUT-02 — Double authentification pour les comptes de gestion
**En tant qu'**administrateur d'institution, **je veux** activer la double authentification, **afin de** sécuriser les comptes qui voient l'argent et les données.
**Priorité** Must · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** un compte administrateur, gestionnaire ou support, **quand** il se connecte, **alors** il doit fournir mot de passe **et** second facteur (code SMS ou application d'authentification).
- **Étant donné** une première connexion, **quand** je n'ai pas configuré le second facteur, **alors** l'accès aux écrans financiers est bloqué.
- **Étant donné** la perte de mon téléphone, **quand** j'utilise un code de secours, **alors** je peux réinitialiser mon second facteur et l'événement est tracé.

### US-AUT-03 — Inviter un utilisateur dans l'équipe
**En tant qu'**administrateur d'institution, **je veux** inviter un collègue par SMS en lui assignant un rôle, **afin de** constituer mon équipe sans passer par SamaPlace.
**Priorité** Must · **Lot** L1 · **Taille** S

**Critères d'acceptation**
- **Étant donné** que je saisis un nom, un numéro et un rôle, **quand** j'envoie l'invitation, **alors** la personne reçoit un lien valable 72 heures.
- **Étant donné** un numéro déjà utilisé dans ma institution, **quand** j'envoie l'invitation, **alors** le système refuse avec un message explicite.
- **Étant donné** que je suis administrateur, **quand** je retire un utilisateur, **alors** ses sessions sont fermées immédiatement.

### US-AUT-04 — Gérer les rôles et les permissions
**En tant qu'**administrateur d'institution, **je veux** attribuer des rôles limitant ce que chacun voit et fait, **afin de** réduire les risques de fraude interne.
**Priorité** Must · **Lot** L1 · **Taille** L

**Critères d'acceptation**
- **Étant donné** le rôle **Agent**, **quand** il se connecte, **alors** il voit uniquement les occupants de sa zone et ne peut pas modifier un montant ni annuler un paiement.
- **Étant donné** le rôle **Gestionnaire**, **quand** il se connecte, **alors** il voit les recettes, impayés et rapprochements, mais ne peut pas modifier les rôles.
- **Étant donné** le rôle **Décideur**, **quand** il se connecte, **alors** il a un accès en lecture seule aux synthèses.
- **Étant donné** une action interdite par le rôle, **quand** elle est tentée par l'API, **alors** elle est refusée (code 403) et enregistrée comme tentative suspecte.

**Règles et notes** : matrice rôle × action à joindre en annexe ; test automatisé pour chaque cellule de la matrice.

### US-AUT-05 — Changer de numéro de téléphone
**En tant qu'**occupant, **je veux** pouvoir rattacher mon compte à un nouveau numéro, **afin de** ne pas perdre mon historique si je change de ligne.
**Priorité** Should · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** que j'ai perdu mon ancien numéro, **quand** je demande le changement auprès d'un agent, **alors** celui-ci vérifie mon identité (pièce ou connaissance de l'emplacement) et enregistre la demande.
- **Étant donné** la demande enregistrée, **quand** le gestionnaire la valide, **alors** un code est envoyé au **nouveau** numéro et l'ancien est détaché.
- **Étant donné** un changement validé, **quand** il est effectif, **alors** l'ancien numéro reçoit un SMS d'information s'il est encore actif.

**Règles et notes** : cas critique de fraude (prise de contrôle d'un compte) ; la validation humaine est obligatoire.

### US-AUT-06 — Se déconnecter et gérer ses appareils
**En tant qu'**utilisateur, **je veux** voir mes appareils connectés et les déconnecter, **afin de** protéger mon compte en cas de perte de téléphone.
**Priorité** Could · **Lot** L1 · **Taille** S

**Critères d'acceptation**
- **Étant donné** que j'ouvre « Mes appareils », **quand** la liste s'affiche, **alors** je vois le modèle, la dernière activité et la ville approximative.
- **Étant donné** que je déconnecte un appareil, **quand** je valide, **alors** sa session est invalidée dans la minute.

---

## ÉPOPÉE PAR — Paramétrage de l'institution

*Objectif : permettre à un client de modéliser son site, ses biens et ses règles sans l'aide de SamaPlace.*

### US-PAR-01 — Définir les sites, bâtiments et zones
**En tant qu'**administrateur d'institution, **je veux** organiser mon site en zones (campus, bâtiment, allée), **afin de** retrouver et affecter les biens facilement.
**Priorité** Must · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** un nouvel espace, **quand** je crée un site puis des zones imbriquées sur 3 niveaux maximum, **alors** elles apparaissent dans une arborescence.
- **Étant donné** une zone contenant des biens, **quand** je tente de la supprimer, **alors** le système refuse et propose de les déplacer.
- **Étant donné** plusieurs sites, **quand** je consulte les statistiques, **alors** je peux filtrer par site.

### US-PAR-02 — Créer et modifier des biens (emplacements, locaux, logements)
**En tant qu'**administrateur d'institution, **je veux** enregistrer chaque bien avec son code, son type, sa surface et son tarif, **afin de** savoir exactement ce que je gère.
**Priorité** Must · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** que je saisis un code unique (ex. B-12), un type, une zone et un tarif mensuel, **quand** j'enregistre, **alors** le bien est créé avec le statut « libre ».
- **Étant donné** un code déjà utilisé, **quand** j'enregistre, **alors** le système refuse (unicité par institution).
- **Étant donné** une modification de tarif, **quand** je la valide, **alors** elle s'applique aux **échéances futures** uniquement et l'historique des anciens tarifs est conservé.
- **Étant donné** que le quota du palier est atteint, **quand** je crée un bien, **alors** le message de dépassement de US-ADM-02 s'affiche.

### US-PAR-03 — Importer les biens depuis un fichier Excel ou CSV
**En tant qu'**administrateur d'institution, **je veux** importer ma liste existante, **afin de** ne pas ressaisir des centaines d'emplacements.
**Priorité** Must · **Lot** L1 · **Taille** L

**Critères d'acceptation**
- **Étant donné** que je télécharge le modèle de fichier, **quand** je le remplis et le charge, **alors** le système affiche un **aperçu** avant d'importer.
- **Étant donné** des lignes en erreur (code en double, tarif non numérique, zone inconnue), **quand** l'aperçu se génère, **alors** chaque erreur est listée avec son numéro de ligne et aucune ligne n'est importée tant que je n'ai pas décidé (importer les valides / annuler).
- **Étant donné** un import de 500 lignes, **quand** il s'exécute, **alors** il se termine en moins de 60 secondes et un rapport (créés, ignorés, erreurs) est téléchargeable.
- **Étant donné** que je relance le même fichier, **quand** je confirme, **alors** les doublons sont détectés et non recréés.

**Règles et notes** : les fichiers réels du CROUS-T seront certainement « sales » (colonnes fusionnées, accents, espaces) ; prévoir la normalisation et un guide d'import illustré.

### US-PAR-04 — Paramétrer les règles de gestion de l'institution
**En tant qu'**administrateur d'institution, **je veux** définir mon jour d'échéance, mon délai de grâce, mes pénalités et mes rappels, **afin que** la plateforme applique mes règles et pas des règles imposées.
**Priorité** Must · **Lot** L1 · **Taille** L

**Critères d'acceptation**
- **Étant donné** que j'ouvre « Règles », **quand** je choisis une périodicité (mensuelle, trimestrielle, annuelle), un jour d'échéance et un délai de grâce, **alors** ces valeurs s'appliquent aux nouvelles échéances.
- **Étant donné** que j'active une pénalité de retard (montant fixe ou pourcentage), **quand** une échéance dépasse le délai de grâce, **alors** la pénalité est ajoutée une seule fois, avec une ligne distincte sur le reçu.
- **Étant donné** que je choisis la **prise en charge des frais de transaction** (payeur ou institution), **quand** un paiement est lancé, **alors** l'écran de paiement reflète ce choix.
- **Étant donné** une modification de règle, **quand** je la valide, **alors** elle n'est pas rétroactive sauf option explicite, confirmée par un second écran.

**Règles et notes** : valeurs par défaut proposées par SamaPlace ; toute règle est versionnée (qui, quand, avant/après).

### US-PAR-05 — Définir les types de redevance (loyer, taxe, caution, charge)
**En tant qu'**administrateur d'institution, **je veux** distinguer plusieurs types de montants dus, **afin de** gérer à la fois une redevance de marché, un loyer et une caution.
**Priorité** Should · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** que je crée un type « Redevance d'emplacement », **quand** je l'associe à un bien, **alors** il génère des échéances récurrentes.
- **Étant donné** un type « Caution » ponctuel, **quand** je l'applique, **alors** une échéance unique est créée, non récurrente.
- **Étant donné** plusieurs types sur un même bien, **quand** l'occupant paie, **alors** l'affectation du paiement suit un ordre défini par l'institution (par défaut : le plus ancien d'abord).

### US-PAR-06 — Configurer le compte de réception des fonds
**En tant qu'**administrateur d'institution, **je veux** indiquer le compte marchand qui reçoit les paiements, **afin que** l'argent aille directement chez moi et jamais chez SamaPlace.
**Priorité** Must · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** que j'enregistre un compte marchand (via l'agrégateur), **quand** je le valide, **alors** le système exécute une vérification de test (paiement d'un montant minimal remboursable ou vérification officielle du prestataire).
- **Étant donné** un changement de compte, **quand** je le demande, **alors** il exige la double authentification et une validation par un second administrateur ; il est notifié par SMS à tous les administrateurs.
- **Étant donné** qu'aucun compte n'est configuré, **quand** un paiement est tenté, **alors** il est refusé avec un message clair côté gestionnaire.

**Règles et notes** : principe fondamental « SamaPlace ne détient jamais l'argent » (instruction BCEAO n° 001-01-2024) ; aucun montant ne transite par un compte SamaPlace. Montage à faire valider par un juriste avant tout paiement réel.

---

## ÉPOPÉE OCC — Occupants et affectations

*Objectif : savoir à tout moment qui occupe quoi, depuis quand, et à quel tarif.*

### US-OCC-01 — Enregistrer un occupant
**En tant que** gestionnaire, **je veux** créer la fiche d'un commerçant, **afin de** le rattacher à son emplacement et lui envoyer ses échéances.
**Priorité** Must · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** que je saisis nom, prénom, numéro de téléphone, activité et langue préférée (français ou wolof), **quand** j'enregistre, **alors** la fiche est créée avec le statut « en attente de consentement ».
- **Étant donné** un numéro déjà utilisé par un autre occupant, **quand** j'enregistre, **alors** le système signale le doublon et propose d'ouvrir la fiche existante (un même numéro peut avoir plusieurs emplacements, pas plusieurs fiches).
- **Étant donné** un numéro invalide (indicatif, longueur), **quand** j'enregistre, **alors** une erreur explicite est affichée.
- **Étant donné** une photo de pièce d'identité facultative, **quand** je la joins, **alors** elle est stockée chiffrée et visible uniquement des rôles autorisés.

### US-OCC-02 — Importer des occupants en lot
**En tant que** gestionnaire, **je veux** importer la liste existante depuis Excel, **afin de** démarrer rapidement avec les occupants déjà en place.
**Priorité** Must · **Lot** L1 · **Taille** L

**Critères d'acceptation**
- **Étant donné** un fichier chargé, **quand** l'aperçu s'affiche, **alors** les lignes sont classées en « valides », « avertissements » (numéro absent) et « erreurs bloquantes ».
- **Étant donné** que le fichier relie occupants et biens par le code du bien, **quand** un code n'existe pas, **alors** la ligne est en erreur avec le code fautif cité.
- **Étant donné** un import confirmé, **quand** il se termine, **alors** aucun SMS n'est envoyé automatiquement : le gestionnaire déclenche l'envoi des SMS de bienvenue par lot, après relecture.

**Règles et notes** : l'envoi massif doit être volontaire pour éviter des milliers de SMS non voulus et un surcoût.

### US-OCC-03 — Affecter un occupant à un bien
**En tant que** gestionnaire, **je veux** lier un occupant à un bien avec une date de début et un tarif, **afin de** déclencher la génération de ses échéances.
**Priorité** Must · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** un bien libre, **quand** j'y affecte un occupant avec date de début et tarif, **alors** le bien passe à « occupé » et l'affectation est historisée.
- **Étant donné** un bien déjà occupé, **quand** je tente une seconde affectation active, **alors** le système refuse sauf si le bien est paramétré « partagé » (ex. stand partagé).
- **Étant donné** un tarif spécifique accordé à l'occupant, **quand** je le saisis, **alors** il remplace le tarif standard du bien pour cette affectation, avec un motif obligatoire.
- **Étant donné** une date de début passée, **quand** je valide, **alors** le système propose de générer ou non les échéances rétroactives (choix explicite).

### US-OCC-04 — Recueillir le consentement et informer l'occupant
**En tant qu'**occupant, **je veux** être informé de l'usage de mes données et donner mon accord, **afin que** mes informations soient traitées de façon transparente.
**Priorité** Must · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** une fiche créée, **quand** le SMS de bienvenue part, **alors** il contient un lien court vers une page claire (français et wolof) expliquant quelles données sont collectées, pourquoi et pour combien de temps.
- **Étant donné** que j'ouvre le lien, **quand** je confirme avec mon code SMS, **alors** mon consentement est enregistré avec date, heure, version du texte et numéro.
- **Étant donné** que je refuse ou n'ai pas répondu, **quand** une échéance arrive, **alors** les rappels essentiels (paiement dû) continuent car ils relèvent de l'exécution du contrat, mais aucune communication facultative n'est envoyée.
- **Étant donné** que je demande l'accès à mes données, **quand** le gestionnaire le traite, **alors** il peut m'en fournir une copie sous 30 jours.

**Règles et notes** : base légale et texte à faire valider avec le juriste (loi n° 2008-12, CDP).

### US-OCC-05 — Transférer un bien à un autre occupant
**En tant que** gestionnaire, **je veux** transférer un emplacement d'un occupant à un autre, **afin de** garder un historique propre quand un commerçant cède son stand.
**Priorité** Should · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** un bien occupé, **quand** je lance un transfert, **alors** je dois indiquer la date de fin de l'ancien occupant, la date de début du nouveau et le sort des impayés (restent à l'ancien occupant).
- **Étant donné** un transfert validé, **quand** il est effectif, **alors** les échéances futures sont rattachées au nouvel occupant et l'historique de l'ancien reste intact.
- **Étant donné** un ancien occupant avec impayés, **quand** le transfert est demandé, **alors** un avertissement est affiché et une validation d'un administrateur est exigée.

### US-OCC-06 — Clôturer une occupation (départ)
**En tant que** gestionnaire, **je veux** enregistrer le départ d'un occupant et son solde, **afin de** libérer le bien proprement.
**Priorité** Must · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** un occupant qui quitte, **quand** je saisis la date de fin, **alors** les échéances postérieures à cette date sont annulées et le solde final est calculé et affiché.
- **Étant donné** un solde négatif (dû), **quand** je clôture, **alors** la dette reste suivie dans les impayés, rattachée à la personne et non au bien.
- **Étant donné** un solde positif (trop-perçu), **quand** je clôture, **alors** le système exige de choisir : remboursement, report ou don à l'institution, avec trace.
- **Étant donné** la clôture, **quand** elle est validée, **alors** un **état de sortie** (PDF) récapitule paiements et soldes.

---

## ÉPOPÉE ECH — Échéances et règles de calcul

*Objectif : que ce qui est dû soit toujours juste, explicable et automatique.*

### US-ECH-01 — Générer automatiquement les échéances récurrentes
**En tant que** gestionnaire, **je veux** que les échéances soient créées automatiquement chaque période, **afin de** ne jamais les saisir à la main.
**Priorité** Must · **Lot** L1 · **Taille** L

**Critères d'acceptation**
- **Étant donné** une affectation active à 25 000 F/mois avec échéance le 5, **quand** le 1ᵉʳ du mois arrive, **alors** une échéance de 25 000 F, due le 5, est créée avec le statut « à payer ».
- **Étant donné** que la tâche automatique s'exécute deux fois par erreur, **quand** elle se relance, **alors** aucune échéance en double n'est créée (idempotence par occupant, bien, période).
- **Étant donné** que la tâche échoue en pleine exécution, **quand** elle reprend, **alors** elle complète uniquement ce qui manque et alerte l'équipe technique.
- **Étant donné** 300 occupants, **quand** la génération tourne, **alors** elle se termine en moins de 2 minutes.

**Règles et notes** : montants stockés en **entiers (FCFA, sans décimale)** pour éviter les erreurs d'arrondi ; fuseau horaire fixé sur Africa/Dakar.

### US-ECH-02 — Consulter mes échéances et mon solde
**En tant qu'**occupant, **je veux** voir clairement ce que je dois, ce que j'ai payé et ce qui est en retard, **afin de** savoir quoi faire sans appeler personne.
**Priorité** Must · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** que je suis connecté, **quand** j'ouvre l'accueil, **alors** je vois en premier : montant à payer, échéance, bouton « Payer ».
- **Étant donné** des retards, **quand** j'ouvre le détail, **alors** chaque échéance est listée avec statut (payée, à payer, en retard, partielle) en couleur **et** en texte (accessibilité).
- **Étant donné** un paiement effectué, **quand** je consulte l'historique, **alors** je retrouve chaque reçu téléchargeable.
- **Étant donné** une connexion lente, **quand** j'ouvre l'accueil, **alors** les informations essentielles s'affichent en moins de 3 secondes sur réseau 3G.

### US-ECH-03 — Gérer le paiement partiel
**En tant qu'**occupant, **je veux** payer une partie de ma dette, **afin de** m'acquitter progressivement quand je n'ai pas toute la somme.
**Priorité** Should · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** une règle « paiement partiel autorisé », **quand** je saisis un montant inférieur au dû, **alors** l'échéance passe à « partiellement payée » avec le reste à payer affiché.
- **Étant donné** une règle « paiement partiel interdit », **quand** je tente un montant inférieur, **alors** le bouton est désactivé et la raison est expliquée.
- **Étant donné** un montant minimal paramétré, **quand** je saisis moins, **alors** un message indique le minimum.
- **Étant donné** plusieurs paiements partiels, **quand** le cumul atteint le dû, **alors** l'échéance est soldée et un reçu récapitulatif est émis.

### US-ECH-04 — Payer plusieurs échéances ou d'avance
**En tant qu'**occupant, **je veux** payer plusieurs mois en une fois, **afin de** réduire mes déplacements et mes frais fixes.
**Priorité** Should · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** des échéances en retard et à venir, **quand** je paie un montant supérieur au dû courant, **alors** l'affectation suit l'ordre défini par l'institution (par défaut : du plus ancien au plus récent).
- **Étant donné** un paiement d'avance de 3 mois, **quand** il est validé, **alors** les 3 échéances futures sont marquées « payées d'avance » et le reçu liste chaque période couverte.
- **Étant donné** un changement de tarif entre-temps, **quand** il survient, **alors** les échéances payées d'avance conservent leur prix payé.

### US-ECH-05 — Appliquer pénalités, remises et ajustements
**En tant que** gestionnaire, **je veux** accorder une remise, annuler une pénalité ou corriger un montant avec justification, **afin de** gérer les situations réelles tout en gardant la preuve.
**Priorité** Must · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** que je suis gestionnaire, **quand** j'ajuste un montant, **alors** je dois saisir un **motif obligatoire** et l'ajustement apparaît comme une ligne séparée (jamais en modifiant silencieusement l'échéance).
- **Étant donné** un ajustement supérieur au seuil défini par l'institution (ex. 20 % du montant), **quand** je le valide, **alors** il exige l'approbation d'un administrateur.
- **Étant donné** un ajustement approuvé, **quand** il est appliqué, **alors** l'occupant est informé par SMS et l'audit conserve qui, quand, avant et après.
- **Étant donné** une pénalité automatique, **quand** j'en demande l'annulation, **alors** elle est annulée sans effacer la trace de son application initiale.

### US-ECH-06 — Gérer le prorata et les changements de tarif
**En tant que** gestionnaire, **je veux** que l'entrée ou la sortie en cours de mois et les changements de tarif soient calculés correctement, **afin d'** éviter les litiges de calcul.
**Priorité** Should · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** une entrée le 16 d'un mois de 30 jours à 30 000 F, **quand** la première échéance se génère, **alors** elle est de 15 000 F (calcul au prorata affiché sur la fiche).
- **Étant donné** une méthode de prorata « mois complet » choisie par l'institution, **quand** l'entrée a lieu en cours de mois, **alors** le mois entier est facturé.
- **Étant donné** un nouveau tarif au 1ᵉʳ juillet, **quand** juin est facturé, **alors** il l'est à l'ancien tarif et juillet au nouveau.

---

## ÉPOPÉE PAY — Paiement

*Objectif : un paiement mobile fiable, transparent, impossible à dupliquer et facile à vérifier. C'est le cœur de la confiance dans SamaPlace.*

### US-PAY-01 — Payer une échéance depuis son téléphone
**En tant qu'**occupant, **je veux** payer ma redevance en quelques appuis, **afin d'** éviter le déplacement et obtenir ma preuve immédiatement.
**Priorité** Must · **Lot** L1 · **Taille** XL (à découper en US-PAY-01a écran, 01b appel agrégateur, 01c retour de statut)

**Critères d'acceptation**
- **Étant donné** une échéance de 25 000 F, **quand** j'appuie sur « Payer », **alors** l'écran affiche : montant dû, **frais de transaction exacts**, **total à débiter** (ex. 25 000 + 563 = 25 563 F), et un bouton de confirmation.
- **Étant donné** que l'institution prend les frais à sa charge, **quand** je paie, **alors** le total est égal au montant dû et l'écran l'indique.
- **Étant donné** que je confirme, **quand** je suis redirigé vers l'opérateur, **alors** je saisis mon code secret **chez l'opérateur** ; SamaPlace ne reçoit, ne voit et ne stocke jamais ce code.
- **Étant donné** que le paiement aboutit, **quand** je reviens à l'application, **alors** je vois « Paiement confirmé » et mon reçu en moins de 10 secondes après la confirmation de l'opérateur.
- **Étant donné** que je ferme l'application en plein paiement, **quand** je la rouvre, **alors** l'état réel (confirmé, en attente ou échoué) est affiché et non un état supposé.

**Règles et notes** : frais ≈ 2,25 % (grille PayDunya à confirmer avant remise) ; arrondi à l'entier supérieur ; le calcul des frais est centralisé et identique à l'écran, au reçu et au rapprochement.

### US-PAY-02 — Choisir son moyen de paiement
**En tant qu'**occupant, **je veux** choisir Wave, Orange Money ou Mixx by Yas, **afin d'** utiliser celui que je possède.
**Priorité** Must · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** l'écran de paiement, **quand** il s'affiche, **alors** les moyens disponibles sont présentés avec leur logo et leur nom, sans exclusivité ni mise en avant imposée.
- **Étant donné** qu'un opérateur est en panne (détectée par l'agrégateur), **quand** je choisis cet opérateur, **alors** un message m'invite à en choisir un autre.
- **Étant donné** que je paie régulièrement avec un opérateur, **quand** je reviens, **alors** il est présélectionné mais modifiable.

### US-PAY-03 — Recevoir et valider la confirmation de l'agrégateur
**En tant que** système, **je veux** n'enregistrer un paiement qu'après confirmation authentifiée de l'agrégateur, **afin d'** empêcher toute fausse confirmation.
**Priorité** Must · **Lot** L1 · **Taille** L

**Critères d'acceptation**
- **Étant donné** un message de confirmation reçu (webhook), **quand** il arrive, **alors** sa **signature** est vérifiée avant tout traitement ; un message non signé ou invalide est rejeté et journalisé.
- **Étant donné** un message valide, **quand** il est traité, **alors** le système **re-vérifie** le statut auprès de l'agrégateur (appel de contrôle) avant de marquer le paiement « confirmé ».
- **Étant donné** un montant confirmé différent du montant attendu, **quand** le système compare, **alors** le paiement est placé en « à examiner » et une alerte est envoyée au gestionnaire.
- **Étant donné** que le serveur est indisponible au moment de l'envoi du webhook, **quand** il redémarre, **alors** les messages non reçus sont récupérés par le rapprochement (US-PAY-08).

### US-PAY-04 — Empêcher le double paiement (idempotence)
**En tant qu'**occupant, **je veux** ne jamais être débité deux fois par erreur, **afin de** garder confiance dans le paiement numérique.
**Priorité** Must · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** que j'appuie deux fois rapidement sur « Payer », **quand** les requêtes arrivent, **alors** une seule tentative est créée (clé d'idempotence unique par échéance et tentative).
- **Étant donné** une échéance ayant déjà une tentative « en attente », **quand** je tente d'en lancer une autre, **alors** le système me propose de reprendre ou de vérifier celle en cours.
- **Étant donné** le même message de confirmation reçu trois fois, **quand** il est traité, **alors** un seul paiement est enregistré et un seul reçu émis.
- **Étant donné** une échéance déjà soldée, **quand** je tente de la payer, **alors** le bouton est indisponible.

### US-PAY-05 — Gérer les paiements en attente, expirés ou échoués
**En tant qu'**occupant, **je veux** savoir clairement où en est mon paiement quand il ne passe pas, **afin de** ne pas payer deux fois ni croire à tort que j'ai payé.
**Priorité** Must · **Lot** L1 · **Taille** L

**Critères d'acceptation**
- **Étant donné** un paiement sans réponse après 2 minutes, **quand** il est toujours inconnu, **alors** il passe à « en attente de confirmation » avec un message : « Ne repayez pas, nous vérifions ».
- **Étant donné** un paiement « en attente », **quand** le système interroge l'agrégateur toutes les 5 minutes pendant 24 heures, **alors** il le passe en « confirmé » ou « échoué » selon le statut final.
- **Étant donné** un échec (solde insuffisant, code erroné, annulation), **quand** il est reçu, **alors** le message est compréhensible, indique la cause quand elle est connue et propose de réessayer.
- **Étant donné** un paiement toujours « en attente » après 24 heures, **quand** le délai expire, **alors** il est signalé au gestionnaire comme **litige à examiner**, jamais clos automatiquement.

### US-PAY-06 — Paiement assisté par un agent (occupant sans smartphone)
**En tant qu'**agent de terrain, **je veux** initier le paiement d'un commerçant depuis mon téléphone, **afin que** ceux qui n'ont pas de smartphone puissent aussi payer numériquement, sans que je manipule d'espèces.
**Priorité** Must · **Lot** L1 · **Taille** L

**Critères d'acceptation**
- **Étant donné** que je sélectionne l'occupant et son échéance, **quand** je lance le paiement, **alors** la demande de confirmation est envoyée **au numéro de l'occupant** (code ou invite de l'opérateur) et non au mien.
- **Étant donné** que l'occupant valide sur son téléphone, **quand** le paiement est confirmé, **alors** le reçu part par SMS à l'occupant et apparaît dans mon historique de journée.
- **Étant donné** que l'agent n'a pas de réseau, **quand** il tente de lancer le paiement, **alors** l'application l'indique clairement et propose de noter une « promesse de paiement » à la place.
- **Étant donné** une tentative d'encaisser « en espèces » hors application, **quand** l'institution n'a pas activé cette option, **alors** aucune saisie d'espèces n'est possible (principe : l'agent ne manipule plus d'argent).

**Règles et notes** : l'option « encaissement espèces enregistré » est une décision ouverte (voir §9 du document) ; si activée, elle exige un double contrôle et un versement tracé.

### US-PAY-07 — Payer via un lien SMS, sans installer l'application
**En tant qu'**occupant, **je veux** payer en ouvrant un simple lien reçu par SMS, **afin de** ne rien installer sur mon téléphone d'entrée de gamme.
**Priorité** Should · **Lot** L1 · **Taille** L

**Critères d'acceptation**
- **Étant donné** un SMS de rappel avec lien court sécurisé, **quand** je l'ouvre, **alors** une page web légère (moins de 150 Ko) affiche mon échéance et le bouton « Payer », sans création de compte.
- **Étant donné** un lien ouvert par une autre personne, **quand** elle tente de payer, **alors** la page ne révèle que le minimum (nom partiel, montant) et le paiement reste possible : n'importe qui peut payer **pour** quelqu'un, mais personne ne peut consulter son historique sans code SMS.
- **Étant donné** un lien expiré (plus de 7 jours), **quand** je l'ouvre, **alors** il propose de demander un nouveau lien par SMS.
- **Étant donné** une connexion 2G/3G, **quand** la page se charge, **alors** elle s'affiche en moins de 4 secondes.

### US-PAY-08 — Rapprochement quotidien avec l'agrégateur
**En tant que** comptable, **je veux** un contrôle automatique chaque nuit entre les paiements enregistrés et ceux de l'agrégateur, **afin de** détecter tout écart avant qu'il ne devienne un litige.
**Priorité** Must · **Lot** L1 · **Taille** L

**Critères d'acceptation**
- **Étant donné** la fin de journée, **quand** le contrôle tourne, **alors** chaque paiement du relevé de l'agrégateur est mis en correspondance avec un paiement SamaPlace (référence, montant, date).
- **Étant donné** un paiement présent chez l'agrégateur mais absent de SamaPlace, **quand** il est détecté, **alors** le système le crée en « à affecter » et alerte le comptable (cas du webhook perdu).
- **Étant donné** un paiement présent chez SamaPlace mais absent du relevé, **quand** il est détecté, **alors** il est signalé comme anomalie critique.
- **Étant donné** un écart de montant, **quand** il est détecté, **alors** il est classé « à examiner » avec les deux valeurs côte à côte.
- **Étant donné** la fin du rapprochement, **quand** il est terminé, **alors** un rapport (correspondances, écarts, total) est disponible en PDF et CSV, et le comptable le valide d'un clic.

### US-PAY-09 — Corriger un paiement erroné (mauvais mois, mauvais bien, trop-perçu)
**En tant que** gestionnaire, **je veux** réaffecter ou rembourser un paiement fait par erreur, **afin de** corriger sans falsifier l'historique.
**Priorité** Must · **Lot** L1 · **Taille** L

**Critères d'acceptation**
- **Étant donné** un paiement affecté à la mauvaise échéance, **quand** je le réaffecte, **alors** l'ancienne affectation est annulée par une écriture inverse et une nouvelle est créée ; rien n'est effacé.
- **Étant donné** un trop-perçu, **quand** je choisis « report sur échéance suivante », **alors** le crédit est appliqué automatiquement et mentionné sur le prochain reçu.
- **Étant donné** une demande de remboursement, **quand** elle est validée par deux personnes (gestionnaire + administrateur), **alors** le remboursement est déclenché via l'agrégateur ou signalé comme manuel selon ce qui est possible.
- **Étant donné** une correction, **quand** elle est enregistrée, **alors** un **reçu rectificatif** est émis et l'occupant est informé par SMS.
- **Étant donné** une action de correction, **quand** elle est effectuée, **alors** elle est visible dans le journal d'audit avec motif obligatoire.

---

## ÉPOPÉE REC — Reçus et notifications

*Objectif : que chaque paiement laisse une preuve fiable et que chaque échéance soit rappelée sans effort humain.*

### US-REC-01 — Générer un reçu numéroté avec QR code
**En tant qu'**occupant, **je veux** recevoir un reçu officiel après chaque paiement, **afin de** disposer d'une preuve opposable en cas de litige.
**Priorité** Must · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** un paiement confirmé, **quand** le reçu est généré, **alors** il porte : numéro unique séquentiel par institution, date et heure, nom de l'institution, occupant, bien, période couverte, montant du loyer, **frais détaillés séparément**, total payé, moyen de paiement, référence de transaction.
- **Étant donné** un reçu, **quand** il est imprimé ou affiché, **alors** il contient un **QR code** menant à la page de vérification (US-REC-03).
- **Étant donné** deux paiements simultanés, **quand** les reçus sont générés, **alors** la numérotation reste sans trou ni doublon.
- **Étant donné** un reçu émis, **quand** quelqu'un tente de le modifier, **alors** c'est impossible : toute correction passe par un reçu rectificatif (US-PAY-09).

### US-REC-02 — Envoyer le reçu par SMS
**En tant qu'**occupant sans smartphone, **je veux** recevoir un reçu court par SMS, **afin de** garder ma preuve sans application.
**Priorité** Must · **Lot** L1 · **Taille** S

**Critères d'acceptation**
- **Étant donné** un paiement confirmé, **quand** le reçu est prêt, **alors** un SMS de 160 caractères maximum part dans les 30 secondes avec : montant, période, bien, numéro de reçu et lien court de vérification.
- **Étant donné** l'échec d'envoi du SMS, **quand** le fournisseur renvoie une erreur, **alors** le système réessaie 3 fois puis signale l'échec au gestionnaire, sans bloquer l'enregistrement du paiement.
- **Étant donné** la langue préférée de l'occupant, **quand** le SMS est composé, **alors** il est rédigé dans cette langue.

### US-REC-03 — Vérifier l'authenticité d'un reçu
**En tant que** tiers (propriétaire, contrôleur, occupant), **je veux** scanner le QR d'un reçu pour vérifier qu'il est authentique, **afin de** déjouer les faux reçus.
**Priorité** Must · **Lot** L1 · **Taille** S

**Critères d'acceptation**
- **Étant donné** un QR code valide, **quand** je le scanne, **alors** une page publique affiche « Reçu authentique » avec numéro, montant, date, institution et bien (nom de l'occupant partiellement masqué).
- **Étant donné** un numéro inexistant ou un QR altéré, **quand** je le scanne, **alors** la page affiche « Reçu non reconnu ».
- **Étant donné** un reçu rectifié, **quand** je le scanne, **alors** la page indique qu'il a été remplacé et par quel reçu.
- **Étant donné** des tentatives massives de vérification par une même source, **quand** le seuil est dépassé, **alors** elles sont limitées pour empêcher l'extraction de la base.

### US-REC-04 — Envoyer des rappels automatiques d'échéance
**En tant que** gestionnaire, **je veux** que les occupants reçoivent des rappels aux bons moments, **afin de** réduire les impayés sans relancer à la main.
**Priorité** Must · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** la règle par défaut, **quand** une échéance approche, **alors** un SMS part à J-3, le jour J, à J+3 et à J+10 (calendrier paramétrable par l'institution).
- **Étant donné** que l'occupant a payé, **quand** un rappel est programmé, **alors** il est annulé automatiquement (jamais de rappel après paiement).
- **Étant donné** un horaire d'envoi, **quand** le SMS part, **alors** c'est entre 8 h et 19 h, heure de Dakar.
- **Étant donné** un occupant ayant plusieurs échéances, **quand** les rappels tombent le même jour, **alors** un seul SMS les regroupe.
- **Étant donné** le suivi, **quand** je consulte une fiche, **alors** je vois l'historique des messages envoyés et leur statut (envoyé, délivré, échoué).

### US-REC-05 — Notifier l'équipe de gestion
**En tant que** gestionnaire, **je veux** être alerté des événements importants, **afin de** réagir vite.
**Priorité** Should · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** des préférences de notification, **quand** un paiement important, une anomalie de rapprochement ou un signalement urgent survient, **alors** je reçois une alerte selon mon canal choisi (SMS, e-mail ou notification dans l'application).
- **Étant donné** un résumé quotidien activé, **quand** la journée se termine, **alors** je reçois : recettes du jour, nombre de paiements, nouveaux impayés, anomalies.
- **Étant donné** trop d'alertes, **quand** plus de 10 événements du même type surviennent en 10 minutes, **alors** ils sont regroupés en une seule notification.

### US-REC-06 — Gérer les modèles de messages et le budget SMS
**En tant qu'**administrateur d'institution, **je veux** voir et ajuster le contenu des messages et suivre ma consommation SMS, **afin de** garder la maîtrise du coût et du ton.
**Priorité** Should · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** les modèles de messages, **quand** je les consulte, **alors** je vois chaque modèle en français et en wolof avec des variables (nom, montant, date) et un aperçu.
- **Étant donné** une modification, **quand** je l'enregistre, **alors** une validation signale les variables manquantes et la longueur excessive.
- **Étant donné** un quota mensuel de SMS, **quand** il atteint 80 %, **alors** l'administrateur est alerté ; à 100 %, seuls les messages **essentiels** (code de connexion, reçu) continuent.
- **Étant donné** l'indisponibilité du fournisseur SMS, **quand** une alerte est détectée, **alors** le système bascule vers un canal de repli (WhatsApp ou e-mail si disponible) et en informe l'équipe.

---

## ÉPOPÉE AGT — Agent de terrain et mode hors ligne

*Objectif : que l'agent travaille efficacement avec un réseau instable, sans jamais perdre ses saisies.*

### US-AGT-01 — Consulter ma tournée du jour
**En tant qu'**agent de terrain, **je veux** voir la liste des occupants à visiter, triée par priorité, **afin d'** organiser ma journée.
**Priorité** Must · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** que j'ouvre l'application, **quand** la liste s'affiche, **alors** elle montre mes occupants, classés par retard décroissant, avec montant dû et dernière action.
- **Étant donné** une recherche par nom, code de bien ou numéro, **quand** je tape, **alors** les résultats filtrent en moins d'une seconde, même hors ligne.
- **Étant donné** un occupant visité, **quand** j'enregistre ma visite, **alors** il sort de la liste « à voir » et apparaît dans « fait aujourd'hui ».

### US-AGT-02 — Travailler sans connexion
**En tant qu'**agent de terrain, **je veux** utiliser l'application sans réseau, **afin de** ne pas être bloqué dans un marché mal couvert.
**Priorité** Must · **Lot** L1 · **Taille** XL (à découper : stockage local, file d'actions, indicateurs d'état)

**Critères d'acceptation**
- **Étant donné** que je me suis synchronisé le matin, **quand** je perds le réseau, **alors** je peux encore consulter mes occupants, leurs échéances, leur historique et leurs coordonnées.
- **Étant donné** l'absence de réseau, **quand** j'enregistre un constat, une promesse ou un signalement, **alors** l'action est mise en file locale avec un indicateur visible « à synchroniser ».
- **Étant donné** une action impossible hors ligne (paiement mobile), **quand** je la tente, **alors** le bouton est grisé avec l'explication « Nécessite une connexion ».
- **Étant donné** un téléphone redémarré hors ligne, **quand** je rouvre l'application, **alors** aucune saisie en attente n'est perdue.
- **Étant donné** des données locales, **quand** le téléphone est volé, **alors** elles sont chiffrées et la session peut être révoquée à distance (US-AUT-06).

### US-AGT-03 — Noter un constat ou une promesse de paiement
**En tant qu'**agent de terrain, **je veux** enregistrer ce que j'observe (boutique fermée, promesse, refus), **afin de** garder la mémoire du terrain.
**Priorité** Must · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** une fiche occupant, **quand** j'ajoute un constat, **alors** je choisis un type (absent, promesse de paiement, refus, difficulté, autre), je saisis une note et la date de promesse éventuelle.
- **Étant donné** une promesse de paiement, **quand** sa date arrive sans paiement, **alors** l'occupant réapparaît en tête de ma liste avec la mention « promesse non tenue ».
- **Étant donné** un constat, **quand** il est enregistré, **alors** il porte automatiquement date, heure et identité de l'agent, et ne peut plus être modifié (seulement complété).
- **Étant donné** une position GPS autorisée, **quand** j'enregistre une visite, **alors** les coordonnées sont jointes (facultatif et désactivable par l'institution).

### US-AGT-04 — Synchroniser et résoudre les conflits
**En tant qu'**agent de terrain, **je veux** que mes saisies hors ligne soient envoyées automatiquement au retour du réseau, **afin de** ne rien ressaisir.
**Priorité** Must · **Lot** L1 · **Taille** L

**Critères d'acceptation**
- **Étant donné** des actions en file, **quand** le réseau revient, **alors** elles sont envoyées dans l'ordre, avec un indicateur de progression et un compte rendu final (envoyées, en échec).
- **Étant donné** une action envoyée deux fois suite à une coupure, **quand** le serveur la reçoit, **alors** elle n'est enregistrée qu'une fois (identifiant unique généré sur le téléphone).
- **Étant donné** un conflit (l'occupant a payé entre-temps), **quand** la synchronisation détecte l'écart, **alors** la règle est : le **paiement confirmé l'emporte**, l'action de l'agent est conservée comme note et l'agent est informé.
- **Étant donné** une action rejetée (droit retiré, bien supprimé), **quand** elle échoue, **alors** elle reste visible dans « actions en échec » avec la raison, sans disparaître.

### US-AGT-05 — Contacter l'occupant depuis la fiche
**En tant qu'**agent de terrain, **je veux** appeler ou écrire à un occupant en un geste, **afin de** gagner du temps.
**Priorité** Could · **Lot** L1 · **Taille** S

**Critères d'acceptation**
- **Étant donné** une fiche, **quand** j'appuie sur « Appeler » ou « WhatsApp », **alors** l'application correspondante s'ouvre avec le numéro pré-rempli.
- **Étant donné** une institution qui masque les numéros aux agents, **quand** j'ouvre la fiche, **alors** le numéro est masqué mais l'appel via l'application reste possible.

### US-AGT-06 — Clôturer ma journée
**En tant qu'**agent de terrain, **je veux** un récapitulatif de ma journée, **afin de** rendre compte sans papier.
**Priorité** Should · **Lot** L1 · **Taille** S

**Critères d'acceptation**
- **Étant donné** la fin de journée, **quand** j'ouvre le récapitulatif, **alors** je vois : visites faites, paiements assistés confirmés, promesses obtenues, actions encore à synchroniser.
- **Étant donné** des actions non synchronisées, **quand** je clôture, **alors** l'application avertit et propose de les envoyer avant de quitter.
- **Étant donné** la clôture, **quand** elle est validée, **alors** le gestionnaire reçoit un résumé de la journée de l'agent.

---

## ÉPOPÉE IMP — Impayés et recouvrement

*Objectif : rendre les impayés visibles et les traiter par une escalade claire, sans conflit inutile.*

### US-IMP-01 — Suivre les impayés par ancienneté
**En tant que** gestionnaire, **je veux** voir tous les impayés classés par ancienneté, **afin de** prioriser mes relances.
**Priorité** Must · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** des échéances impayées, **quand** j'ouvre « Impayés », **alors** elles sont regroupées par tranches : 1-7 jours, 8-30 jours, 31-90 jours, plus de 90 jours, avec totaux en FCFA et en nombre.
- **Étant donné** des filtres (zone, agent, montant, tranche), **quand** je les applique, **alors** la liste et les totaux se mettent à jour.
- **Étant donné** un occupant en retard sur plusieurs échéances, **quand** je consulte la liste, **alors** il apparaît une seule fois avec le total dû et le détail dépliable.

### US-IMP-02 — Lancer des relances graduées
**En tant que** gestionnaire, **je veux** définir une escalade (SMS, appel, visite, courrier), **afin de** traiter chaque retard de façon proportionnée.
**Priorité** Should · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** un scénario de relance paramétré (ex. J+3 SMS, J+10 visite d'agent, J+30 courrier), **quand** un seuil est franchi, **alors** l'étape correspondante est déclenchée ou une tâche est assignée.
- **Étant donné** une visite à effectuer, **quand** la tâche est créée, **alors** elle apparaît dans la tournée de l'agent concerné.
- **Étant donné** un paiement reçu en cours d'escalade, **quand** il est confirmé, **alors** le dossier est clos et les tâches restantes annulées.

### US-IMP-03 — Accorder un échelonnement
**En tant que** gestionnaire, **je veux** convenir d'un plan de paiement en plusieurs fois, **afin de** récupérer une dette sans rompre la relation.
**Priorité** Could · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** une dette, **quand** je crée un plan (montant, nombre de versements, dates), **alors** un calendrier est généré et envoyé à l'occupant pour acceptation par code SMS.
- **Étant donné** un versement manqué, **quand** la date passe, **alors** le plan est signalé « rompu » et le gestionnaire décide de le maintenir ou de le clore.
- **Étant donné** un plan en cours, **quand** les relances automatiques s'exécutent, **alors** elles sont suspendues pour les montants couverts par le plan.

### US-IMP-04 — Produire un dossier de litige ou une mise en demeure
**En tant que** gestionnaire, **je veux** générer un dossier PDF récapitulant la dette et les preuves, **afin de** l'utiliser dans une démarche formelle.
**Priorité** Could · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** un occupant en impayé prolongé, **quand** je génère le dossier, **alors** il contient : identité, bien, échéances dues, historique des paiements, relances envoyées et leurs dates.
- **Étant donné** un modèle de courrier fourni par l'institution, **quand** je le sélectionne, **alors** les champs se remplissent automatiquement.
- **Étant donné** la génération, **quand** elle est effectuée, **alors** elle est tracée dans l'audit.

**Règles et notes** : SamaPlace fournit les preuves, pas le conseil juridique ; les modèles de mise en demeure sont validés par l'institution.

---

## ÉPOPÉE SIG — Signalements

*Objectif : donner une voix aux occupants et une trace écrite aux litiges.*

### US-SIG-01 — Signaler un problème avec photo
**En tant qu'**occupant, **je veux** signaler un problème (paiement non enregistré, panne, fuite, litige, sécurité) avec une photo, **afin qu'**il soit traité et que j'en garde la preuve.
**Priorité** Must · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** l'écran « Signaler », **quand** je choisis une catégorie, **alors** je décris le problème en texte court ou par message vocal et j'ajoute jusqu'à 3 photos.
- **Étant donné** une photo de 5 Mo, **quand** je l'envoie, **alors** elle est compressée sur le téléphone (moins de 300 Ko) avant l'envoi pour économiser mes données.
- **Étant donné** l'absence de réseau, **quand** j'envoie, **alors** le signalement est mis en file et envoyé plus tard, avec un message m'en informant.
- **Étant donné** l'envoi réussi, **quand** il est enregistré, **alors** je reçois un numéro de signalement et un SMS de confirmation.

### US-SIG-02 — Traiter et assigner un signalement
**En tant que** gestionnaire, **je veux** voir les signalements, les assigner et les traiter, **afin de** ne rien laisser sans réponse.
**Priorité** Must · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** un nouveau signalement, **quand** il arrive, **alors** le gestionnaire est notifié et le signalement apparaît en « reçu ».
- **Étant donné** un signalement, **quand** je l'assigne à un agent ou à un prestataire, **alors** la personne est notifiée et le statut passe à « en cours ».
- **Étant donné** une catégorie « sécurité », **quand** elle est choisie, **alors** le signalement est marqué urgent et remonte en tête avec alerte immédiate.
- **Étant donné** un délai de traitement cible par catégorie, **quand** il est dépassé, **alors** le signalement est mis en évidence.

### US-SIG-03 — Suivre l'avancement de mon signalement
**En tant qu'**occupant, **je veux** voir où en est mon signalement, **afin de** ne pas me sentir ignoré.
**Priorité** Must · **Lot** L1 · **Taille** S

**Critères d'acceptation**
- **Étant donné** mes signalements, **quand** je les ouvre, **alors** chacun affiche son statut (reçu, en cours, résolu), ses dates et les messages échangés.
- **Étant donné** un changement de statut, **quand** il survient, **alors** je reçois un SMS court.
- **Étant donné** une question du gestionnaire, **quand** j'y réponds, **alors** la conversation reste attachée au signalement.

### US-SIG-04 — Clôturer avec confirmation de l'occupant
**En tant qu'**occupant, **je veux** confirmer que le problème est réglé, **afin que** les clôtures soient honnêtes.
**Priorité** Should · **Lot** L1 · **Taille** S

**Critères d'acceptation**
- **Étant donné** un signalement marqué « résolu » par le gestionnaire, **quand** l'occupant est notifié, **alors** il peut confirmer ou rouvrir en un geste.
- **Étant donné** l'absence de réponse sous 7 jours, **quand** le délai expire, **alors** le signalement est clos automatiquement avec mention « clôture sans réponse ».
- **Étant donné** une réouverture, **quand** elle est demandée, **alors** le signalement revient à « en cours » et l'historique est conservé.

### US-SIG-05 — Signaler « mon paiement n'est pas enregistré »
**En tant qu'**occupant, **je veux** signaler un paiement débité mais non enregistré, **afin d'** obtenir une correction rapide.
**Priorité** Must · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** ce type de signalement, **quand** je saisis la référence de transaction de l'opérateur (ou je joins la capture du SMS), **alors** le système cherche automatiquement la transaction dans le relevé de l'agrégateur.
- **Étant donné** une transaction retrouvée, **quand** la correspondance est établie, **alors** le paiement est affecté, le reçu émis et le signalement clos sans intervention humaine.
- **Étant donné** une transaction introuvable, **quand** la recherche échoue, **alors** le cas est assigné en priorité au comptable avec les preuves jointes et un délai de réponse cible de 48 heures.

---

## ÉPOPÉE TDB — Tableau de bord et rapports

*Objectif : permettre à un décideur de comprendre la situation en moins d'une minute.*

### US-TDB-01 — Voir la situation en temps réel
**En tant que** décideur ou gestionnaire, **je veux** un tableau de bord synthétique, **afin de** voir l'occupation, les recettes et les impayés d'un coup d'œil.
**Priorité** Must · **Lot** L1 · **Taille** L

**Critères d'acceptation**
- **Étant donné** que j'ouvre le tableau de bord, **quand** il se charge, **alors** il affiche : taux d'occupation, recettes du jour et du mois, taux de recouvrement, total des impayés, nombre de signalements ouverts.
- **Étant donné** un nouveau paiement confirmé, **quand** il est enregistré, **alors** les chiffres se mettent à jour en moins de 60 secondes.
- **Étant donné** 5 000 échéances, **quand** le tableau de bord se charge, **alors** il s'affiche en moins de 3 secondes (agrégats précalculés).
- **Étant donné** un chiffre, **quand** je clique dessus, **alors** j'accède à la liste détaillée qui le compose.

### US-TDB-02 — Analyser les recettes par période, zone et moyen de paiement
**En tant que** comptable, **je veux** filtrer les recettes, **afin d'** analyser et de justifier mes chiffres.
**Priorité** Must · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** des filtres (période, site, zone, type de redevance, moyen de paiement), **quand** je les applique, **alors** les totaux, graphiques et listes se recalculent de façon cohérente.
- **Étant donné** la somme des paiements d'une période, **quand** je la compare au rapport de rapprochement, **alors** les deux concordent à l'unité près.
- **Étant donné** la distinction loyer / frais, **quand** je consulte les recettes, **alors** les frais de transaction sont isolés et n'entrent pas dans les recettes de l'institution (sauf prise en charge par elle).

### US-TDB-03 — Suivre la performance des agents
**En tant que** gestionnaire, **je veux** voir l'activité de chaque agent, **afin d'** organiser et d'encourager l'équipe.
**Priorité** Should · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** un agent, **quand** j'ouvre sa fiche, **alors** je vois : visites, paiements assistés, promesses tenues, montants recouvrés sur sa zone.
- **Étant donné** une période, **quand** je compare des agents, **alors** les indicateurs sont normalisés par taille de zone (pas de comparaison injuste).

### US-TDB-04 — Envoyer un rapport mensuel automatique au décideur
**En tant que** décideur, **je veux** recevoir chaque mois une synthèse en PDF, **afin de** suivre sans me connecter.
**Priorité** Should · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** la fin du mois, **quand** le rapport est généré, **alors** il tient sur 2 pages : chiffres clés, évolution par rapport au mois précédent, 5 plus gros impayés (nom masqué sauf droit), incidents et recommandations automatiques simples.
- **Étant donné** une liste de destinataires, **quand** le rapport est prêt, **alors** il est envoyé par e-mail et lien sécurisé.
- **Étant donné** un mois sans données, **quand** le rapport se génère, **alors** il indique clairement l'absence d'activité plutôt qu'un résultat vide.

### US-TDB-05 — Exporter les données
**En tant que** gestionnaire, **je veux** exporter les listes et rapports en Excel et PDF, **afin de** les partager et les archiver.
**Priorité** Must · **Lot** L1 · **Taille** S

**Critères d'acceptation**
- **Étant donné** un tableau filtré, **quand** j'exporte, **alors** le fichier reflète exactement les filtres actifs.
- **Étant donné** un export de plus de 10 000 lignes, **quand** il est demandé, **alors** il est préparé en arrière-plan et je suis notifié quand il est prêt.
- **Étant donné** des données sensibles, **quand** un export est fait, **alors** il est tracé (qui, quoi, quand) et limité aux rôles autorisés.

---

## ÉPOPÉE CON — Conformité, sécurité et audit

*Objectif : que la confiance soit démontrable à une mairie, un juriste ou un auditeur.*

### US-CON-01 — Tenir un journal d'audit infalsifiable
**En tant qu'**administrateur d'institution, **je veux** savoir qui a fait quoi et quand, **afin de** détecter et prouver toute irrégularité.
**Priorité** Must · **Lot** L1 · **Taille** L

**Critères d'acceptation**
- **Étant donné** toute action sensible (connexion, modification de montant, ajustement, remboursement, export, changement de rôle ou de compte de réception), **quand** elle est faite, **alors** une ligne d'audit est écrite : acteur, date, heure, adresse, avant, après, motif.
- **Étant donné** le journal, **quand** quiconque (y compris administrateur SamaPlace) tente de modifier ou supprimer une ligne, **alors** c'est techniquement impossible (écriture seule, chaînage par empreinte).
- **Étant donné** une recherche dans l'audit, **quand** je filtre par acteur, objet ou période, **alors** je retrouve les événements en moins de 3 secondes.
- **Étant donné** une période de conservation, **quand** elle expire, **alors** les lignes sont archivées selon la politique définie (minimum 5 ans pour les pièces financières, à confirmer).

### US-CON-02 — Sauvegarder et restaurer
**En tant qu'**administrateur SamaPlace, **je veux** des sauvegardes testées, **afin de** survivre à une panne ou à une erreur sans perdre de paiements.
**Priorité** Must · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** la production, **quand** la nuit arrive, **alors** une sauvegarde complète est faite et stockée dans un lieu distinct de l'hébergement principal, au Sénégal.
- **Étant donné** une exigence de perte de données maximale de 24 heures (objectif initial), **quand** un incident survient, **alors** on peut restaurer l'état de la veille au plus tard.
- **Étant donné** une restauration de test mensuelle, **quand** elle est exécutée sur un environnement isolé, **alors** elle réussit et son résultat est consigné.
- **Étant donné** une exigence de remise en service sous 4 heures, **quand** la restauration est répétée, **alors** la durée mesurée est inférieure à cette limite.

### US-CON-03 — Protéger les données sensibles
**En tant qu'**occupant, **je veux** que mes informations soient protégées, **afin de** ne pas craindre pour ma vie privée.
**Priorité** Must · **Lot** L1 · **Taille** L

**Critères d'acceptation**
- **Étant donné** toute communication, **quand** elle a lieu, **alors** elle est chiffrée (HTTPS, TLS 1.2 minimum).
- **Étant donné** les pièces d'identité et photos, **quand** elles sont stockées, **alors** elles sont chiffrées au repos et accessibles uniquement par des liens à durée limitée.
- **Étant donné** les journaux techniques, **quand** ils sont écrits, **alors** ils ne contiennent jamais de numéro complet de téléphone, code OTP, ni identifiant secret.
- **Étant donné** un test d'intrusion de base avant le pilote, **quand** il est réalisé, **alors** aucune faille critique ou élevée ne reste ouverte.
- **Étant donné** les secrets (clés d'API, signatures), **quand** ils sont stockés, **alors** ils ne sont jamais dans le code source ni dans un dépôt.

### US-CON-04 — Déclarer les traitements et tenir le registre
**En tant que** responsable conformité (SamaPlace), **je veux** un registre des traitements prêt pour la CDP, **afin de** respecter la loi n° 2008-12.
**Priorité** Must · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** chaque catégorie de donnée (identité, contact, paiement, photos, localisation), **quand** le registre est établi, **alors** il précise finalité, base légale, durée de conservation, destinataires et mesures de sécurité.
- **Étant donné** le début du pilote, **quand** il est lancé, **alors** la déclaration à la CDP est déposée (portée par la **porte de passage n° 3**).
- **Étant donné** une politique de confidentialité, **quand** elle est publiée, **alors** elle est lisible en français et en wolof, sans jargon.
- **Étant donné** un sous-traitant (hébergeur, SMS, agrégateur), **quand** il est utilisé, **alors** un contrat précise son rôle et ses obligations.

### US-CON-05 — Détecter les comportements frauduleux ou anormaux
**En tant que** gestionnaire, **je veux** être alerté des schémas suspects, **afin de** prévenir les détournements.
**Priorité** Should · **Lot** L1 · **Taille** L

**Critères d'acceptation**
- **Étant donné** des règles initiales, **quand** l'une d'elles se déclenche (nombreux ajustements par un même agent, changements de numéro en série, paiements répétés d'un même numéro pour plusieurs occupants, connexions depuis plusieurs lieux éloignés), **alors** une alerte est levée à l'administrateur.
- **Étant donné** une alerte, **quand** je la consulte, **alors** je vois le contexte, les événements liés et peux la marquer « vérifiée » ou « fraude confirmée ».
- **Étant donné** des tentatives de connexion répétées, **quand** un seuil est dépassé, **alors** l'adresse est temporairement bloquée.

### US-CON-06 — Exercer ses droits sur ses données
**En tant qu'**occupant, **je veux** pouvoir demander l'accès, la rectification ou l'effacement de mes données, **afin d'** exercer mes droits.
**Priorité** Should · **Lot** L1 · **Taille** M

**Critères d'acceptation**
- **Étant donné** une demande reçue (par l'application, SMS ou auprès d'un agent), **quand** elle est enregistrée, **alors** un dossier est créé avec un délai de réponse de 30 jours maximum.
- **Étant donné** une demande d'effacement, **quand** des obligations légales imposent de conserver certaines pièces, **alors** seules les données non soumises à ces obligations sont effacées et l'occupant est informé du motif de conservation.
- **Étant donné** une demande traitée, **quand** elle est clôturée, **alors** la réponse est conservée comme preuve.

---

## ÉPOPÉE LOG — Logements en location (Lot 2)

*Objectif : étendre la plateforme aux propriétaires et agences avec les mêmes briques (bien, occupant, échéance, paiement).*

### US-LOG-01 — Créer un parc de logements et ses locataires
**En tant que** propriétaire, **je veux** enregistrer mes logements et mes locataires déjà en place, **afin de** gérer mes loyers depuis un seul endroit.
**Priorité** Must · **Lot** L2 · **Taille** M

**Critères d'acceptation**
- **Étant donné** un compte propriétaire du palier « Particulier » (1 à 3 biens), **quand** je crée un 4ᵉ bien, **alors** le système propose de passer au palier « Standard ».
- **Étant donné** un logement, **quand** je le crée, **alors** je saisis adresse, type (studio, F2, F3…), loyer, charges, caution et jour d'échéance.
- **Étant donné** un locataire en place, **quand** je l'ajoute, **alors** il reçoit le SMS de bienvenue et de consentement comme un occupant d'institution.

### US-LOG-02 — Gérer le bail, la caution et les charges
**En tant que** propriétaire, **je veux** suivre la caution, les charges et les révisions de loyer, **afin d'** éviter les litiges à la sortie.
**Priorité** Should · **Lot** L2 · **Taille** M

**Critères d'acceptation**
- **Étant donné** une caution reçue, **quand** je l'enregistre, **alors** elle est suivie séparément du loyer avec son montant et sa date.
- **Étant donné** une fin de bail, **quand** je clôture, **alors** je saisis les retenues éventuelles avec justificatif et un état de sortie est émis.
- **Étant donné** une révision de loyer, **quand** je l'enregistre, **alors** le locataire en est notifié avec le préavis paramétré.

### US-LOG-03 — Payer son loyer et constituer son historique de bon payeur
**En tant que** locataire, **je veux** payer par mobile money et conserver un historique fiable, **afin de** prouver mon sérieux à de futurs bailleurs.
**Priorité** Must · **Lot** L2 · **Taille** M

**Critères d'acceptation**
- **Étant donné** un paiement confirmé, **quand** il est enregistré, **alors** il alimente mon historique avec date, montant et ponctualité.
- **Étant donné** mon historique, **quand** je demande une **attestation de bon payeur**, **alors** un PDF avec QR de vérification est généré, avec mon accord explicite.
- **Étant donné** une attestation, **quand** un tiers la scanne, **alors** il ne voit que ce que j'ai accepté de partager.

### US-LOG-04 — Suivre mon parc à distance (propriétaire de la diaspora)
**En tant que** propriétaire vivant à l'étranger, **je veux** voir qui a payé et recevoir des alertes, **afin de** gérer sans intermédiaire.
**Priorité** Should · **Lot** L2 · **Taille** M

**Critères d'acceptation**
- **Étant donné** un propriétaire à l'étranger, **quand** il se connecte, **alors** l'interface fonctionne avec les mêmes écrans et un fuseau horaire correct.
- **Étant donné** un paiement reçu ou un retard, **quand** l'événement survient, **alors** il reçoit une notification par e-mail ou WhatsApp.
- **Étant donné** un compte de réception, **quand** il est configuré, **alors** il peut être un compte mobile money local ou un compte accepté par l'agrégateur.

### US-LOG-05 — Gérer plusieurs propriétaires pour une agence
**En tant qu'**agence, **je veux** gérer les biens de plusieurs propriétaires, **afin de** leur rendre compte distinctement.
**Priorité** Could · **Lot** L2 · **Taille** L

**Critères d'acceptation**
- **Étant donné** des biens affectés à différents propriétaires mandants, **quand** je consulte les recettes, **alors** je peux les filtrer par mandant.
- **Étant donné** un mandant, **quand** je lui génère un relevé mensuel, **alors** il liste loyers encaissés, impayés et incidents du mois.
- **Étant donné** que les fonds vont sur le compte de chaque mandant, **quand** un paiement est reçu, **alors** SamaPlace n'a toujours aucun rôle dans le circuit de l'argent.

---

## ÉPOPÉE VIT — Vitrine d'annonces (Lot 2)

*Objectif : proposer des annonces fiables, réservées à des abonnés vérifiés.*

### US-VIT-01 — Vérifier un annonceur
**En tant qu'**administrateur SamaPlace, **je veux** vérifier l'identité d'un annonceur avant qu'il puisse publier, **afin de** limiter les fausses annonces.
**Priorité** Must · **Lot** L2 · **Taille** M

**Critères d'acceptation**
- **Étant donné** une demande d'option publication, **quand** l'annonceur fournit pièce d'identité et, pour une agence, preuve d'existence, **alors** le dossier passe en « à vérifier ».
- **Étant donné** un dossier validé, **quand** je l'approuve, **alors** l'annonceur reçoit un badge « Annonceur vérifié » et peut publier.
- **Étant donné** un dossier refusé, **quand** je le rejette, **alors** un motif est communiqué.

### US-VIT-02 — Publier une annonce
**En tant qu'**annonceur vérifié, **je veux** publier un bien vacant avec photos et description, **afin de** trouver un locataire.
**Priorité** Must · **Lot** L2 · **Taille** L

**Critères d'acceptation**
- **Étant donné** un bien vacant, **quand** je crée l'annonce, **alors** les champs obligatoires sont : type, quartier, loyer, surface, au moins une photo, contact.
- **Étant donné** une annonce soumise, **quand** elle est enregistrée, **alors** elle passe par modération avant publication (US-VIT-03).
- **Étant donné** un bien loué via SamaPlace, **quand** le locataire est affecté, **alors** l'annonce est retirée automatiquement.

### US-VIT-03 — Modérer les annonces
**En tant que** modérateur SamaPlace, **je veux** valider ou refuser les annonces, **afin de** garantir leur qualité.
**Priorité** Must · **Lot** L2 · **Taille** M

**Critères d'acceptation**
- **Étant donné** une annonce soumise, **quand** je l'ouvre, **alors** je vois les contrôles automatiques (photos dupliquées sur d'autres annonces, loyer très éloigné du marché, mots suspects).
- **Étant donné** ma décision, **quand** je valide ou refuse, **alors** l'annonceur est notifié avec le motif.
- **Étant donné** un délai cible de 24 heures, **quand** il est dépassé, **alors** l'annonce remonte en priorité dans la file.

### US-VIT-04 — Consulter et rechercher les annonces
**En tant que** visiteur, **je veux** chercher des annonces sans créer de compte, **afin de** trouver un logement ou un local.
**Priorité** Must · **Lot** L2 · **Taille** L

**Critères d'acceptation**
- **Étant donné** des filtres (ville, quartier, type, budget), **quand** je lance la recherche, **alors** les résultats s'affichent en moins de 3 secondes avec photo, loyer et badge « vérifié ».
- **Étant donné** une page d'annonce, **quand** je l'ouvre, **alors** elle est lisible sur petit écran et indexable par les moteurs de recherche.
- **Étant donné** un clic sur « Contacter », **quand** je le fais, **alors** WhatsApp ou l'appel s'ouvre avec un message pré-rempli, et le clic est compté.

### US-VIT-05 — Signaler une annonce suspecte
**En tant que** visiteur, **je veux** signaler une annonce douteuse, **afin de** protéger les autres.
**Priorité** Should · **Lot** L2 · **Taille** S

**Critères d'acceptation**
- **Étant donné** une annonce, **quand** je clique sur « Signaler » et choisis un motif, **alors** le modérateur est alerté.
- **Étant donné** 3 signalements indépendants, **quand** le seuil est atteint, **alors** l'annonce est masquée en attente d'examen.

### US-VIT-06 — Booster une annonce
**En tant qu'**annonceur, **je veux** mettre mon annonce en avant pour 7 jours, **afin d'** être vu plus vite.
**Priorité** Could · **Lot** L2 · **Taille** M

**Critères d'acceptation**
- **Étant donné** une annonce publiée, **quand** je choisis un boost, **alors** le prix (hypothèse : 500 à 1 000 F pour 7 jours) est affiché avant paiement.
- **Étant donné** un boost payé, **quand** il est actif, **alors** l'annonce apparaît en tête avec la mention « Mise en avant ».
- **Étant donné** la fin des 7 jours, **quand** elle est atteinte, **alors** le boost s'arrête automatiquement et un résumé de performance est envoyé.

**Règles et notes** : aucune publicité ou bannière n'apparaît jamais dans les espaces de gestion des clients.

---

## ÉPOPÉE MON — Monétisation et métriques SaaS (Lot 2)

*Objectif : facturer les abonnements et piloter l'entreprise avec les bons chiffres.*

### US-MON-01 — Facturer les abonnements et licences
**En tant qu'**administrateur SamaPlace, **je veux** que les abonnements et licences soient facturés et encaissés automatiquement, **afin de** réduire le travail manuel.
**Priorité** Must · **Lot** L2 · **Taille** L

**Critères d'acceptation**
- **Étant donné** un abonnement mensuel, **quand** la date de facturation arrive, **alors** une facture est émise et envoyée, et le paiement est proposé par mobile money.
- **Étant donné** une licence annuelle, **quand** elle est émise, **alors** elle peut être payée par virement ou mobile money avec rapprochement.
- **Étant donné** le principe « aucune commission », **quand** une facture est générée, **alors** elle ne dépend jamais du montant des loyers encaissés.
- **Étant donné** un impayé d'abonnement, **quand** il dépasse 15 jours, **alors** la procédure de relance puis de suspension (US-ADM-04) s'enclenche.

**Règles et notes** : flux **distinct** de celui des loyers (voir principe de double flux).

### US-MON-02 — Parrainage et mois offert
**En tant qu'**abonné, **je veux** parrainer un autre propriétaire, **afin d'**obtenir un mois offert.
**Priorité** Could · **Lot** L2 · **Taille** M

**Critères d'acceptation**
- **Étant donné** mon code de parrainage, **quand** un filleul souscrit et paie son premier mois, **alors** un mois m'est offert automatiquement.
- **Étant donné** des tentatives d'abus (auto-parrainage, mêmes coordonnées), **quand** elles sont détectées, **alors** la récompense est refusée.

### US-MON-03 — Piloter les indicateurs SaaS
**En tant qu'**équipe SamaPlace, **je veux** voir nos indicateurs clés, **afin de** décider avec des chiffres et convaincre des financeurs.
**Priorité** Must · **Lot** L2 · **Taille** M

**Critères d'acceptation**
- **Étant donné** le tableau de pilotage interne, **quand** je l'ouvre, **alors** je vois : clients actifs, revenu mensuel récurrent (MRR), résiliations, conversion pilote vers licence, taux d'adoption des paiements, paiements traités.
- **Étant donné** un client inactif depuis 14 jours, **quand** le seuil est atteint, **alors** il est signalé « à risque » dans la console.
- **Étant donné** ces indicateurs, **quand** je les exporte, **alors** ils sont cohérents avec le modèle financier du business plan (mêmes définitions).

### US-MON-04 — Gérer les conditions générales et les contrats en ligne
**En tant qu'**administrateur d'institution, **je veux** accepter en ligne le contrat SaaS et ses mises à jour, **afin d'** avoir un cadre clair.
**Priorité** Should · **Lot** L2 · **Taille** M

**Critères d'acceptation**
- **Étant donné** une nouvelle version des conditions, **quand** je me connecte, **alors** je dois les accepter pour continuer, avec date et version enregistrées.
- **Étant donné** le contrat, **quand** je le consulte, **alors** je retrouve le périmètre, les engagements de disponibilité, le rôle de sous-traitant de SamaPlace et la politique de données.

---

## 4. Catalogue des « cas tordus » et stories qui les couvrent

Ces situations réelles font échouer les projets de terrain. Chacune doit être couverte par un test automatisé ou un test manuel documenté avant le pilote.

| # | Situation | Risque | Stories concernées |
| --- | --- | --- | --- |
| 1 | Le commerçant appuie deux fois sur « Payer » | Double débit | US-PAY-04 |
| 2 | Le réseau coupe en plein paiement | Paiement fait mais non vu | US-PAY-05, US-PAY-08 |
| 3 | Le webhook de l'agrégateur est perdu ou arrive en triple | Paiement manquant ou dupliqué | US-PAY-03, US-PAY-04, US-PAY-08 |
| 4 | Le commerçant paie le mauvais mois ou le mauvais emplacement | Litige | US-PAY-09, US-ECH-04 |
| 5 | Le SMS de reçu n'arrive pas | Absence de preuve | US-REC-02, US-REC-03 |
| 6 | Un faux reçu circule | Fraude | US-REC-01, US-REC-03 |
| 7 | Un agent modifie un montant pour le compte d'un ami | Détournement interne | US-AUT-04, US-ECH-05, US-CON-01, US-CON-05 |
| 8 | Un occupant change de numéro | Prise de contrôle ou perte d'accès | US-AUT-05 |
| 9 | Un tiers paie pour un occupant | Mauvaise affectation | US-PAY-07 |
| 10 | L'agent travaille hors ligne toute la journée | Perte de saisie, conflits | US-AGT-02, US-AGT-04 |
| 11 | L'occupant a payé pendant que l'agent notait « promesse » | Information contradictoire | US-AGT-04 |
| 12 | Le fichier Excel d'import est mal formé | Données corrompues | US-PAR-03, US-OCC-02 |
| 13 | L'institution cesse de payer sa licence | Occupants pénalisés | US-ADM-04, US-MON-01 |
| 14 | Une institution voit les données d'une autre | Faute grave | US-ADM-01, US-CON-03 |
| 15 | Le téléphone d'un agent est volé | Fuite de données | US-AGT-02, US-AUT-06 |
| 16 | Les frais de l'agrégateur augmentent | Marge ou adoption | US-PAR-04, module de paiement interchangeable |
| 17 | L'opérateur SMS est en panne | Plus de reçus ni de codes | US-REC-06, US-AUT-01 |
| 18 | Un trop-perçu est constaté | Écart de caisse | US-PAY-09 |

---

## 5. Critères go / no-go du pilote (proposition à valider)

Le pilote dure 1 mois de tests sur le campus, puis 2 mois d'observation. La conversion en licence est décidée sur des **chiffres**, pas sur des impressions.

> **Important** : les seuils ci-dessous sont des **propositions de départ**. Ils doivent être confirmés avec le CROUS-T, et une **mesure de référence** (situation avant SamaPlace) doit être relevée avant le lancement.

| Indicateur | Définition | Seuil « go » proposé | Seuil d'alerte |
| --- | --- | --- | --- |
| Adoption du paiement mobile | Part des échéances payées via SamaPlace | ≥ 60 % au 3ᵉ mois | < 30 % |
| Taux de recouvrement | Montants encaissés / montants dus à J+30 | Amélioration d'au moins 10 points vs référence | Aucune amélioration |
| Délai moyen de paiement | Jours entre l'échéance et le paiement | Réduction de 30 % vs référence | Aucune réduction |
| Intégrité des paiements | Doubles paiements ou paiements perdus | **0** | ≥ 1 non corrigé sous 48 h |
| Qualité du rapprochement | Écarts non expliqués au-delà de 48 h | **0** | ≥ 1 |
| Litiges sans preuve | Nombre de litiges « j'ai payé / pas payé » non résolus par reçu | Baisse de 80 % vs référence | Aucune baisse |
| Disponibilité | Service disponible pendant les heures d'activité (7 h à 20 h) | ≥ 99 % | < 97 % |
| Satisfaction commerçants | Note moyenne (échantillon ≥ 30) | ≥ 4 / 5 | < 3 / 5 |
| Satisfaction gestionnaires | Note moyenne | ≥ 4 / 5 | < 3 / 5 |
| Temps de formation | Durée pour qu'un agent soit autonome | ≤ 1 heure | > 3 heures |
| Signalements traités | Part traitée dans le délai cible | ≥ 80 % | < 50 % |
| Intention de contractualiser | Engagement écrit du CROUS-T pour la licence | Oui | Non |

---

## 6. Traçabilité : du business plan aux stories

| Promesse ou élément du business plan | Stories |
| --- | --- |
| Suivi des biens et des occupants | US-PAR-01 à 03, US-OCC-01 à 06 |
| Paiement par mobile money avec reçu immédiat | US-PAY-01 à 07, US-REC-01 à 03 |
| Tableau de bord en temps réel | US-TDB-01 à 05 |
| Rappels automatiques | US-REC-04, US-IMP-02 |
| Signalement des problèmes avec photo | US-SIG-01 à 05 |
| Vitrine d'annonces réservée aux abonnés vérifiés | US-VIT-01 à 06 |
| Abonnements par paliers et licences annuelles | US-ADM-02, US-MON-01 |
| Aucune commission sur les paiements | US-MON-01, principe de double flux |
| SamaPlace ne détient jamais l'argent | US-PAR-06, US-PAY-01, US-PAY-03 |
| Frais à la charge du payeur, affichés avant validation | US-PAR-04, US-PAY-01 |
| Reçus et rappels par SMS (sans smartphone) | US-REC-02, US-REC-04, US-PAY-06, US-PAY-07 |
| Mode hors ligne pour les agents | US-AGT-02, US-AGT-04 |
| Hébergement au Sénégal, conformité CDP | US-CON-02 à 04, US-CON-06 |
| Sécurité (accès par rôle, double authentification, traçabilité) | US-AUT-02, US-AUT-04, US-CON-01 |
| Module de paiement interchangeable | US-PAY-03, cas tordu n° 16 |
| Export et réversibilité des données | US-ADM-06, US-ADM-07 |
| Interface très simple, formation sur place | Definition of Done §1.4, US-ECH-02, US-AGT-01 |

---

## 7. Portes de passage (conditions préalables du business plan)

Chaque condition bloque un ensemble précis de stories. Tant qu'elle n'est pas levée, ces stories peuvent être développées et testées en préproduction, mais **pas ouvertes à de vrais utilisateurs**.

| Porte | Condition | Stories bloquées en production |
| --- | --- | --- |
| P1 | Convention de pilote signée avec le CROUS-T | Toutes les stories L1 (déploiement réel) |
| P2 | Montage de paiement validé par un juriste (BCEAO, instruction n° 001-01-2024) | US-PAR-06, US-PAY-01 à 09 |
| P3 | Déclaration des traitements à la CDP (loi n° 2008-12) | US-OCC-04, US-CON-04, toute collecte de données réelles |
| P4 | Nom vérifié auprès de l'OAPI | Dépôt de marque, nom de domaine, communication publique |
| P5 | Tarifs réels de l'agrégateur confirmés | US-PAY-01, US-PAR-04 (affichage des frais), modèle financier |

---

## 8. Glossaire

| Terme | Définition |
| --- | --- |
| Agrégateur | Prestataire agréé qui relie la plateforme à plusieurs opérateurs mobile money (PayDunya). |
| Bien | Emplacement, local, boutique ou logement géré dans la plateforme. |
| Échéance | Montant dû pour un bien, un occupant et une période donnée. |
| Idempotence | Propriété garantissant qu'une même opération répétée produit un seul effet (un seul paiement, un seul reçu). |
| Institution | Client de SamaPlace (CROUS, mairie, centre commercial, agence). |
| MoSCoW | Méthode de priorisation : Must, Should, Could, Won't. |
| Multi-tenant | Une même plateforme sert plusieurs clients dont les données restent strictement séparées. |
| Occupant | Commerçant ou locataire qui occupe un bien. |
| OTP | Code à usage unique reçu par SMS. |
| Rapprochement | Contrôle comparant les paiements de SamaPlace à ceux de l'agrégateur. |
| Tenant | Espace étanche d'un client dans la plateforme. |
| Webhook | Message automatique envoyé par l'agrégateur pour confirmer un paiement. |

---

## 9. Décisions ouvertes à trancher

| # | Question | Recommandation provisoire | Impact |
| --- | --- | --- | --- |
| D1 | L'encaissement en espèces par l'agent est-il toléré pendant le pilote ? | Non par défaut. Si oui, le limiter à une option par institution avec double contrôle et versement tracé. | US-PAY-06, confiance, conformité |
| D2 | Un client suspendu peut-il continuer à faire payer ses occupants ? | Oui, pour ne pas pénaliser les occupants. À valider avec le juriste. | US-ADM-04 |
| D3 | Une seule application Flutter (agents et occupants) ou deux ? | Une seule avec profils, plus la page web légère de paiement par lien SMS. | US-PAY-07, US-AGT-01, charge de maintenance |
| D4 | Durée de conservation des données et pièces comptables | À confirmer (5 ans proposés pour les pièces financières). | US-CON-01, US-ADM-07 |
| D5 | Qui supporte les frais de transaction par défaut au pilote ? | Le payeur, avec option de prise en charge par l'institution. | US-PAR-04, adoption |
| D6 | Le wolof est-il écrit (SMS, écrans) ou seulement audio ? | Écrit pour les SMS et écrans clés au pilote, audio en lot ultérieur. | US-REC-06, US-OCC-04 |
| D7 | Pénalités de retard : autorisées par le CROUS-T ? | À demander à l'institution avant paramétrage. | US-PAR-04, US-ECH-05 |
| D8 | Paiement partiel et paiement d'avance autorisés par défaut ? | Oui, paramétrables par institution. | US-ECH-03, US-ECH-04 |
| D9 | Géolocalisation des visites d'agents | Désactivée par défaut, activable. | US-AGT-03, vie privée |
| D10 | Niveau d'isolation technique des données (base commune ou base par client) | Base commune avec identifiant client au pilote. | US-ADM-01, US-CON-03 |

---

## 10. Récapitulatif chiffré

| Lot | Stories | Must | Should | Could |
| --- | --- | --- | --- | --- |
| L1 (pilote) | 72 | 48 | 20 | 4 |
| L2 (extension) | 15 | 8 | 4 | 3 |
| **Total** | **87** | **56** | **24** | **7** |

> **Note** : deux stories de taille XL (US-PAY-01 et US-AGT-02) doivent être découpées avant d'entrer en sprint ; le nombre de stories augmentera d'autant. Le lot L1 contient 48 stories « Must » : c'est une charge importante pour six étudiants en 3 mois de développement. Le périmètre exact du pilote est à arbitrer (voir recommandation ci-dessous).

### Recommandation de périmètre pour tenir le calendrier

Si l'équipe ne peut pas livrer les 48 stories « Must » du lot L1 en 3 mois, il faut arbitrer **dans les Must eux-mêmes**. Voici les candidats au report, car un contournement manuel existe pour un site pilote de petite taille :

| Story | Contournement possible au pilote |
| --- | --- |
| US-PAR-03, US-OCC-02 (imports en lot) | Saisie manuelle ou import préparé par l'équipe SamaPlace pour le seul CROUS-T |
| US-ADM-06 (export complet) | Export réalisé à la demande par l'équipe technique |
| US-TDB-02 (analyse fine des recettes) | Tableau de bord simple (US-TDB-01) et export brut (US-TDB-05) |
| US-SIG-05 (recherche automatique du paiement non enregistré) | Traitement manuel par le comptable avec la référence de transaction |
| US-PAY-09 (réaffectation et remboursement) | Procédure manuelle documentée, avec double validation et trace d'audit |

À l'inverse, **ne se reportent pas** : l'isolation des données (US-ADM-01), le paiement et sa fiabilité (US-PAY-01, 03, 04, 05, 08), les reçus avec QR (US-REC-01 à 03), le mode hors ligne (US-AGT-02, 04), l'audit (US-CON-01) et les sauvegardes (US-CON-02). C'est ce qui fait la confiance dans le produit.

---

*Fin du document — version 0.1. Prochaines étapes : relecture par l'équipe, arbitrage des décisions ouvertes (§9), découpage des stories XL, puis passage au cahier des charges détaillé (exigences non fonctionnelles, architecture, plan de recette).*
