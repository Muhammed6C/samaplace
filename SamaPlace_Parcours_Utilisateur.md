# SamaPlace — Parcours utilisateur

**Plateforme SaaS de gestion numérique des espaces marchands et des loyers · Sénégal**

| Rubrique | Valeur |
| --- | --- |
| Version | 0.1 (brouillon pour discussion) |
| Date | 15 décembre 2026 |
| Document lié | `SamaPlace_User_Stories.md` (les identifiants `US-XXX-NN` renvoient à ce document) |
| Statut | À valider avec l'équipe fondatrice, puis à tester avec de vrais utilisateurs du campus |

> **Note sur les personnages** : les prénoms et situations des personas ci-dessous sont **fictifs**. Ils sont construits à partir du business plan pour rendre les parcours concrets. Ils doivent être remplacés par des profils réels dès les premiers entretiens terrain au CROUS-T.

---

## 1. À quoi sert ce document

Les user stories décrivent **ce que le système doit faire**. Ce document décrit **ce que vit la personne**, minute après minute : ce qu'elle voit, ce qu'elle pense, ce qui peut la bloquer et ce que le produit fait pour la rassurer.

Il sert à :

1. concevoir les écrans et les messages dans le bon ordre, avant de dessiner quoi que ce soit ;
2. repérer les **moments de vérité** : les instants où la confiance se gagne ou se perd ;
3. préparer les tests utilisateurs sur le terrain (un parcours = un scénario de test) ;
4. relier chaque étape aux user stories pour ne rien oublier au développement.

### 1.1 Comment lire un parcours

Chaque parcours suit le même modèle :

| Bloc | Contenu |
| --- | --- |
| **Fiche** | Persona, déclencheur, objectif, lot, conditions de départ, résultat attendu |
| **Schéma** | Vue d'ensemble de l'expérience (courbe d'émotion ou séquence) |
| **Étapes détaillées** | Tableau : étape, action, canal ou écran, émotion, friction possible, réponse du produit, stories liées |
| **Moment de vérité** | L'instant qui décide de la confiance |
| **Variantes et cas dégradés** | Ce qui se passe quand tout ne se passe pas bien |
| **Indicateurs** | Comment on mesure que le parcours fonctionne |

### 1.2 Échelle d'émotion

| Score | Sens | Exemple |
| --- | --- | --- |
| 5 | Soulagé, fier, confiant | « Mon reçu est arrivé, c'est réglé. » |
| 4 | Satisfait, à l'aise | « C'était simple. » |
| 3 | Neutre, concentré | « Je fais ce que je dois faire. » |
| 2 | Hésitant, inquiet | « Est-ce que ça a vraiment marché ? » |
| 1 | Frustré, méfiant, en colère | « J'ai payé et rien n'apparaît. » |

### 1.3 Canaux utilisés

| Canal | Qui l'utilise | Particularité |
| --- | --- | --- |
| **Application mobile** (Flutter) | Agents, occupants avec smartphone | Fonctionne hors ligne pour l'agent |
| **Page web légère** (lien SMS) | Occupants sans application | Moins de 150 Ko, sans compte |
| **SMS** | Tous les occupants | Reçus, rappels, codes de connexion |
| **Tableau de bord web** (React) | Gestionnaires, comptables, décideurs, administrateurs | Ordinateur et tablette |
| **Console SamaPlace** | Équipe SamaPlace | Création de clients, support |
| **Téléphone et visite** | Agents et occupants | Le contact humain reste central au démarrage |
| **WhatsApp** | Support, annonceurs (lot 2) | Canal de proximité |

---

## 2. Personas

### 2.1 Lot 1 — Pilote du campus

#### Awa Sow — commerçante avec smartphone *(ACT-07)*

| | |
| --- | --- |
| **Profil** | 29 ans, tient une boutique de produits cosmétiques sur le campus social. Smartphone Android d'entrée de gamme, utilise Wave et Orange Money tous les jours. |
| **Ce qu'elle veut** | Payer sa redevance sans perdre une demi-heure, et garder une preuve. |
| **Ce qu'elle craint** | Les frais cachés, le paiement « avalé » sans trace, le litige avec un agent. |
| **Contraintes** | Forfait de données limité, réseau instable aux heures de pointe, peu de temps entre deux clients. |
| **Langue** | Wolof à l'oral, français à l'écrit. |
| **Citation** | « Si je paie, je veux que ça se voie tout de suite, et que personne ne puisse dire le contraire. » |

#### Moussa Ndiaye — commerçant sans smartphone *(ACT-07)*

| | |
| --- | --- |
| **Profil** | 54 ans, vend des fournitures et des boissons. Téléphone simple, reçoit des SMS, utilise Orange Money par code (USSD) avec l'aide de ses enfants. |
| **Ce qu'il veut** | Ne pas être exclu parce qu'il n'a pas le « bon » téléphone. |
| **Ce qu'il craint** | Ne pas comprendre l'outil, être piégé, perdre son emplacement à cause d'un malentendu. |
| **Contraintes** | Lit difficilement les écrans, préfère parler à quelqu'un, méfiant envers ce qui est nouveau. |
| **Langue** | Wolof avant tout. |
| **Citation** | « Montre-moi comment ça marche, et dis-moi que je suis protégé. » |

#### Ibrahima Faye — agent de terrain *(ACT-05)*

| | |
| --- | --- |
| **Profil** | 26 ans, étudiant en fin de cycle et agent à temps partiel du CROUS-T. Smartphone correct, données limitées. |
| **Ce qu'il veut** | Une tournée claire, des outils qui marchent sans réseau, ne plus manipuler d'argent. |
| **Ce qu'il craint** | Être accusé d'un écart de caisse, perdre ses saisies, perdre du temps à ressaisir. |
| **Contraintes** | Marche toute la journée, réseau absent dans certains bâtiments, batterie limitée. |
| **Citation** | « Si je note quelque chose et que ça disparaît, je n'utilise plus l'application. » |

#### Mame Diarra Diop — gestionnaire et comptable du site *(ACT-04)*

| | |
| --- | --- |
| **Profil** | 41 ans, responsable des recettes du campus. Habituée à Excel et aux carnets à souche. Ordinateur de bureau. |
| **Ce qu'elle veut** | Savoir qui a payé, réconcilier ses chiffres sans y passer des jours, justifier ses comptes. |
| **Ce qu'elle craint** | Les écarts inexpliqués, les erreurs dont elle sera tenue responsable, un outil qui complique son travail. |
| **Contraintes** | Doit rendre des comptes à sa direction, pas de formation technique, peu de temps pour apprendre. |
| **Citation** | « Si le logiciel dit une chose et la banque une autre, c'est moi qu'on appelle. » |

#### Dr Cheikh Fall — directeur / décideur *(ACT-06)*

| | |
| --- | --- |
| **Profil** | 52 ans, dirige le CROUS-T. Décide de signer la licence. Peu de temps, lit des synthèses. |
| **Ce qu'il veut** | Des recettes sécurisées, des chiffres fiables, une image de modernisation. |
| **Ce qu'il craint** | Un projet qui promet beaucoup, déçoit, et lui est reproché. |
| **Contraintes** | Doit justifier la dépense devant sa tutelle, cycle budgétaire annuel. |
| **Citation** | « Montrez-moi des chiffres, pas des promesses. » |

#### Administrateur SamaPlace *(ACT-01)* et support *(ACT-02)*

| | |
| --- | --- |
| **Profil** | Fondateurs et stagiaires. Créent les clients, répondent aux demandes, surveillent la plateforme. |
| **Ce qu'ils veulent** | Onboarder un client sans écrire une ligne de code, résoudre vite un problème. |
| **Ce qu'ils craignent** | Un incident de paiement, une fuite de données, un client qui se plaint sans qu'ils comprennent pourquoi. |

### 2.2 Lot 2 — Extension

#### Cheikh Thiam — propriétaire de la diaspora *(ACT-09)*
Vit à l'étranger, possède trois logements à Thiès et Dakar. Veut recevoir ses loyers à date sans dépendre d'un intermédiaire, et voir qui a payé depuis son téléphone.

#### Fatou Gueye — locataire *(ACT-08)*
Jeune salariée, locataire d'un F2. Veut payer simplement et pouvoir prouver qu'elle est une bonne payeuse pour son prochain logement.

#### Agence Teranga Immo — annonceur *(ACT-09)*
Petite agence qui veut publier des biens vacants et se démarquer des fausses annonces des réseaux sociaux.

---

## 3. Carte d'ensemble des parcours

| ID | Parcours | Persona principal | Lot | Stories principales |
| --- | --- | --- | --- | --- |
| P01 | Signer et ouvrir l'espace d'un client | Administrateur SamaPlace, directeur | L1 | ADM-01, ADM-02, AUT-03 |
| P02 | Mettre en place son site (biens, règles, compte de réception) | Administrateur d'institution | L1 | PAR-01 à 06, AUT-02 |
| P03 | Entrer dans SamaPlace en tant qu'occupant | Awa, Moussa | L1 | OCC-01 à 04, AUT-01 |
| P04 | Payer sa redevance depuis l'application | Awa | L1 | ECH-02, PAY-01 à 04, REC-01, REC-02 |
| P05 | Payer depuis un simple lien SMS | Moussa et son fils Ousmane | L1 | PAY-07, REC-02 |
| P06 | Payer avec l'aide d'un agent | Moussa, Ibrahima | L1 | PAY-06, REC-02 |
| P07 | Quand le paiement ne passe pas ou tarde | Awa | L1 | PAY-05, PAY-08, SIG-05 |
| P08 | Une journée de tournée, avec et sans réseau | Ibrahima | L1 | AGT-01 à 06 |
| P09 | Traiter un impayé, de la relance à la résolution | Mame Diarra, Ibrahima, un occupant en retard | L1 | REC-04, IMP-01 à 04, ECH-05 |
| P10 | Signaler un problème et le voir résolu | Awa | L1 | SIG-01 à 04 |
| P11 | « J'ai payé mais ce n'est pas enregistré » | Awa, Mame Diarra | L1 | SIG-05, PAY-08, PAY-09 |
| P12 | Clôturer le mois et rapprocher les comptes | Mame Diarra | L1 | PAY-08, TDB-02, TDB-05, PAY-09 |
| P13 | Piloter le site et rendre compte | Dr Fall | L1 | TDB-01, TDB-04 |
| P14 | Perdre son téléphone ou changer de numéro | Awa | L1 | AUT-05, AUT-06 |
| P15 | Départ ou transfert d'un occupant | Mame Diarra | L1 | OCC-05, OCC-06 |
| P16 | Assistance et incident | Support SamaPlace | L1 | ADM-05, CON-01, CON-05 |
| P17 | Fin de contrat : export puis effacement | Administrateur d'institution | L1 | ADM-06, ADM-07 |
| P18 | Suivre ses loyers depuis l'étranger | Cheikh | L2 | LOG-01, LOG-04 |
| P19 | Louer, payer et prouver son sérieux | Fatou | L2 | LOG-03 |
| P20 | Vérifier, publier et booster une annonce | Agence Teranga Immo | L2 | VIT-01 à 03, VIT-06 |
| P21 | Chercher un logement et contacter un annonceur | Visiteur | L2 | VIT-04, VIT-05 |

### 3.1 Vue chronologique : la vie d'un client

```mermaid
flowchart LR
    A[Convention signée] --> B[P01 Ouverture de l'espace]
    B --> C[P02 Mise en place du site]
    C --> D[P03 Entrée des occupants]
    D --> E[Cycle mensuel]
    E --> F[P04-P07 Paiement]
    E --> G[P08 Tournée de l'agent]
    E --> H[P09 Impayés]
    E --> I[P10-P11 Signalements]
    F --> J[P12 Clôture et rapprochement]
    H --> J
    J --> K[P13 Pilotage]
    K --> E
    K --> L[P17 Fin de contrat]
```

---

## 4. Principes qui guident tous les parcours

Ces sept règles viennent des peurs et des contraintes des personas. Chaque écran doit pouvoir s'y référer.

| # | Principe | Ce que cela implique concrètement |
| --- | --- | --- |
| 1 | **Toujours dire où l'on en est** | Chaque paiement, signalement ou synchronisation affiche un état clair (reçu, en cours, confirmé, échoué). Jamais d'écran muet. |
| 2 | **Jamais de surprise sur l'argent** | Le montant exact, les frais et le total sont affichés **avant** validation, et détaillés séparément sur le reçu. |
| 3 | **La preuve avant tout** | Chaque paiement produit un reçu vérifiable (numéro + QR) dans les secondes qui suivent. |
| 4 | **Un parcours doit survivre à une coupure** | Réseau perdu, application fermée, SMS non reçu : on retrouve l'état réel en revenant, sans repayer. |
| 5 | **Le smartphone n'est pas obligatoire** | Tout occupant peut payer et recevoir sa preuve avec un téléphone simple, seul ou avec un agent. |
| 6 | **Parler comme les gens parlent** | Phrases courtes, vocabulaire du quotidien, wolof pour les messages clés, pictogrammes à côté du texte. |
| 7 | **Chaque action sensible laisse une trace** | Ajustement, remboursement, accès du support, changement de numéro : qui, quand, pourquoi. |

### 4.1 Moments de vérité du produit

| Moment | Pourquoi il décide de tout |
| --- | --- |
| Le premier reçu reçu par un occupant | Il transforme la méfiance en confiance, ou l'inverse. |
| Le premier paiement « en attente » | S'il est bien géré, il prouve le sérieux du produit. S'il est mal géré, il détruit la confiance. |
| Le premier rapprochement sans écart | C'est ce que la comptable retient. |
| Le premier rapport mensuel au directeur | C'est ce qui déclenche la licence. |
| La première fois qu'un agent perd le réseau en tournée | Si rien n'est perdu, il adopte l'outil. |

---

# PARTIE A — Mettre en route un client

---

## P01 — Signer et ouvrir l'espace d'un client

| Fiche | |
| --- | --- |
| **Personas** | Administrateur SamaPlace (créateur), Dr Fall (signataire), Mame Diarra (premier administrateur de l'institution) |
| **Déclencheur** | La convention de pilote avec le CROUS-T est signée (porte de passage P1) |
| **Objectif** | Passer de « contrat signé » à « premier administrateur connecté et protégé » en moins d'une heure |
| **Lot** | L1 |
| **Résultat attendu** | Un espace étanche existe, la licence est enregistrée, le premier administrateur est connecté avec la double authentification activée |

### Schéma d'expérience

```mermaid
journey
    title P01 - Ouverture de l'espace du CROUS-T
    section Côté SamaPlace
      Créer l'espace du client: 4: Administrateur SamaPlace
      Attribuer la licence et les options: 4: Administrateur SamaPlace
      Envoyer l'invitation par SMS: 4: Administrateur SamaPlace
    section Côté institution
      Recevoir le SMS d'invitation: 3: Mame Diarra
      Créer son mot de passe: 3: Mame Diarra
      Activer la double authentification: 2: Mame Diarra
      Découvrir l'espace et la liste de démarrage: 4: Mame Diarra
      Inviter son équipe: 4: Mame Diarra
```

### Étapes détaillées

| # | Action de la personne | Canal / écran | Émotion | Friction ou risque | Réponse du produit | Stories |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | L'administrateur SamaPlace saisit nom, type, contact principal et licence | Console SamaPlace | 4 | Doublon d'institution, mauvaise saisie du numéro du contact | Détection de doublon probable ; validation du format du numéro ; aperçu avant création | US-ADM-01 |
| 2 | Il choisit la licence (taille du site) et les options (signalements, SMS en wolof ; vitrine désactivée) | Console | 4 | Se tromper de palier | Quotas affichés clairement, modifiables avec trace | US-ADM-02, US-ADM-03 |
| 3 | Il envoie l'invitation | Console | 4 | Invitation envoyée au mauvais numéro | SMS à durée limitée (72 h), renvoi possible, mention du nom de l'institution | US-ADM-01 |
| 4 | Mame Diarra reçoit un SMS et clique sur le lien | SMS puis web | 3 | Méfiance : « est-ce une arnaque ? » | Expéditeur identifiable, message court qui cite le CROUS-T et SamaPlace, avertissement « ne partagez jamais ce code » | US-ADM-01, US-AUT-03 |
| 5 | Elle crée son mot de passe | Web | 3 | Règles de mot de passe trop strictes ou incompréhensibles | Règles affichées en clair pendant la saisie, indicateur de force | US-AUT-02 |
| 6 | Elle configure la double authentification | Web | 2 | **Premier point de friction** : sentiment de complexité | Explication en une phrase du pourquoi (« protéger les recettes »), choix SMS ou application, codes de secours à conserver | US-AUT-02 |
| 7 | Elle arrive sur un espace vide | Tableau de bord | 3 | « Par où commencer ? » | Liste de démarrage guidée : sites, biens, règles, compte de réception, équipe | *Écart G3 (voir §8)* |
| 8 | Elle invite ses collègues (agents, comptable, décideur) avec un rôle | Tableau de bord | 4 | Se tromper de rôle et donner trop de droits | Rôles décrits en une ligne chacun, droits visibles avant d'envoyer | US-AUT-03, US-AUT-04 |

### Moment de vérité
**La première connexion de Mame Diarra.** Si elle comprend en 5 minutes ce qu'elle doit faire ensuite, SamaPlace est perçu comme un outil simple. Si elle se retrouve devant un écran vide et deux étapes de sécurité sans explication, elle appellera l'équipe et la perception de complexité s'installera.

### Variantes et cas dégradés
| Situation | Parcours alternatif |
| --- | --- |
| Invitation expirée | Lien d'expiration explicite + bouton « Demander une nouvelle invitation » |
| Numéro incorrect | L'administrateur SamaPlace corrige et renvoie ; l'ancien lien est invalidé |
| Téléphone perdu pendant la configuration 2FA | Utilisation d'un code de secours, sinon réinitialisation par l'administrateur SamaPlace avec vérification d'identité et trace |
| Le contact principal n'est pas la bonne personne | Transfert du rôle d'administrateur avec validation et notification de l'ancien |

### Indicateurs
| Indicateur | Cible proposée |
| --- | --- |
| Temps de création d'un espace | < 10 minutes |
| Délai entre invitation et première connexion | < 24 heures |
| Part des administrateurs ayant activé la 2FA dans les 24 heures | 100 % (obligatoire pour les écrans financiers) |
| Appels au support pendant l'onboarding | < 1 par client |

---

## P02 — Mettre en place son site

| Fiche | |
| --- | --- |
| **Persona** | Mame Diarra (administratrice du site) |
| **Déclencheur** | Première connexion terminée |
| **Objectif** | Modéliser le campus : zones, emplacements, règles, compte de réception des fonds |
| **Lot** | L1 |
| **Résultat attendu** | Tous les emplacements sont créés, les règles sont définies, le compte de réception est validé |

### Schéma d'expérience

```mermaid
journey
    title P02 - Mise en place du site du campus
    section Structure
      Créer les zones et bâtiments: 4: Mame Diarra
      Importer la liste des emplacements: 3: Mame Diarra
      Corriger les erreurs de l'aperçu: 2: Mame Diarra
    section Règles
      Définir échéance et délai de grâce: 4: Mame Diarra
      Choisir qui paie les frais: 3: Mame Diarra
    section Argent
      Enregistrer le compte de réception: 3: Mame Diarra
      Faire valider par un second administrateur: 3: Mame Diarra, Dr Fall
      Voir tout prêt pour le paiement: 5: Mame Diarra
```

### Étapes détaillées

| # | Action | Canal / écran | Émotion | Friction ou risque | Réponse du produit | Stories |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Crée le site et ses zones (campus, bâtiments, allées) | Tableau de bord | 4 | Trop de niveaux, structure confuse | Arborescence limitée à 3 niveaux, exemples proposés | US-PAR-01 |
| 2 | Télécharge le modèle d'import et le remplit à partir de son fichier Excel | Tableau de bord + Excel | 3 | Colonnes fusionnées, accents, doublons dans le fichier d'origine | Modèle avec exemples, guide illustré, normalisation des accents et espaces | US-PAR-03 |
| 3 | Charge le fichier et consulte l'**aperçu** | Tableau de bord | 2 | Découvre des dizaines d'erreurs, décourageant | Lignes classées valides / avertissements / erreurs bloquantes, numéro de ligne cité pour chaque erreur, rien n'est importé sans décision | US-PAR-03 |
| 4 | Corrige et recharge, puis confirme l'import | Tableau de bord | 4 | Relancer le même fichier crée des doublons | Détection de doublons, rapport d'import téléchargeable | US-PAR-03, US-PAR-02 |
| 5 | Définit les règles : jour d'échéance, délai de grâce, rappels, pénalités éventuelles | Tableau de bord | 4 | Ne sait pas quoi choisir | Valeurs par défaut proposées et expliquées ; règles versionnées | US-PAR-04 |
| 6 | Choisit qui supporte les frais de transaction | Tableau de bord | 3 | Hésitation : impact sur l'adoption | Explication des deux options avec exemple chiffré (25 000 F + 563 F) | US-PAR-04 |
| 7 | Définit les types de redevance (redevance d'emplacement, caution…) | Tableau de bord | 4 | Complexité inutile pour un petit site | Un seul type préconfiguré, les autres facultatifs | US-PAR-05 |
| 8 | Enregistre le compte marchand de réception | Tableau de bord | 3 | **Peur de se tromper de compte** | Vérification de test, double authentification, validation d'un second administrateur, SMS à tous les administrateurs | US-PAR-06, US-AUT-02 |
| 9 | Vérifie que tout est prêt | Tableau de bord | 5 | Incertitude sur l'état final | Récapitulatif « site prêt » avec les éléments restants à compléter | *Écart G2 (voir §8)* |

### Moment de vérité
**L'aperçu d'import.** Voir ses 200 emplacements apparaître proprement, après une ou deux corrections guidées, donne le sentiment que l'outil comprend son métier. Un import qui échoue sans explication est la première cause d'abandon.

### Variantes et cas dégradés
| Situation | Parcours alternatif |
| --- | --- |
| Fichier trop « sale » | L'équipe SamaPlace prépare l'import à partir du fichier d'origine (contournement pilote) |
| Quota de licence dépassé | Message de dépassement et invitation à changer de palier, sans perte de données |
| Compte de réception refusé par l'agrégateur | Message expliquant la raison ; paiements réels bloqués ; mode test conservé |
| Montage de paiement non validé par le juriste (porte P2) | Le site fonctionne en **mode test** sans argent réel, avec un bandeau explicite |
| Changement de règle en cours de mois | Non rétroactif par défaut, confirmation par un second écran |

### Indicateurs
| Indicateur | Cible proposée |
| --- | --- |
| Temps pour importer les emplacements | < 1 journée de travail, accompagnement inclus |
| Taux d'erreurs au premier import | Suivi pour améliorer le modèle |
| Délai entre première connexion et site « prêt » | < 5 jours ouvrés |

---

## P03 — Entrer dans SamaPlace en tant qu'occupant

| Fiche | |
| --- | --- |
| **Personas** | Awa (smartphone) et Moussa (téléphone simple) |
| **Déclencheur** | Le gestionnaire ou l'agent enregistre l'occupant, souvent lors d'une réunion de présentation au campus |
| **Objectif** | Que l'occupant comprenne, accepte, et soit prêt à recevoir ses échéances |
| **Lot** | L1 |
| **Résultat attendu** | Fiche créée, bien affecté, consentement enregistré, premier SMS compris |

### Schéma d'expérience (comparé)

```mermaid
journey
    title P03 - Entrée de l'occupant (Awa et Moussa)
    section Présentation
      Participer à la séance sur le campus: 3: Awa, Moussa
      Voir sa fiche créée par l'agent: 3: Awa, Moussa
    section Premier SMS
      Recevoir le SMS de bienvenue: 2: Awa, Moussa
      Ouvrir le lien et lire les explications: 3: Awa
      Ne pas pouvoir ouvrir le lien (pas d'Internet): 1: Moussa
    section Accord et accès
      Confirmer avec le code SMS: 4: Awa
      Installer l'application et se connecter: 4: Awa
      Voir sa première échéance: 5: Awa
      Recevoir une confirmation par SMS: 3: Moussa
```

### Étapes détaillées

| # | Action | Canal / écran | Émotion | Friction ou risque | Réponse du produit | Stories |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | L'agent ou le gestionnaire crée la fiche (nom, téléphone, activité, langue) **en présence de l'occupant** | Application ou tableau de bord | 3 | Numéro mal noté ; occupant méfiant devant la saisie de ses données | Validation du format du numéro, détection de doublon, explication orale préparée dans un support d'une page | US-OCC-01 |
| 2 | Le bien est affecté, avec date de début et tarif | Tableau de bord | 3 | Tarif spécifique oublié ou non justifié | Motif obligatoire pour tout tarif particulier, historique conservé | US-OCC-03 |
| 3 | L'occupant reçoit le **SMS de bienvenue**, dans sa langue | SMS | 2 | « C'est peut-être une arnaque » (lien inconnu) | Nom de l'institution dans le message, présentation orale préalable, lien court de confiance, absence de demande d'argent ou de code secret opérateur | US-OCC-04 |
| 4a | **Awa** ouvre le lien et lit une page claire (français et wolof) sur ses données | Web mobile | 3 | Texte juridique incompréhensible | Langage simple, pictogrammes, durée de conservation expliquée, pas de jargon | US-OCC-04 |
| 4b | **Moussa** ne peut pas ouvrir le lien (pas de données mobiles) | SMS | 1 | **Exclusion immédiate** : il se sent écarté dès le départ | Alternative à prévoir : confirmation orale enregistrée par l'agent, ou réponse par SMS | *Écart G1 (voir §8)* |
| 5 | Awa confirme avec un code reçu par SMS ; son consentement est enregistré | Web | 4 | Code non reçu | Renvoi après 60 secondes, limite de 5 envois par heure | US-OCC-04, US-AUT-01 |
| 6 | Awa installe l'application et se connecte avec son numéro et un code | Application | 4 | Forfait de données limité, application trop lourde | Application légère, installation unique, session de 30 jours | US-AUT-01 |
| 7 | Elle voit son accueil : montant, échéance (générée automatiquement, avec prorata si elle entre en cours de mois), bouton « Payer » | Application | 5 | Écran chargé, information noyée | Information essentielle en premier, chargement en moins de 3 secondes en 3G | US-ECH-01, US-ECH-02, US-ECH-06 |
| 8 | Moussa reçoit un SMS lui expliquant qu'il recevra ses rappels et ses reçus par SMS | SMS | 3 | Ne comprend pas comment payer | Message indiquant qu'un agent passera l'aider, et le canal pour appeler en cas de question | US-REC-02, US-PAY-06 |

### Moment de vérité
**Le SMS de bienvenue.** C'est le premier message de SamaPlace qu'un commerçant reçoit. S'il ressemble à une arnaque, il est ignoré et il faudra tout recommencer. La présentation orale et le nom de l'institution dans le message sont aussi importants que la technique.

### Variantes et cas dégradés
| Situation | Parcours alternatif |
| --- | --- |
| Occupant sans aucun accès Internet | Consentement recueilli par l'agent avec trace, ou par réponse SMS |
| Occupant qui refuse le consentement | Les rappels essentiels (paiement dû) continuent car ils relèvent de l'exécution du contrat ; aucune communication facultative |
| Numéro partagé entre plusieurs occupants (famille) | Une fiche par occupant, même numéro autorisé pour plusieurs emplacements, avertissement affiché |
| Occupant qui change d'avis plus tard | Demande d'accès, rectification ou effacement via l'agent |

### Indicateurs
| Indicateur | Cible proposée |
| --- | --- |
| Part des occupants ayant donné leur consentement dans les 7 jours | ≥ 80 % |
| Part des occupants avec un compte actif au bout d'un mois | Suivi (hors occupants sans smartphone) |
| Messages « c'est une arnaque ? » signalés à l'équipe | Le moins possible, suivi qualitatif |

---

# PARTIE B — Le paiement, cœur de la confiance

---

## P04 — Payer sa redevance depuis l'application

| Fiche | |
| --- | --- |
| **Persona** | Awa Sow (smartphone) |
| **Déclencheur** | Un SMS de rappel à J-3 avant l'échéance du 5, ou sa propre habitude de payer |
| **Objectif** | Payer 25 000 F en moins de deux minutes et obtenir une preuve sûre |
| **Lot** | L1 |
| **Résultat attendu** | Paiement confirmé, reçu avec QR code dans l'application et par SMS, échéance marquée « payée » |

### Schéma d'expérience

```mermaid
journey
    title P04 - Awa paie sa redevance
    section Avant
      Recevoir le rappel J-3: 3: Awa
      Ouvrir l'application: 4: Awa
    section Paiement
      Voir le montant et les frais exacts: 4: Awa
      Choisir Wave et confirmer: 4: Awa
      Saisir son code secret chez l'opérateur: 3: Awa
      Attendre la confirmation: 2: Awa
    section Preuve
      Voir Paiement confirmé: 5: Awa
      Recevoir le reçu par SMS: 5: Awa
      Retrouver le reçu dans l'historique: 5: Awa
```

### Séquence technique et expérience

```mermaid
sequenceDiagram
    actor Awa
    participant App as Application SamaPlace
    participant API as Serveur SamaPlace
    participant Agr as Agrégateur (PayDunya)
    participant Op as Opérateur (Wave)
    participant SMS as Fournisseur SMS

    Awa->>App: Appuie sur Payer
    App->>Awa: Affiche 25 000 F + 563 F de frais = 25 563 F
    Awa->>App: Confirme (Wave)
    App->>API: Demande de paiement (clé unique)
    API->>Agr: Crée la transaction
    Agr->>Awa: Redirige vers l'opérateur
    Awa->>Op: Saisit son code secret (SamaPlace ne le voit jamais)
    Op->>Agr: Paiement exécuté
    Agr->>API: Message de confirmation signé (webhook)
    API->>API: Vérifie la signature, puis le statut auprès de l'agrégateur
    API->>API: Enregistre le paiement, génère le reçu avec QR
    API->>App: Statut confirmé
    App->>Awa: Paiement confirmé et reçu affiché
    API->>SMS: Reçu court
    SMS->>Awa: SMS avec numéro de reçu et lien de vérification
```

### Étapes détaillées

| # | Action | Canal / écran | Émotion | Friction ou risque | Réponse du produit | Stories |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Reçoit le rappel J-3 | SMS | 3 | Rappel perçu comme du harcèlement ou de la pression | Ton poli, une seule relance regroupée, envoi entre 8 h et 19 h | US-REC-04 |
| 2 | Ouvre l'application | Application | 4 | Connexion à refaire, forfait de données | Session de 30 jours, écran léger | US-AUT-01, US-ECH-02 |
| 3 | Voit « Emplacement B-12 : 25 000 F, échéance le 5 » | Accueil | 4 | Doute sur le montant | Détail de la période, du bien, de l'historique | US-ECH-02 |
| 4 | Appuie sur **Payer** | Écran de paiement | 3 | Peur de frais cachés | **Montant, frais exacts et total à débiter affichés avant validation** (25 000 + 563 = 25 563 F) | US-PAY-01 |
| 5 | Choisit Wave (présélectionné) | Écran de paiement | 4 | Son opérateur est absent ou en panne | Trois opérateurs proposés sans mise en avant imposée ; message si l'un est en panne | US-PAY-02 |
| 6 | Confirme, est redirigée vers l'opérateur et saisit son code secret **chez l'opérateur** | Application de l'opérateur | 3 | Peur de donner son code à SamaPlace | SamaPlace ne reçoit jamais le code ; mention rassurante à l'écran | US-PAY-01 |
| 7 | Revient à l'application et attend | Écran « Vérification en cours » | 2 | **Moment d'incertitude** : « est-ce passé ? » | Indicateur de progression clair ; retour à l'état réel si l'application est fermée ; bouton « Ne repayez pas » | US-PAY-01, US-PAY-05 |
| 8 | Voit **Paiement confirmé**, avec le reçu | Écran de confirmation | 5 | Délai trop long | Reçu affiché en moins de 10 secondes après la confirmation de l'opérateur | US-PAY-01, US-REC-01 |
| 9 | Reçoit un SMS de reçu | SMS | 5 | SMS tardif ou absent | SMS de 160 caractères maximum dans les 30 secondes, avec lien de vérification ; réessais automatiques | US-REC-02 |
| 10 | Retrouve plus tard son reçu dans l'historique | Application | 5 | Perte du téléphone | Historique accessible depuis tout appareil après connexion | US-ECH-02, US-REC-01 |

### Plan de service (visible / coulisses)

| Étape | Ce que voit Awa | Ce qui se passe en coulisses |
| --- | --- | --- |
| Demande de paiement | Écran de récapitulatif | Création d'une tentative avec clé d'idempotence ; calcul des frais par le module central |
| Redirection | Application de l'opérateur | Transaction ouverte chez l'agrégateur |
| Attente | « Vérification en cours » | Réception du message signé, vérification de signature, **contrôle du statut auprès de l'agrégateur**, comparaison du montant |
| Confirmation | « Paiement confirmé » | Écriture du paiement, affectation à l'échéance, numérotation du reçu, QR code, écriture d'audit |
| Preuve | Reçu et SMS | Envoi du SMS avec réessais, mise à jour du tableau de bord |
| Nuit suivante | Rien | Rapprochement avec le relevé de l'agrégateur |

### Moment de vérité
**Les secondes entre le code secret et le reçu.** C'est là que se décide si Awa fera confiance au paiement numérique ou retournera au carnet à souche. L'écran doit toujours dire la vérité sur l'état du paiement, et le reçu doit arriver vite.

### Variantes et cas dégradés
| Situation | Parcours alternatif |
| --- | --- |
| L'institution prend les frais en charge | L'écran affiche un total égal au montant dû, avec la mention « Frais pris en charge par le CROUS-T » |
| Awa veut payer en deux fois | Paiement partiel si l'institution l'autorise, avec reste à payer affiché ; sinon bouton désactivé avec explication (US-ECH-03) |
| Awa veut payer trois mois d'avance | Affectation par ordre de date, reçu qui liste chaque période couverte (US-ECH-04) |
| Awa ferme l'application en plein paiement | À la réouverture, l'état réel est affiché (confirmé, en attente, échoué) |
| Awa appuie deux fois sur « Payer » | Une seule tentative est créée (clé unique) |
| L'opérateur est en panne | Message demandant de choisir un autre opérateur |
| Échec (solde insuffisant, code erroné) | Message compréhensible avec la cause quand elle est connue, bouton « Réessayer » |

→ Les cas d'échec et d'attente sont détaillés dans **P07**.

### Indicateurs
| Indicateur | Cible proposée |
| --- | --- |
| Durée entre l'ouverture de l'écran de paiement et le reçu | < 2 minutes |
| Abandon à l'écran des frais | Suivi (si élevé, revoir le message sur les frais) |
| Paiements aboutis au premier essai | ≥ 90 % |
| Délai entre confirmation de l'opérateur et reçu à l'écran | < 10 secondes |
| Délai entre confirmation et SMS de reçu | < 30 secondes |
| Doubles paiements | 0 |

---

## P05 — Payer depuis un simple lien SMS (sans application)

| Fiche | |
| --- | --- |
| **Personas** | Moussa Ndiaye (occupant) et son fils **Ousmane**, qui vit à Dakar et paie pour lui |
| **Déclencheur** | Moussa reçoit un SMS de rappel et le transmet à Ousmane, ou Ousmane reçoit le lien par WhatsApp |
| **Objectif** | Payer sans installer d'application ni créer de compte |
| **Lot** | L1 |
| **Résultat attendu** | Paiement confirmé pour Moussa, reçu envoyé sur son numéro, preuve visible pour Ousmane |

### Schéma d'expérience

```mermaid
journey
    title P05 - Paiement par lien, un tiers paie pour l'occupant
    section Rappel
      Moussa reçoit le SMS avec lien: 3: Moussa
      Moussa transmet le lien à son fils: 4: Moussa, Ousmane
    section Paiement
      Ousmane ouvre la page légère: 4: Ousmane
      Il reconnaît l'emplacement et le montant: 4: Ousmane
      Il voit les frais et confirme: 4: Ousmane
      Il valide chez son opérateur: 3: Ousmane
    section Preuve
      Moussa reçoit le reçu par SMS: 5: Moussa
      Ousmane voit la confirmation: 5: Ousmane
```

### Étapes détaillées

| # | Action | Canal / écran | Émotion | Friction ou risque | Réponse du produit | Stories |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Moussa reçoit un SMS de rappel avec un lien court | SMS | 3 | Ne sait pas ouvrir le lien (pas de données) | Texte clair, prévoir qu'un proche ou l'agent puisse prendre le relais | US-REC-04, US-PAY-07 |
| 2 | Il transmet le message à Ousmane | SMS / WhatsApp | 4 | Lien perdu ou expiré | Lien valable 7 jours, nouveau lien sur demande par SMS | US-PAY-07 |
| 3 | Ousmane ouvre la page web légère (sans compte) | Navigateur mobile | 4 | Connexion lente | Page de moins de 150 Ko, affichée en moins de 4 secondes en 2G/3G | US-PAY-07 |
| 4 | Il voit un nom **partiellement masqué**, l'emplacement et le montant | Page web | 4 | Peur de payer pour la mauvaise personne | Informations minimales pour reconnaître le bon dossier, rien de plus | US-PAY-07 |
| 5 | Il vérifie les frais et le total, puis confirme | Page web | 4 | Même crainte de frais cachés | Total exact avant validation, comme dans P04 | US-PAY-01, US-PAY-07 |
| 6 | Il paie chez son opérateur | Application de l'opérateur | 3 | Opérateur différent de celui de son père : aucun problème | Aucun lien entre l'opérateur du payeur et celui de l'occupant | US-PAY-02 |
| 7 | Moussa reçoit le reçu par SMS sur son propre numéro | SMS | 5 | Moussa ne comprend pas ce qu'il reçoit | SMS court dans sa langue, avec numéro de reçu | US-REC-02 |
| 8 | Ousmane voit la confirmation à l'écran | Page web | 5 | Il n'a pas de copie du reçu | Écran de confirmation avec le numéro de reçu *(voir écart G4)* | US-PAY-07, US-REC-01 |

### Moment de vérité
**Le fait que n'importe qui puisse payer pour un occupant sans rien voir de plus que le strict nécessaire.** Cela rend le paiement très accessible pour les familles, sans exposer l'historique de la personne.

### Variantes et cas dégradés
| Situation | Parcours alternatif |
| --- | --- |
| Le lien est expiré | La page propose de demander un nouveau lien par SMS |
| Un inconnu ouvre le lien | Il ne voit que le minimum ; il ne peut pas consulter d'historique sans le code SMS de l'occupant |
| Trop de tentatives sur de nombreux liens depuis la même source | Limitation automatique pour empêcher l'extraction de données |

### Indicateurs
| Indicateur | Cible proposée |
| --- | --- |
| Part des paiements effectués par lien | Suivi (mesure de l'adoption hors application) |
| Chargement de la page en 3G | < 4 secondes |
| Part des liens expirés ouverts | Suivi (si élevée, rallonger ou relancer) |

---

## P06 — Payer avec l'aide d'un agent

| Fiche | |
| --- | --- |
| **Personas** | Moussa Ndiaye (occupant sans smartphone) et Ibrahima Faye (agent) |
| **Déclencheur** | Moussa est en retard ou n'arrive pas à payer seul ; l'agent passe lors de sa tournée |
| **Objectif** | Payer numériquement **sans que l'agent ne touche d'argent** |
| **Lot** | L1 |
| **Résultat attendu** | Paiement confirmé, reçu SMS reçu par Moussa devant l'agent |

### Schéma d'expérience

```mermaid
journey
    title P06 - Paiement assisté par l'agent
    section Visite
      Ibrahima arrive à la boutique: 3: Ibrahima, Moussa
      Il explique et rassure: 4: Ibrahima, Moussa
    section Paiement
      L'agent lance le paiement depuis son téléphone: 4: Ibrahima
      Moussa reçoit la demande sur son téléphone: 3: Moussa
      Moussa valide avec son code secret: 3: Moussa
    section Preuve
      Le SMS de reçu arrive devant l'agent: 5: Moussa, Ibrahima
      L'agent voit le paiement dans son historique: 5: Ibrahima
```

### Étapes détaillées

| # | Action | Canal / écran | Émotion | Friction ou risque | Réponse du produit | Stories |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Ibrahima ouvre la fiche de Moussa dans sa tournée | Application agent | 4 | Fiche introuvable | Recherche par nom, bien ou numéro, même hors ligne | US-AGT-01 |
| 2 | Il explique le montant, les frais et le principe, en wolof | Oral | 3 | Moussa craint un piège | Aide-mémoire d'une page remis à l'agent ; le principe « on ne touche plus d'argent » est expliqué | US-PAY-06 |
| 3 | Il lance le paiement depuis son application | Application agent | 4 | Pas de réseau | Message clair, et proposition de noter une **promesse de paiement** à la place | US-PAY-06, US-AGT-03 |
| 4 | La demande de confirmation part vers le **téléphone de Moussa** | Téléphone de Moussa (invite de l'opérateur ou code) | 3 | Son téléphone ne gère pas l'invite ; il ne se souvient pas de son code ; il ne voit pas les frais avant de valider | Méthode alternative par code opérateur ; l'agent reste présent pour guider sans voir le code et lit le total à voix haute | US-PAY-06 *(voir écart G5)* |
| 5 | Moussa valide avec son code secret | Téléphone de Moussa | 3 | **Peur de montrer son code à l'agent** | L'agent ne voit et ne demande jamais le code ; consigne visible dans son application | US-PAY-06 |
| 6 | Le paiement est confirmé | Application agent et téléphone de Moussa | 4 | Délai | Même confirmation que dans P04, avec les mêmes contrôles | US-PAY-03 |
| 7 | Moussa reçoit le **SMS de reçu devant l'agent** | SMS | 5 | SMS tardif | Envoi en moins de 30 secondes, lisible dans sa langue | US-REC-02 |
| 8 | L'agent voit le paiement dans son historique de journée | Application agent | 5 | Doute sur le sérieux de l'enregistrement | Paiement marqué « confirmé » avec numéro de reçu | US-PAY-06, US-AGT-06 |

### Moment de vérité
**Le SMS de reçu qui arrive pendant que l'agent est encore là.** La preuve est immédiate, concrète, visible des deux côtés. C'est aussi la protection de l'agent : il n'a jamais manipulé d'argent et ne peut pas être accusé d'un écart.

### Variantes et cas dégradés
| Situation | Parcours alternatif |
| --- | --- |
| Moussa veut payer en espèces | Non prévu par défaut. Si l'institution l'active (décision D1), procédure avec double contrôle et versement tracé |
| Pas de réseau côté agent | Promesse de paiement enregistrée, nouvelle visite ou envoi du lien par SMS |
| Moussa ne retrouve pas son code | Pas de paiement ce jour, promesse enregistrée, aide à la récupération auprès de son opérateur |
| Moussa n'a pas assez de solde | Échec compréhensible, paiement partiel si autorisé, ou promesse |
| Un agent essaie de saisir un paiement fictif | Impossible : le paiement n'est enregistré que sur confirmation signée de l'agrégateur ; alerte de comportements suspects |

### Indicateurs
| Indicateur | Cible proposée |
| --- | --- |
| Part des paiements assistés dans les recettes | Suivi |
| Taux de réussite des paiements assistés | ≥ 85 % |
| Écarts de caisse imputés à un agent | 0 (aucun argent manipulé) |

---

## P07 — Quand le paiement ne passe pas ou tarde

| Fiche | |
| --- | --- |
| **Persona** | Awa Sow |
| **Déclencheur** | Le paiement est confirmé par l'opérateur mais l'application n'affiche rien, ou le paiement échoue |
| **Objectif** | Ne jamais payer deux fois, ne jamais perdre sa preuve, retrouver l'état réel |
| **Lot** | L1 |
| **Résultat attendu** | Awa sait exactement ce qui se passe et obtient son reçu, ou un traitement humain rapide |

### Trois scénarios

```mermaid
flowchart TD
    A[Awa confirme le paiement] --> B{Que dit l'opérateur ?}
    B -->|Échec clair| C[Scénario A: message d'échec compréhensible]
    B -->|Pas de réponse ou coupure réseau| D[Scénario B: En attente de confirmation]
    B -->|Débité, mais webhook perdu| E[Scénario C: paiement manquant]
    C --> C1[Réessayer ou changer d'opérateur]
    D --> D1[Interrogation de l'agrégateur toutes les 5 min pendant 24 h]
    D1 -->|Confirmé| F[Reçu envoyé, soulagement]
    D1 -->|Toujours inconnu après 24 h| G[Litige signalé au gestionnaire]
    E --> H[Rapprochement de la nuit]
    H -->|Retrouvé chez l'agrégateur| F
    H -->|Introuvable| G
    G --> I[P11 Traitement du litige]
```

### Schéma d'expérience (scénario B, le plus délicat)

```mermaid
journey
    title P07 - Paiement en attente après une coupure réseau
    section Incident
      Valider le paiement chez l'opérateur: 3: Awa
      Perdre le réseau: 1: Awa
    section Retour
      Rouvrir l'application: 2: Awa
      Lire Ne repayez pas, nous vérifions: 3: Awa
    section Résolution
      Recevoir la confirmation et le reçu: 5: Awa
```

### Étapes détaillées

| # | Action | Canal / écran | Émotion | Friction ou risque | Réponse du produit | Stories |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Awa a validé chez l'opérateur, puis le réseau coupe | Application de l'opérateur | 1 | « L'argent est parti, et ensuite ? » | Le paiement reste suivi côté serveur, indépendamment de son téléphone | US-PAY-03 |
| 2 | Elle rouvre l'application | Application | 2 | Elle croit devoir repayer | Écran « En attente de confirmation » : **« Ne repayez pas, nous vérifions »** | US-PAY-05 |
| 3 | Elle tente de relancer un paiement | Écran de paiement | 2 | Risque de double débit | Détection de la tentative en cours : proposition de **reprendre ou vérifier** celle-ci | US-PAY-04 |
| 4 | Le système interroge l'agrégateur toutes les 5 minutes | Coulisses | — | Attente longue ; un occupant sans application ne voit aucun message | Message de statut mis à jour ; notification dès confirmation | US-PAY-05 *(voir écart G6)* |
| 5a | Confirmé : Awa reçoit le reçu et l'écran se met à jour | Application, SMS | 5 | — | Même reçu que dans P04 | US-PAY-05, US-REC-01 |
| 5b | Échec : Awa voit une cause compréhensible | Application | 3 | Ne comprend pas pourquoi | Cause expliquée quand elle est connue (solde, code, annulation), bouton « Réessayer » | US-PAY-05 |
| 5c | Toujours inconnu après 24 heures | Gestionnaire | 2 | Sentiment d'abandon | **Litige signalé automatiquement** au gestionnaire, jamais clos sans décision humaine | US-PAY-05, US-SIG-05 |
| 6 | Dans tous les cas, la nuit, le rapprochement compare tout | Coulisses | — | Webhook perdu | Les paiements du relevé absents de SamaPlace sont créés « à affecter » et signalés | US-PAY-08 |

### Moment de vérité
**Le message « Ne repayez pas, nous vérifions ».** Un produit de paiement se juge à la façon dont il gère l'incertitude, pas à sa façon de gérer le cas parfait.

### Indicateurs
| Indicateur | Cible proposée |
| --- | --- |
| Paiements « en attente » résolus sans intervention humaine sous 1 heure | ≥ 90 % |
| Doubles paiements consécutifs à une attente | 0 |
| Litiges ouverts à J+1 | Suivi, avec traitement dans les 48 heures |

---

# PARTIE C — Le terrain au quotidien

---

## P08 — Une journée de tournée, avec et sans réseau

| Fiche | |
| --- | --- |
| **Persona** | Ibrahima Faye (agent de terrain) |
| **Déclencheur** | Début de journée de tournée sur le campus |
| **Objectif** | Visiter ses occupants, noter ce qu'il observe et aider à payer, sans jamais perdre une saisie |
| **Lot** | L1 |
| **Résultat attendu** | Toutes les actions sont synchronisées, le récapitulatif de journée est envoyé au gestionnaire |

### Schéma d'expérience

```mermaid
journey
    title P08 - Journée d'Ibrahima
    section Matin
      Synchroniser au bureau avec du réseau: 4: Ibrahima
      Consulter la tournée triée par retard: 4: Ibrahima
    section Terrain
      Visiter un occupant et noter un constat: 4: Ibrahima
      Entrer dans un bâtiment sans réseau: 2: Ibrahima
      Continuer à travailler hors ligne: 4: Ibrahima
      Aider un commerçant à payer: 4: Ibrahima
    section Retour
      Retrouver le réseau et synchroniser: 4: Ibrahima
      Constater un conflit résolu automatiquement: 3: Ibrahima
      Clôturer la journée avec le récapitulatif: 5: Ibrahima
```

### Étapes détaillées

| # | Action | Canal / écran | Émotion | Friction ou risque | Réponse du produit | Stories |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Synchronise l'application le matin, avec du réseau | Application agent | 4 | Oubli de synchroniser avant de partir | Synchronisation automatique à l'ouverture, indicateur « à jour » | US-AGT-02 |
| 2 | Consulte sa liste : occupants triés par retard décroissant, avec montant dû et dernière action | Application agent | 4 | Liste trop longue ou mal triée | Tri par retard, recherche rapide par nom, bien ou numéro | US-AGT-01 |
| 3 | Visite un premier occupant et note un constat (absent, promesse, refus, difficulté) | Application agent | 4 | Saisie trop longue en marchant | Types de constat prédéfinis, une note courte, date de promesse optionnelle | US-AGT-03 |
| 4 | Entre dans un bâtiment **sans réseau** | Application agent | 2 | Peur de tout perdre | Bandeau « Hors ligne », les données restent consultables, les actions vont dans la file locale | US-AGT-02 |
| 5 | Continue à saisir des constats et un signalement | Application agent | 4 | Confusion sur ce qui est envoyé ou non | Indicateur « à synchroniser » sur chaque action ; un paiement mobile est grisé avec explication « Nécessite une connexion » | US-AGT-02 |
| 6 | Sort du bâtiment, retrouve le réseau et aide un commerçant à payer | Application agent | 4 | Paiement lancé avec un réseau trop faible | Voir P06 | US-PAY-06 |
| 7 | Son téléphone redémarre à cause de la batterie | Application agent | 2 | Perte des saisies de la journée | Les actions en file sont conservées au redémarrage | US-AGT-02 |
| 8 | Le réseau revient ; les actions sont envoyées dans l'ordre | Application agent | 4 | Doute sur la réussite | Progression visible puis compte rendu (envoyées, en échec) | US-AGT-04 |
| 9 | Découvre qu'un occupant a payé entre-temps alors qu'il avait noté une promesse | Application agent | 3 | Information contradictoire | **Le paiement confirmé l'emporte** ; la promesse est conservée comme note ; Ibrahima est informé | US-AGT-04 |
| 10 | Clôture la journée avec un récapitulatif | Application agent | 5 | Actions encore en attente | Avertissement avant de quitter, récapitulatif envoyé au gestionnaire | US-AGT-06 |

### Moment de vérité
**La première fois que le réseau disparaît et que rien n'est perdu.** C'est l'instant où Ibrahima adopte l'outil ou retourne au carnet. Tout ce qui est écrit hors ligne doit survivre au redémarrage et arriver au serveur sans doublon.

### Variantes et cas dégradés
| Situation | Parcours alternatif |
| --- | --- |
| Action rejetée à la synchronisation (droit retiré, bien supprimé) | Elle reste visible dans « actions en échec » avec la raison, jamais supprimée silencieusement |
| Action envoyée deux fois à cause d'une coupure | Une seule est enregistrée (identifiant unique généré sur le téléphone) |
| Téléphone volé ou perdu | Les données locales sont chiffrées ; session révocable à distance |
| Localisation activée par l'institution | Position jointe à la visite, désactivable (décision D9) |

### Indicateurs
| Indicateur | Cible proposée |
| --- | --- |
| Actions perdues | 0 |
| Délai de synchronisation après retour du réseau | < 1 minute |
| Visites par jour et par agent | Suivi pour dimensionner les tournées |
| Part des journées clôturées avec récapitulatif | ≥ 90 % |

---

## P09 — Traiter un impayé, de la relance à la résolution

| Fiche | |
| --- | --- |
| **Personas** | **Samba Mbaye** (commerçant en retard), Mame Diarra (gestionnaire), Ibrahima (agent) |
| **Déclencheur** | L'échéance du 5 n'est pas payée |
| **Objectif** | Récupérer la somme de façon **proportionnée**, sans humilier ni brusquer |
| **Lot** | L1 |
| **Résultat attendu** | Dette soldée ou plan d'échelonnement accepté et suivi ; chaque étape est tracée |

### Chronologie

```mermaid
flowchart LR
    A[J-3 Rappel SMS] --> B[J Échéance]
    B --> C[J+3 Relance SMS]
    C --> D[J+10 Visite assignée à un agent]
    D --> E{Résultat de la visite}
    E -->|Paiement| F[Dossier clos, tâches annulées]
    E -->|Promesse| G[Suivi de la promesse]
    E -->|Difficulté| H[Proposition d'échelonnement]
    G -->|Non tenue| D
    H -->|Accepté par code SMS| I[Plan de versements]
    I -->|Respecté| F
    I -->|Rompu| J[Décision du gestionnaire]
    J --> K[Dossier de litige ou mise en demeure]
```

### Schéma d'expérience

```mermaid
journey
    title P09 - Samba en retard de paiement
    section Rappels
      Recevoir le rappel avant échéance: 3: Samba
      Ne pas payer à temps: 2: Samba
      Recevoir la relance à J+3: 2: Samba
    section Visite
      Recevoir la visite d'Ibrahima: 3: Samba, Ibrahima
      Expliquer sa difficulté: 3: Samba
    section Solution
      Accepter un plan en trois versements: 4: Samba, Mame Diarra
      Payer le premier versement: 4: Samba
      Retrouver une situation claire: 5: Samba
```

### Étapes détaillées

| # | Action | Canal / écran | Émotion | Friction ou risque | Réponse du produit | Stories |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Samba reçoit des rappels à J-3, J et J+3 | SMS | 2 | Rappels perçus comme agressifs | Rappels groupés, ton poli, jamais après paiement, envoi entre 8 h et 19 h | US-REC-04 |
| 2 | Mame Diarra consulte les impayés classés par ancienneté (1-7, 8-30, 31-90, plus de 90 jours) | Tableau de bord | 4 | Liste noyée de petits retards | Regroupement par occupant, totaux, filtres par zone et agent | US-IMP-01 |
| 3 | À J+10, une **visite est assignée** automatiquement à Ibrahima | Application agent | 4 | Visite inutile si l'occupant a déjà payé | Si le paiement arrive entre-temps, la tâche est annulée | US-IMP-02 |
| 4 | Ibrahima rend visite à Samba et l'écoute | Visite | 3 | Visite vécue comme une pression | Consignes de ton et de respect fournies à l'agent ; constat noté | US-AGT-03 |
| 5 | Samba explique qu'il traverse une période creuse ; Ibrahima note « difficulté » | Application agent | 3 | Gêne de parler d'argent | Constat non modifiable, date, heure, agent tracés | US-AGT-03 |
| 6 | Mame Diarra propose un échelonnement en trois versements | Tableau de bord | 4 | Calendrier trop lourd pour Samba | Calendrier généré automatiquement, relances suspendues pour les montants couverts | US-IMP-03 |
| 7 | Samba **accepte avec un code SMS** | SMS | 4 | Ne comprend pas ce qu'il accepte | Message en wolof ou français avec montants et dates clairs | US-IMP-03, US-REC-06 |
| 8 | Samba paie le premier versement (P04, P05 ou P06) | Application ou SMS | 4 | Oubli d'une date | Rappels adaptés au plan | US-PAY-01, US-REC-04 |
| 9 | Si un versement est manqué, le plan est signalé « rompu » | Tableau de bord | 2 | Mame Diarra hésite entre fermeté et patience | Décision explicite du gestionnaire : maintenir ou clore, avec trace | US-IMP-03 |
| 10 | En dernier recours, génération d'un dossier de litige avec les preuves | Tableau de bord | 3 | Dossier incomplet | Dossier PDF : échéances dues, paiements, relances et dates | US-IMP-04 |

### Moment de vérité
**La visite de l'agent.** C'est un moment humain. Si le ton est respectueux et que l'outil propose une solution (échelonnement) plutôt qu'une menace, le recouvrement s'améliore sans détruire la relation.

### Variantes et cas dégradés
| Situation | Parcours alternatif |
| --- | --- |
| Samba paie avant la visite | Tâches de relance annulées automatiquement, dossier clos |
| Samba conteste le montant | Orientation vers un signalement (P10 ou P11), relances suspendues le temps de l'examen |
| Remise ou annulation de pénalité accordée | Ajustement avec motif obligatoire ; au-delà du seuil de l'institution, approbation d'un administrateur ; SMS à Samba |
| Samba quitte le campus avec une dette | La dette reste attachée à la personne et non au bien (voir P15) |

### Indicateurs
| Indicateur | Cible proposée |
| --- | --- |
| Taux de recouvrement à J+30 | Hausse d'au moins 10 points vs référence |
| Part des impayés résolus sans visite | Suivi (efficacité des rappels) |
| Plans d'échelonnement respectés | ≥ 70 % |
| Plaintes liées au comportement d'un agent | 0 |

---

## P10 — Signaler un problème et le voir résolu

| Fiche | |
| --- | --- |
| **Persona** | Awa Sow (signale), Mame Diarra (traite) |
| **Déclencheur** | Une fuite d'eau dans la boutique d'Awa |
| **Objectif** | Que le problème soit enregistré, suivi et résolu, avec une trace écrite |
| **Lot** | L1 |
| **Résultat attendu** | Signalement résolu et confirmé par Awa |

### Schéma d'expérience

```mermaid
journey
    title P10 - Signalement d'une fuite
    section Signalement
      Constater la fuite: 1: Awa
      Ouvrir Signaler et choisir la catégorie: 3: Awa
      Prendre une photo et envoyer: 4: Awa
    section Traitement
      Recevoir un numéro de signalement: 4: Awa
      Voir le passage à en cours: 4: Awa
    section Clôture
      Confirmer que c'est réglé: 5: Awa
```

### Étapes détaillées

| # | Action | Canal / écran | Émotion | Friction ou risque | Réponse du produit | Stories |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Awa ouvre « Signaler » et choisit une catégorie (fuite, panne, litige, sécurité, paiement non enregistré) | Application | 3 | Catégorie incertaine | Catégories simples avec pictogrammes ; message vocal possible | US-SIG-01 |
| 2 | Elle décrit et ajoute jusqu'à 3 photos | Application | 4 | Photos lourdes, forfait de données limité | Compression sur le téléphone (moins de 300 Ko par photo) | US-SIG-01 |
| 3 | Elle envoie, parfois sans réseau | Application | 3 | Peur que ce soit perdu | Mise en file avec message explicite ; envoi automatique ensuite | US-SIG-01 |
| 4 | Elle reçoit un **numéro de signalement** et un SMS de confirmation | Application, SMS | 4 | Absence d'accusé | Numéro affiché et envoyé par SMS | US-SIG-01 |
| 5 | Mame Diarra est notifiée et assigne un technicien | Tableau de bord | 4 | Signalement perdu parmi d'autres | Les signalements « sécurité » sont marqués urgents ; délai cible par catégorie, mis en évidence s'il est dépassé | US-SIG-02 |
| 6 | Awa voit le statut passer à **en cours** et reçoit un SMS | Application, SMS | 4 | Silence prolongé | Chaque changement de statut génère un SMS court | US-SIG-03 |
| 7 | Le problème est marqué résolu | Tableau de bord | 4 | Clôture prématurée | Awa est notifiée et peut **confirmer ou rouvrir** | US-SIG-04 |
| 8 | Awa confirme | Application | 5 | — | Signalement clos, historique conservé | US-SIG-04 |

### Moment de vérité
**Le premier signalement qui reçoit une réponse.** Il prouve à Awa que la plateforme lui sert aussi, pas seulement à la faire payer.

### Variantes et cas dégradés
| Situation | Parcours alternatif |
| --- | --- |
| Problème de sécurité | Catégorie urgente, alerte immédiate au gestionnaire |
| Pas de réponse d'Awa après « résolu » | Clôture automatique après 7 jours avec la mention « sans réponse » |
| Awa rouvre le signalement | Retour à « en cours », historique conservé |
| Le gestionnaire a une question | Échange attaché au signalement, SMS à Awa |

### Indicateurs
| Indicateur | Cible proposée |
| --- | --- |
| Part des signalements traités dans le délai cible | ≥ 80 % |
| Délai moyen de première réponse | Suivi par catégorie |
| Signalements rouverts | Suivi (qualité de la résolution) |

---

## P11 — « J'ai payé mais ce n'est pas enregistré »

| Fiche | |
| --- | --- |
| **Personas** | Awa Sow, Mame Diarra |
| **Déclencheur** | Awa a reçu le SMS de débit de son opérateur, mais SamaPlace n'affiche pas de reçu |
| **Objectif** | Faire corriger rapidement, avec preuve, sans conflit |
| **Lot** | L1 |
| **Résultat attendu** | Paiement retrouvé et affecté, reçu émis, signalement clos |

### Schéma de décision

```mermaid
flowchart TD
    A[Awa signale: mon paiement n'est pas enregistré] --> B[Elle saisit la référence de transaction ou joint une capture]
    B --> C{Recherche automatique dans le relevé de l'agrégateur}
    C -->|Transaction retrouvée| D[Affectation automatique, reçu émis]
    D --> E[Signalement clos sans intervention humaine]
    C -->|Introuvable| F[Assigné au comptable en priorité, cible 48 h]
    F --> G[Examen avec les preuves jointes]
    G -->|Paiement identifié| H[Réaffectation et reçu rectificatif]
    G -->|Aucune trace| I[Réponse expliquée à Awa et orientation vers l'opérateur]
```

### Étapes détaillées

| # | Action | Canal / écran | Émotion | Friction ou risque | Réponse du produit | Stories |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Awa choisit « Mon paiement n'est pas enregistré » | Application | 1 | Colère, méfiance | Parcours dédié, ton rassurant, une seule information demandée | US-SIG-05 |
| 2 | Elle saisit la **référence de transaction** de son opérateur (ou joint la capture du SMS) | Application | 3 | Ne sait pas où trouver la référence | Aide visuelle avec exemple de SMS de chaque opérateur | US-SIG-05 |
| 3 | Le système cherche la transaction dans le relevé de l'agrégateur | Coulisses | — | — | Recherche automatique par référence, montant et date | US-SIG-05, US-PAY-08 |
| 4a | **Retrouvée** : paiement affecté, reçu émis, signalement clos | Application, SMS | 5 | — | Résolution en quelques minutes, sans intervention humaine | US-SIG-05 |
| 4b | **Introuvable** : assigné au comptable avec les preuves, délai cible 48 h | Tableau de bord | 2 | Attente sans nouvelle | SMS d'accusé avec délai annoncé | US-SIG-05, US-SIG-03 |
| 5 | Mame Diarra examine, compare avec le relevé, contacte au besoin l'opérateur ou l'agrégateur | Tableau de bord | 3 | Preuves insuffisantes | Preuves jointes, écarts côte à côte | US-PAY-08 |
| 6 | Elle réaffecte ou corrige le paiement (écriture inverse, jamais d'effacement) | Tableau de bord | 4 | Peur d'une erreur de manipulation | Motif obligatoire, double validation pour un remboursement | US-PAY-09 |
| 7 | Awa reçoit un **reçu rectificatif** et un SMS | Application, SMS | 5 | Incompréhension du mot « rectificatif » | Message simple : « Votre paiement est enregistré, voici votre reçu » | US-PAY-09, US-REC-01 |

### Moment de vérité
**La résolution automatique en quelques minutes.** Dans la majorité des cas, le litige se règle seul, preuve à l'appui. Ce que SamaPlace apporte de plus que le carnet à souche, c'est qu'on peut **vérifier** au lieu de croire l'un ou l'autre.

### Indicateurs
| Indicateur | Cible proposée |
| --- | --- |
| Part des signalements « paiement non enregistré » résolus automatiquement | ≥ 70 % |
| Délai de traitement des cas manuels | < 48 heures |
| Litiges restés sans preuve | 0 |

---

## P12 — Clôturer le mois et rapprocher les comptes

| Fiche | |
| --- | --- |
| **Persona** | Mame Diarra Diop (comptable du site) |
| **Déclencheur** | Chaque matin pour le rapprochement quotidien, puis fin de mois pour la clôture |
| **Objectif** | Que les chiffres de SamaPlace soient identiques à ceux de l'agrégateur, et défendables devant sa direction |
| **Lot** | L1 |
| **Résultat attendu** | Rapprochement validé, rapport exporté, aucun écart non expliqué |

### Schéma d'expérience

```mermaid
journey
    title P12 - Rapprochement et clôture
    section Chaque matin
      Ouvrir le rapport de la nuit: 4: Mame Diarra
      Examiner les écarts signalés: 3: Mame Diarra
      Valider le rapprochement d'un clic: 5: Mame Diarra
    section Fin de mois
      Filtrer les recettes par période et zone: 4: Mame Diarra
      Comparer au rapport de rapprochement: 4: Mame Diarra
      Exporter pour la direction: 5: Mame Diarra
```

### Étapes détaillées

| # | Action | Canal / écran | Émotion | Friction ou risque | Réponse du produit | Stories |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Ouvre le rapport de rapprochement de la nuit | Tableau de bord | 4 | Rapport illisible | Correspondances, écarts et total en un seul écran | US-PAY-08 |
| 2 | Examine les écarts : paiement chez l'agrégateur mais absent de SamaPlace, présent chez SamaPlace mais absent du relevé, écart de montant | Tableau de bord | 3 | Ne sait pas quoi faire d'un écart | Chaque type d'écart est classé avec une action recommandée ; les deux valeurs sont côte à côte | US-PAY-08 |
| 3 | Traite chaque écart (affectation, correction, demande à l'agrégateur) | Tableau de bord | 3 | Erreur de manipulation | Écritures inverses, motif obligatoire, audit | US-PAY-09, US-CON-01 |
| 4 | Valide le rapprochement d'un clic | Tableau de bord | 5 | — | Rapport validé, daté, signé | US-PAY-08 |
| 5 | En fin de mois, filtre les recettes par période, site, zone, type de redevance, moyen de paiement | Tableau de bord | 4 | Chiffres différents selon les filtres | Totaux et graphiques recalculés de façon cohérente | US-TDB-02 |
| 6 | Vérifie que le total des paiements concorde avec le rapport de rapprochement | Tableau de bord | 4 | Écart de quelques francs | Concordance à l'unité près (montants en entiers FCFA) | US-TDB-02 |
| 7 | Exporte en Excel et PDF pour sa direction | Tableau de bord | 5 | Export différent de l'écran | L'export reflète exactement les filtres actifs, et est tracé | US-TDB-05 |

### Moment de vérité
**Le premier rapprochement sans aucun écart.** C'est ce que la comptable retient et raconte. Il transforme un outil « de plus » en outil qui la protège.

### Variantes et cas dégradés
| Situation | Parcours alternatif |
| --- | --- |
| Écart critique (présent chez SamaPlace, absent du relevé) | Alerte immédiate, anomalie bloquante pour la validation |
| Export de plus de 10 000 lignes | Préparation en arrière-plan, notification quand prêt |
| Les frais de transaction | Isolés des recettes de l'institution sauf prise en charge par elle |

### Indicateurs
| Indicateur | Cible proposée |
| --- | --- |
| Temps quotidien de rapprochement | Moins de 15 minutes (à comparer à la situation actuelle, à mesurer) |
| Écarts non expliqués au-delà de 48 h | 0 |
| Temps de clôture mensuelle | Réduction à mesurer par rapport à la référence |

---

# PARTIE D — Piloter, protéger et clôturer

---

## P13 — Piloter le site et rendre compte

| Fiche | |
| --- | --- |
| **Persona** | Dr Cheikh Fall (directeur du CROUS-T) |
| **Déclencheur** | Fin du mois, ou besoin de répondre à sa tutelle |
| **Objectif** | Comprendre la situation en moins d'une minute et décider |
| **Lot** | L1 |
| **Résultat attendu** | Décision éclairée : continuer, étendre à d'autres sites, signer la licence |

### Schéma d'expérience

```mermaid
journey
    title P13 - Pilotage du directeur
    section Rapport
      Recevoir le rapport mensuel de 2 pages: 4: Dr Fall
      Lire les chiffres clés et l'évolution: 5: Dr Fall
    section Approfondissement
      Ouvrir le tableau de bord en direct: 4: Dr Fall
      Cliquer sur un chiffre pour voir le détail: 4: Dr Fall
    section Décision
      Présenter à sa tutelle: 5: Dr Fall
      Décider de signer ou d'étendre: 5: Dr Fall
```

### Étapes détaillées

| # | Action | Canal / écran | Émotion | Friction ou risque | Réponse du produit | Stories |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Reçoit le **rapport mensuel de 2 pages** par e-mail et lien sécurisé | E-mail, PDF | 4 | Rapport trop technique ou trop long | Chiffres clés, évolution vs mois précédent, 5 plus gros impayés (noms masqués sauf droit), incidents | US-TDB-04 |
| 2 | Lit le taux d'occupation, les recettes, le recouvrement, les impayés | PDF | 5 | Chiffres incompréhensibles | Définitions identiques à celles du business plan et du tableau de bord | US-TDB-04, US-TDB-01 |
| 3 | Ouvre le tableau de bord pour vérifier en direct | Tableau de bord | 4 | Droits : il ne doit rien modifier par erreur | Rôle décideur en **lecture seule** | US-AUT-04, US-TDB-01 |
| 4 | Clique sur « impayés » pour voir la liste qui compose le chiffre | Tableau de bord | 4 | Chiffre sans détail = méfiance | Chaque chiffre mène à la liste détaillée | US-TDB-01 |
| 5 | Présente à sa tutelle et décide | Hors produit | 5 | Doute sur la fiabilité | Chiffres cohérents avec le rapprochement validé et les exports tracés | US-TDB-02, US-TDB-05 |

### Moment de vérité
**Le premier rapport mensuel.** C'est lui qui déclenche la conversion du pilote en licence. Il doit tenir en deux pages et parler d'argent récupéré, pas de fonctionnalités.

### Variantes et cas dégradés
| Situation | Parcours alternatif |
| --- | --- |
| Mois sans activité | Le rapport l'indique clairement plutôt que d'afficher des zéros ambigus |
| Plusieurs destinataires | Liste de diffusion paramétrable par l'administrateur |
| Le directeur veut comparer deux sites | Filtrage par site (lot suivant pour les multi-sites) |

### Indicateurs
| Indicateur | Cible proposée |
| --- | --- |
| Rapports ouverts dans les 3 jours | ≥ 80 % |
| Intention écrite de contractualiser après le pilote | Oui |

---

## P14 — Perdre son téléphone ou changer de numéro

| Fiche | |
| --- | --- |
| **Persona** | Awa Sow |
| **Déclencheur** | Elle perd son téléphone ou change de ligne |
| **Objectif** | Retrouver son accès et son historique sans ouvrir une brèche de sécurité |
| **Lot** | L1 |
| **Résultat attendu** | Compte rattaché au bon appareil ou au bon numéro, ancien accès coupé |

### Schéma de décision

```mermaid
flowchart TD
    A[Awa perd son téléphone] --> B{Garde-t-elle le même numéro ?}
    B -->|Oui, nouvelle SIM| C[Connexion par code SMS sur le nouvel appareil]
    C --> D[Elle ouvre Mes appareils et déconnecte l'ancien]
    B -->|Non, nouveau numéro| E[Elle va voir un agent]
    E --> F[L'agent vérifie son identité et enregistre la demande]
    F --> G[Le gestionnaire valide]
    G --> H[Code envoyé au NOUVEAU numéro]
    H --> I[Ancien numéro détaché, SMS d'information à l'ancien]
```

### Étapes détaillées

| # | Action | Canal / écran | Émotion | Friction ou risque | Réponse du produit | Stories |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Awa récupère sa SIM (même numéro) et se connecte avec un code SMS | Application | 3 | Peur qu'on utilise son compte | Connexion possible, session par appareil | US-AUT-01 |
| 2 | Elle ouvre **Mes appareils** et déconnecte l'ancien téléphone | Application | 4 | Ne sait pas qu'elle peut le faire | Liste des appareils (modèle, dernière activité, ville approximative), déconnexion en un geste, effet sous une minute | US-AUT-06 |
| 3 | Si le numéro change : elle demande à un agent | Visite | 2 | Peur de perdre son historique | Procédure claire expliquée par l'agent | US-AUT-05 |
| 4 | L'agent vérifie son identité (pièce ou connaissance de l'emplacement) | Application agent | 3 | Usurpation d'identité | **Validation humaine obligatoire** par le gestionnaire | US-AUT-05 |
| 5 | Le code est envoyé au **nouveau** numéro ; l'ancien est détaché | SMS | 4 | Ancien numéro encore actif chez un tiers | SMS d'information envoyé à l'ancien numéro | US-AUT-05 |
| 6 | Awa retrouve son historique et ses reçus | Application | 5 | — | Aucune perte de données | US-ECH-02, US-REC-01 |

### Moment de vérité
**Le contrôle humain du changement de numéro.** C'est le cas critique de fraude (prise de contrôle d'un compte). Un parcours trop simple ouvre une brèche, un parcours trop lourd exclut les gens : l'agent et le gestionnaire sont le bon compromis au pilote.

### Indicateurs
| Indicateur | Cible proposée |
| --- | --- |
| Délai de traitement d'un changement de numéro | < 48 heures |
| Prises de contrôle frauduleuses de compte | 0 |

---

## P15 — Départ ou transfert d'un occupant

| Fiche | |
| --- | --- |
| **Persona** | Mame Diarra (gestionnaire) ; **Assane** (cède son stand) et **Pape** (le reprend) |
| **Déclencheur** | Assane arrête son activité et cède le stand B-07 à Pape |
| **Objectif** | Garder un historique propre : qui a payé quoi, qui doit quoi |
| **Lot** | L1 |
| **Résultat attendu** | Échéances futures rattachées à Pape, dettes d'Assane conservées à son nom, état de sortie remis |

### Étapes détaillées

| # | Action | Canal / écran | Émotion | Friction ou risque | Réponse du produit | Stories |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Mame Diarra lance un transfert du stand B-07 | Tableau de bord | 3 | Oublier la date ou le sort des impayés | Formulaire guidé : date de fin d'Assane, date de début de Pape, sort des impayés (restent à Assane) | US-OCC-05 |
| 2 | Le système détecte qu'Assane a des impayés | Tableau de bord | 2 | Conflit sur la dette | Avertissement et validation d'un administrateur exigée | US-OCC-05 |
| 3 | Le transfert est effectif | Tableau de bord | 4 | Erreur de rattachement | Échéances futures rattachées à Pape, historique d'Assane intact | US-OCC-05 |
| 4 | Un **état de sortie** est généré pour Assane | PDF | 4 | Dispute sur le solde | PDF récapitulant paiements et soldes | US-OCC-06 |
| 5 | En cas de trop-perçu, Mame Diarra choisit remboursement, report ou don à l'institution | Tableau de bord | 3 | Décision sans trace | Choix obligatoire avec motif et trace | US-OCC-06, US-PAY-09 |
| 6 | Pape entre dans SamaPlace (P03) | SMS, application | 3 | Il doit tout découvrir | Même parcours que P03, avec explication orale de l'agent | US-OCC-01, US-OCC-03, US-OCC-04 |

### Cas particulier : départ simple
Si un occupant part sans successeur, la clôture annule les échéances postérieures, calcule le solde final et libère le bien. Si une dette subsiste, elle reste suivie dans les impayés, **rattachée à la personne et non au bien**.

### Moment de vérité
**L'état de sortie.** Il évite la dispute classique du « j'ai tout payé » en donnant une preuve écrite des deux côtés.

---

## P16 — Assistance et incident

| Fiche | |
| --- | --- |
| **Personas** | Mame Diarra (demande de l'aide), membre du support SamaPlace |
| **Déclencheur** | « Mon rapprochement ne tombe pas juste » ou « le SMS de reçu ne part plus » |
| **Objectif** | Diagnostiquer vite, sans demander des captures d'écran, et sans que SamaPlace voie plus que nécessaire |
| **Lot** | L1 |
| **Résultat attendu** | Problème résolu, accès du support tracé et retiré automatiquement |

### Schéma d'expérience

```mermaid
sequenceDiagram
    actor MD as Mame Diarra
    actor Sup as Support SamaPlace
    participant Con as Console SamaPlace
    participant Esp as Espace du CROUS-T
    participant Aud as Journal d'audit

    MD->>Sup: Demande d'aide (WhatsApp ou téléphone)
    Sup->>Con: Ouvre une demande et réclame l'accès
    Con->>MD: Demande d'approbation (valable 2 heures)
    MD->>Con: Approuve
    Sup->>Esp: Consulte en lecture seule
    Esp->>Aud: Chaque page consultée est inscrite
    Sup->>MD: Explication ou correction proposée
    Con->>Sup: Accès retiré automatiquement à l'expiration
```

### Étapes détaillées

| # | Action | Canal / écran | Émotion | Friction ou risque | Réponse du produit | Stories |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Mame Diarra contacte le support | WhatsApp, téléphone | 2 | Attente sans réponse | Support réactif par WhatsApp, délai cible annoncé | *(support, hors stories)* |
| 2 | Le support demande l'accès à l'espace du client | Console | 3 | Méfiance : « que voit-il ? » | Demande envoyée à l'administratrice, durée limitée à 2 heures | US-ADM-05 |
| 3 | Mame Diarra approuve | Tableau de bord | 4 | Ne comprend pas la demande | Message clair : qui demande, pourquoi, pendant combien de temps | US-ADM-05 |
| 4 | Le support consulte en **lecture seule**, toutes les pages sont journalisées | Console | 4 | — | Identité du support inscrite à chaque consultation | US-ADM-05, US-CON-01 |
| 5 | Le problème est expliqué ou corrigé | Échange | 5 | Correction faite sans validation du client | Toute modification sensible reste faite par l'institution ou validée par elle | US-CON-01 |
| 6 | L'accès expire automatiquement | Console | 5 | Accès oublié ouvert | Retrait automatique à l'échéance | US-ADM-05 |

### Variante : incident majeur (panne de l'agrégateur ou du fournisseur SMS)
| Situation | Réponse |
| --- | --- |
| Opérateur de paiement en panne | Message demandant d'utiliser un autre opérateur ; information du client institution |
| Fournisseur SMS en panne | Bascule vers un canal de repli (WhatsApp ou e-mail) quand il est disponible ; seuls les messages essentiels continuent si le quota est atteint |
| Alerte de comportement suspect | L'administrateur voit le contexte, marque « vérifiée » ou « fraude confirmée » |

### Moment de vérité
**La demande d'approbation avant l'accès du support.** Elle prouve que SamaPlace respecte les données de ses clients.

---

## P17 — Fin de contrat : export puis effacement

| Fiche | |
| --- | --- |
| **Persona** | Administrateur d'institution (Mame Diarra), administrateur SamaPlace |
| **Déclencheur** | Résiliation ou non-renouvellement de la licence |
| **Objectif** | Partir avec toutes ses données, puis voir ses données effacées selon des règles claires |
| **Lot** | L1 |
| **Résultat attendu** | Archive complète remise, effacement certifié après la période de conservation |

### Chronologie

```mermaid
flowchart LR
    A[Résiliation enregistrée] --> B[Demande d'export complet]
    B --> C[Archive reçue sous 24 h : CSV et PDF]
    C --> D[Vérification de cohérence]
    A --> E[Période de conservation de 90 jours]
    E --> F[Effacement ou anonymisation]
    F --> G[Certificat d'effacement]
    F --> H[Pièces soumises à obligation légale conservées, séparées et signalées]
```

### Étapes détaillées

| # | Action | Canal / écran | Émotion | Friction ou risque | Réponse du produit | Stories |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | L'institution demande l'export complet | Tableau de bord | 3 | Peur d'être « prise en otage » | Droit d'export garanti, sans condition, notification par SMS | US-ADM-06 |
| 2 | Elle reçoit sous 24 heures une archive : biens, occupants, échéances, paiements, reçus, signalements | Lien sécurisé | 4 | Archive incomplète ou incohérente | Montants, dates et statuts identiques à l'application (test de cohérence automatisé) | US-ADM-06 |
| 3 | La résiliation lance une période de conservation de 90 jours | Console, e-mail | 3 | Confusion sur ce qui se passe des données | Calendrier communiqué : quand, quoi, pourquoi | US-ADM-07 |
| 4 | À la fin, les données personnelles sont effacées ou anonymisées | Coulisses | 4 | Conservation excessive | Effacement exécuté et vérifié | US-ADM-07 |
| 5 | Un certificat d'effacement est remis | PDF | 5 | Contestation ultérieure | Certificat daté ; pièces comptables obligatoires conservées à part et signalées | US-ADM-07, US-CON-04 |

### Moment de vérité
**La facilité de partir.** Une institution qui sait qu'elle peut partir avec toutes ses données est plus à l'aise pour s'engager.

---

# PARTIE E — Lot 2 : extension aux logements et à la vitrine

---

## P18 — Suivre ses loyers depuis l'étranger

| Fiche | |
| --- | --- |
| **Persona** | Cheikh Thiam (propriétaire de la diaspora) |
| **Déclencheur** | Il veut arrêter de dépendre d'un parent ou d'un intermédiaire pour ses loyers |
| **Objectif** | Voir qui a payé, être alerté des retards, sans présence sur place |
| **Lot** | L2 |
| **Résultat attendu** | Trois logements gérés, loyers encaissés à date, historique propre |

```mermaid
journey
    title P18 - Cheikh gère ses logements à distance
    section Démarrage
      Créer son compte et choisir le palier Particulier: 4: Cheikh
      Enregistrer ses 3 logements: 4: Cheikh
      Ajouter ses locataires déjà en place: 3: Cheikh
    section Quotidien
      Recevoir une notification de paiement: 5: Cheikh
      Être alerté d'un retard: 3: Cheikh
    section Croissance
      Acheter un 4e bien et passer au palier Standard: 4: Cheikh
```

| # | Action | Canal / écran | Émotion | Friction ou risque | Réponse du produit | Stories |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Crée son compte propriétaire et choisit le palier « Particulier » (1 à 3 biens, 2 000 F/mois) | Web, depuis l'étranger | 4 | Fuseau horaire, moyen de paiement de l'abonnement | Interface identique, fuseau correct, paiement de l'abonnement possible à distance | US-LOG-01, US-LOG-04, US-MON-01 |
| 2 | Enregistre chaque logement : adresse, type, loyer, charges, caution, jour d'échéance | Web | 4 | Saisie fastidieuse | Formulaire simple, import en lot possible | US-LOG-01 |
| 3 | Ajoute ses locataires, qui reçoivent un SMS de bienvenue et de consentement | Web, SMS | 3 | Locataires méfiants devant un nouvel outil | Message clair au nom du propriétaire ; explication préalable par son contact local | US-LOG-01, US-OCC-04 |
| 4 | Reçoit une notification à chaque paiement et à chaque retard | E-mail, WhatsApp | 5 | Trop de notifications | Notifications paramétrables ; résumé regroupé | US-LOG-04 |
| 5 | Acquiert un 4ᵉ bien et se voit proposer le palier « Standard » (5 000 F/mois) | Web | 4 | Surprise sur le prix | Message de dépassement clair, sans perte de données | US-LOG-01, US-ADM-02 |
| 6 | Configure son compte de réception (mobile money local ou compte accepté par l'agrégateur) | Web | 3 | Compte à l'étranger non accepté | Vérification de test, explication des options acceptées | US-LOG-04, US-PAR-06 |

**Moment de vérité** : la première notification de paiement reçue à l'étranger, sans appeler personne.

---

## P19 — Louer, payer et prouver son sérieux

| Fiche | |
| --- | --- |
| **Persona** | Fatou Gueye (locataire) |
| **Déclencheur** | Elle veut payer son loyer simplement, puis se constituer un dossier de bonne payeuse |
| **Objectif** | Payer chaque mois avec reçu, et obtenir une attestation à présenter à un futur bailleur |
| **Lot** | L2 |

```mermaid
journey
    title P19 - Fatou et son attestation de bonne payeuse
    section Chaque mois
      Payer son loyer avec reçu: 5: Fatou
      Voir son historique de ponctualité: 4: Fatou
    section Un an plus tard
      Demander une attestation de bon payeur: 4: Fatou
      Choisir ce qu'elle partage: 4: Fatou
      Présenter l'attestation avec son QR code: 5: Fatou
```

| # | Action | Canal / écran | Émotion | Friction ou risque | Réponse du produit | Stories |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Paie son loyer (même parcours que P04) | Application | 5 | — | Reçu avec QR et SMS | US-PAY-01, US-LOG-03 |
| 2 | Consulte son historique de ponctualité | Application | 4 | Historique perçu comme une surveillance | Historique sous son contrôle, explications claires | US-LOG-03, US-ECH-02 |
| 3 | Demande une **attestation de bon payeur** | Application | 4 | Peur d'exposer trop d'informations | **Accord explicite** avant génération | US-LOG-03 |
| 4 | Présente l'attestation PDF avec QR code | PDF | 5 | Fausse attestation | Un tiers qui scanne le QR voit uniquement ce que Fatou a accepté de partager | US-LOG-03, US-REC-03 |

**Moment de vérité** : l'attestation lui ouvre des portes, ce qui donne une vraie raison de préférer le paiement tracé au paiement en espèces.

---

## P20 — Vérifier, publier et booster une annonce

| Fiche | |
| --- | --- |
| **Persona** | Agence Teranga Immo (annonceur), modérateur SamaPlace |
| **Déclencheur** | L'agence veut se démarquer des fausses annonces des réseaux sociaux |
| **Objectif** | Obtenir le badge « Annonceur vérifié », publier, puis booster une annonce |
| **Lot** | L2 |

```mermaid
journey
    title P20 - L'agence publie une annonce vérifiée
    section Vérification
      Demander l'option publication: 4: Agence
      Fournir pièce d'identité et preuve d'existence: 3: Agence
      Recevoir le badge Annonceur vérifié: 5: Agence
    section Publication
      Rédiger l'annonce avec photos: 4: Agence
      Attendre la modération: 3: Agence
      Voir l'annonce publiée: 5: Agence
    section Visibilité
      Acheter un boost de 7 jours: 4: Agence
      Recevoir le résumé de performance: 4: Agence
```

| # | Action | Canal / écran | Émotion | Friction ou risque | Réponse du produit | Stories |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Demande l'option publication (+1 000 F/mois) et envoie ses pièces | Web | 3 | Lourdeur administrative | Liste claire des pièces, dossier en « à vérifier » | US-VIT-01 |
| 2 | Le dossier est approuvé, le badge est attribué | Console, notification | 5 | Refus incompréhensible | En cas de refus, motif communiqué | US-VIT-01 |
| 3 | Crée l'annonce : type, quartier, loyer, surface, photo(s), contact | Web | 4 | Annonce incomplète | Champs obligatoires, aperçu | US-VIT-02 |
| 4 | L'annonce passe en modération (cible 24 h) | Console | 3 | Attente | Contrôles automatiques (photos dupliquées, loyer anormal, mots suspects) pour accélérer le tri | US-VIT-03 |
| 5 | L'annonce est publiée ; elle disparaît automatiquement si le bien est loué via SamaPlace | Vitrine | 5 | Annonce périmée | Retrait automatique à l'affectation d'un locataire | US-VIT-02 |
| 6 | Achète un **boost de 7 jours**, prix affiché avant paiement | Web | 4 | Doute sur l'utilité | Annonce mise en tête avec la mention « Mise en avant », résumé de performance à la fin | US-VIT-06 |

**Moment de vérité** : le badge « Annonceur vérifié » est ce qui distingue SamaPlace des plateformes ouvertes ; la rigueur de la modération en est la condition.

---

## P21 — Chercher un logement et contacter un annonceur

| Fiche | |
| --- | --- |
| **Persona** | Visiteur sans compte |
| **Déclencheur** | Il cherche un logement ou un local |
| **Objectif** | Trouver une annonce fiable et contacter l'annonceur facilement |
| **Lot** | L2 |

```mermaid
journey
    title P21 - Un visiteur cherche un logement
    section Recherche
      Arriver depuis un moteur de recherche: 3: Visiteur
      Filtrer par ville, quartier, type et budget: 4: Visiteur
      Ouvrir une annonce avec badge vérifié: 4: Visiteur
    section Contact
      Contacter l'annonceur sur WhatsApp: 5: Visiteur
    section Protection
      Signaler une annonce douteuse: 3: Visiteur
```

| # | Action | Canal / écran | Émotion | Friction ou risque | Réponse du produit | Stories |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Arrive sur la vitrine depuis un moteur de recherche | Web mobile | 3 | Page lente | Pages lisibles sur petit écran, indexables, affichées en moins de 3 secondes | US-VIT-04 |
| 2 | Filtre par ville, quartier, type, budget | Web | 4 | Trop de résultats | Résultats avec photo, loyer et badge | US-VIT-04 |
| 3 | Ouvre une annonce et contacte l'annonceur | WhatsApp, appel | 5 | Doute sur l'authenticité | Message pré-rempli ; badge vérifié visible | US-VIT-04 |
| 4 | Signale une annonce suspecte | Web | 3 | Signalement sans suite | À 3 signalements indépendants, l'annonce est masquée en attente d'examen | US-VIT-05 |

**Moment de vérité** : la première annonce trouvée qui s'avère réelle, ce qui fait la différence avec les groupes de réseaux sociaux.

---

## 5. Couverture des user stories par les parcours

Sur les **87 user stories** du document `SamaPlace_User_Stories.md`, **76 apparaissent dans au moins un parcours**. Les 11 autres n'ont pas de parcours dédié, pour des raisons différentes :

| Story | Pourquoi elle n'apparaît pas | Que faire |
| --- | --- | --- |
| US-CON-02 (sauvegardes) et US-CON-03 (protection des données) | Invisibles pour l'utilisateur : ce sont des garanties techniques | Les vérifier par des tests techniques, pas par des tests de parcours |
| US-CON-06 (droits sur ses données) | Parcours rare, initié par l'occupant auprès d'un agent | Ajouter un parcours court « Demander l'accès ou l'effacement de mes données » |
| US-ADM-04 (suspension d'un client) | Cas exceptionnel | Ajouter un parcours « Client suspendu : ce que voient l'administrateur et les occupants » après décision D2 |
| US-REC-05 (notifications à l'équipe de gestion) | Transverse | À intégrer dans P09, P11 et P12 lors de la conception |
| US-TDB-03 (performance des agents) | Usage secondaire du gestionnaire | À intégrer dans P08 côté gestionnaire |
| US-LOG-02 (bail, caution, charges) et US-LOG-05 (agence multi-propriétaires) | Lot 2, hors parcours principaux | Parcours à écrire au démarrage du lot 2 |
| US-MON-02, US-MON-03, US-MON-04 (parrainage, indicateurs SaaS, contrats en ligne) | Parcours internes SamaPlace ou secondaires | À écrire au démarrage du lot 2 |

---

## 6. Parcours selon le canal : ce que chaque persona doit pouvoir faire

Cette matrice vérifie le principe « le smartphone n'est pas obligatoire ».

| Action | Awa (smartphone) | Moussa (téléphone simple) | Ibrahima (agent) |
| --- | --- | --- | --- |
| Connaître son échéance | Application, SMS | SMS de rappel | Liste de tournée |
| Payer | Application (P04), lien SMS (P05) | Avec l'agent (P06) ou par un proche (P05) | Lance le paiement pour l'occupant (P06) |
| Recevoir sa preuve | Application + SMS | SMS | Voit « confirmé » dans l'historique |
| Signaler un problème | Application (P10) | Via l'agent *(à préciser)* | Saisit pour l'occupant ou note un constat |
| Contester un paiement | Application (P11) | Via l'agent ou le gestionnaire *(à préciser)* | Transmet au gestionnaire |
| Récupérer son accès | Seule (P14) | Avec un agent (P14) | Vérifie l'identité |
| Donner son consentement | Lien web (P03) | **Écart G1** | Recueille avec trace |

---

## 7. Écarts détectés entre les parcours et les user stories

En déroulant les parcours étape par étape, j'ai trouvé des situations que les user stories actuelles **ne couvrent pas encore**. Elles sont à discuter et, si vous les retenez, à ajouter au document de user stories.

| # | Écart | Parcours | Gravité | Proposition |
| --- | --- | --- | --- | --- |
| G1 | **Consentement d'un occupant sans Internet** : la story US-OCC-04 repose sur un lien web, inutilisable avec un téléphone simple sans données | P03 | Élevée (exclusion dès le départ) | Consentement recueilli par l'agent avec trace (date, agent, texte lu) ou réponse par SMS |
| G2 | **Pas de récapitulatif « site prêt »** avant d'ouvrir les paiements | P02 | Moyenne | Écran de contrôle avant activation : biens, règles, compte de réception, équipe |
| G3 | **Pas de liste de démarrage guidée** après la première connexion | P01 | Moyenne | Checklist d'onboarding : sites, biens, règles, compte, équipe |
| G4 | **Reçu pour le tiers payeur** : quand un proche paie par lien, il ne reçoit qu'une confirmation à l'écran, le reçu SMS part vers l'occupant | P05 | Faible | Page de confirmation avec lien vers le reçu, ou envoi à un numéro saisi par le payeur |
| G5 | **Frais non visibles par l'occupant sans smartphone** dans le paiement assisté : le principe « frais affichés avant validation » n'est garanti que sur écran | P06 | **Élevée** (contredit un engagement du business plan) | Message de l'opérateur ou SMS avec le total avant validation ; à défaut, lecture obligatoire par l'agent à partir d'un écran de confirmation que l'occupant atteste verbalement, avec trace |
| G6 | **Aucune notification par SMS d'un paiement « en attente »** pour un occupant sans application | P07 | Moyenne | SMS court « paiement en vérification, ne repayez pas » |
| G7 | **Pas de mode test explicite** tant que la porte de passage P2 (validation juridique du paiement) n'est pas levée | P02 | Moyenne | Environnement ou bandeau « mode test », aucun argent réel |
| G8 | **Kit de formation et aide-mémoire pour les agents** (ton de la visite, rôle de l'agent, ce qu'il ne doit jamais demander) : promis dans le business plan, absent des stories | P06, P09 | Moyenne | Livrable de conception à produire avec les parcours |
| G9 | **Récupération des reçus par les occupants avant la clôture d'un client** : l'export de l'institution ne règle pas l'accès des occupants à leurs propres preuves | P17 | Moyenne | Période d'avis aux occupants, téléchargement groupé de leurs reçus |

Les écarts **G1** et **G5** sont les plus importants : ils touchent au principe central « tout occupant peut payer et prouver, avec ou sans smartphone ».

---

## 8. Plan de tests terrain

Chaque parcours devient un scénario de test avec de vrais utilisateurs **avant** le lancement du pilote, sur le campus, avec des maquettes puis la version de test de l'application.

| Phase | Quand | Parcours | Participants | Ce qu'on observe |
| --- | --- | --- | --- | --- |
| 1. Entretiens | Avant la conception détaillée | P03, P04, P06 | 5 commerçants (dont 2 sans smartphone), 2 agents | Habitudes de paiement, peurs, mots utilisés, langue préférée |
| 2. Test de maquettes | Avant le développement des écrans | P04, P05, P07, P10 | 5 commerçants, 1 gestionnaire | Compréhension des écrans, de l'écran des frais, des messages d'attente |
| 3. Test de l'application | Pendant le mois de tests | P04 à P12 | 10 commerçants, 3 agents, 1 comptable | Réussite sans aide, temps, erreurs, abandons |
| 4. Test en conditions réelles | Début du pilote | P08, P12, P13 | Équipe complète | Hors ligne, rapprochement, premier rapport |
| 5. Revue de pilote | Fin de pilote | Tous | Décideur, gestionnaire, agents | Critères go/no-go (voir le document de user stories, §5) |

### Questions à poser à chaque test
1. **Qu'avez-vous compris de ce que vous voyez ?** (sans explication préalable)
2. **À quel moment avez-vous hésité ?**
3. **Qu'est-ce qui vous aurait fait confiance ou, au contraire, douter ?**
4. **Qu'auriez-vous fait si le paiement n'était pas passé ?**
5. **Pouvez-vous me dire, dans vos mots, ce que vous allez recevoir après avoir payé ?**

### Seuils de réussite proposés pour un test de parcours
| Critère | Seuil |
| --- | --- |
| Participants qui terminent le parcours sans aide | ≥ 80 % |
| Participants qui peuvent expliquer ce que sont les frais affichés | ≥ 90 % |
| Participants qui disent « je referais ce parcours » | ≥ 80 % |
| Erreurs graves (mauvais montant, double paiement évité de justesse) | 0 |

---

## 9. Décisions à prendre à partir de ce document

| # | Décision | Recommandation provisoire |
| --- | --- | --- |
| H1 | Retenir les écarts G1 à G9 et les ajouter aux user stories | Oui pour G1, G5, G6, G7 avant le pilote ; G2, G3, G4, G8, G9 selon la capacité |
| H2 | Remplacer les personas fictifs par des profils réels | Oui, dès les entretiens de la phase 1 |
| H3 | Fixer la langue des SMS clés (wolof écrit ou français) | Wolof écrit pour les SMS essentiels, avec validation par des locuteurs du campus |
| H4 | Écrire les parcours manquants (suspension, droits sur les données) | Après arbitrage des décisions D2 et D4 des user stories |
| H5 | Préciser comment un occupant sans smartphone signale un problème ou conteste un paiement | Via l'agent au pilote, avec numéro d'appel dédié en complément |

---

*Fin du document — version 0.1. Prochaines étapes : relecture par l'équipe, entretiens terrain pour remplacer les personas fictifs, arbitrage des écarts G1 à G9, mise à jour des user stories, puis maquettes des écrans clés (P04, P06, P07, P10).*
