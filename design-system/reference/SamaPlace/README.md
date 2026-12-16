SamaPlace gère les espaces marchands, les loyers et leurs paiements mobiles au Sénégal. Ses utilisateurs (propriétaires, gérants de marché, locataires, commerçants) ne sont pas à l'aise avec la technologie : chaque écran doit rassurer, montrer peu et se comprendre sans aide. Ce système est la seule référence pour le tableau de bord web (React + Tailwind CSS v4), les vues Laravel et l'application Flutter.

## Principes
- **Un écran, une action.** Un seul `Button` `primaire` par écran, en bas, à portée du pouce.
- **Le montant d'abord.** Le chiffre qui compte est le plus gros de l'écran, en `montant` (40 px, ExtraBold, chiffres tabulaires).
- **Jamais d'icône sans mot.** Chaque `Icon` porte son libellé écrit à côté ; une icône seule (œil, retour) a un `libelle` lu par les lecteurs d'écran.
- **Des boutons pour les pouces.** 56 px (`spacing-bouton`), 48 px minimum (`spacing-cible`), 12 px entre deux zones de clic (`gap-3`).
- **Rassurer à chaque étape.** Récapitulatif (`Sheet`) avant de payer, reçu tout de suite après, phrases calmes.
- **Inspiré de la sobriété de Wave** : un chiffre au centre, trois gestes, beaucoup d'air. Ne reprenez ni son logo, ni sa mascotte, ni ses couleurs.

## Contenu et ton
- Vouvoiement, phrases courtes, mots de tous les jours. Écrivez « Payer mon loyer », « Argent reçu », « Il reste 25 000 F à payer ».
- Jamais de jargon : pas de « transaction », « débit », « solde créditeur », « échec », « erreur 402 ».
- Boutons : un verbe + un objet (« Ajouter un bien », « Voir mon reçu »). Jamais « OK », « Valider », « Soumettre ».
- Un message dit **ce qui s'est passé**, puis **quoi faire** : « Le paiement n'est pas passé. Votre argent n'a pas été retiré. Réessayez. »
- Montants : `formatMontant()` → « 60 000 F » (espace insécable, « F » après, jamais de décimales). « FCFA » en toutes lettres sur les reçus et documents officiels.
- Dates en mots courts : « 5 janv. », « hier », « aujourd'hui ». Heures : « 10 h 12 ». Numéros : « 77 123 45 67 ».
- Pas d'emoji dans l'interface. Pas de majuscules d'imprimerie sauf « ÉTAPE 1 » dans `Steps`.

## Couleurs
- **60 / 30 / 10.** 60 % `color-fond` (bleu glace) et `color-carte` (blanc), 30 % `color-primaire` (bleu roi), 10 % accents `color-accent` (ciel) et `color-succes` (menthe).
- Dans les écrans, utilisez **uniquement les jetons de rôle** : `fond`, `carte`, `encre`, `encre-douce`, `primaire`, `primaire-appuye`, `sur-primaire`, `accent`, `accent-doux`, `lien`, `focus`, `succes`, `succes-doux`, `succes-texte`, `alerte`, `alerte-doux`, `attente`, `attente-doux`, `bordure`, `bordure-champ`, `desactive`, `desactive-texte`. Les échelles (`roi-*`, `ciel-*`, `menthe-*`, `glace-*`, `ardoise-*`, `corail-*`, `ambre-*`) servent à construire les composants.
- Texte courant en `color-encre` (14,5:1 sur `color-carte`) : jamais de noir pur. Texte secondaire en `color-encre-douce`, 16 px minimum.
- **Jamais de texte en `color-accent` ni en `color-succes`** (2,6:1 et 1,5:1 sur blanc). Les liens sont en `color-lien`. Sur `color-succes`, on écrit en `color-primaire` (6,8:1).
- Les couleurs d'état ont chacune un fond doux et un texte : `succes-doux`/`succes-texte`, `alerte-doux`/`alerte`, `attente-doux`/`attente`. Elles s'affichent toujours avec une icône et un mot.
- Un seul thème clair pour l'instant. Pas de mode sombre tant qu'il n'est pas dessiné dans ce système.

## Typographie
- Une seule famille : **Plus Jakarta Sans** (licence OFL), fichiers auto-hébergés dans `fonts/` (400, 500, 600, 700, 800). Aucune autre police.
- Styles, du plus grand au plus petit : `montant` 40/44, `titre-1` 28/34, `titre-2` 22/28, `titre-3` 19/26, `bouton` 18/24, `montant-liste` 18/24, `corps` et `corps-fort` 17/26, `aide` et `bouton-compact` 16, `mention` et `onglet` 14.
- Texte courant jamais sous 16 px sur mobile. `mention` (14 px) seulement pour un badge ou un mot isolé, jamais pour une phrase.
- Montants toujours en chiffres tabulaires (`tabular-nums`) pour qu'ils s'alignent dans les listes.
- Paragraphes de 3 lignes au plus ; interligne 1,5 pour le texte.

## Espacements, rayons, ombres
- Pas de base 4 px (`spacing`) : utilisez les multiples Tailwind (`p-4` = 16 px, `gap-6` = 24 px). 16 px de marge d'écran, 20 px dans les cartes (`p-5`), 24 px entre deux blocs.
- Tailles tactiles nommées : `h-bouton` 56, `h-bouton-compact` 48, `size-cible` 48, `min-h-champ` 64, `h-entete` 64, `h-nav` 72.
- Rayons : `radius-champ` et `radius-bouton` 16, `radius-carte` 20, `radius-feuille` 24, `radius-pastille` pour les badges, puces et avatars, `radius-petit` 8 pour les aides.
- Ombres douces teintées de bleu roi : `shadow-carte` pour les cartes, `shadow-flottant` pour ce qui flotte, `shadow-feuille` pour les feuilles du bas. Pas de bordure colorée sur un côté des cartes.

## Iconographie
- Les 19 icônes du système (`Icon`, liste dans `components/src/icones.js`) : grille de 24 px, trait de 2 px aux bouts arrondis, forme pleine décalée de 1,2 px.
- La forme pleine a un sens : menthe = positif (payer, encaisser, reçu, sécurité), ciel = information, corail = problème (signaler).
- Taille : 24 à 28 px dans les boutons et listes, 36 px dans les tuiles, toujours dans une zone de clic de 48 px.
- Une icône manque ? Dessinez-la dans ce style et ajoutez-la à `icones.js` : aucune autre bibliothèque d'icônes.

## États et accessibilité
- Contrastes vérifiés : tout texte ≥ 4,5:1 sur son fond, texte courant ≥ 7:1 pour la lecture en plein soleil, contours de champ ≥ 3:1 (`color-bordure-champ`).
- Focus clavier : contour plein de 3 px en `color-focus`, décalé de 3 px ; sur `color-primaire`, il passe en `color-sur-primaire`.
- Survol : fond un ton plus foncé (`primaire-appuye`, `ciel-200`, `corail-100`). Appui : `scale-98`. Désactivé : `desactive` / `desactive-texte`, et le libellé dit pourquoi.
- Chargement : la roue remplace l'icône et le texte dit ce qui se passe (« Paiement en cours… »). Réussite : le bouton passe en `color-succes` avec une coche.
- Hors connexion : `Message ton="attente"` qui rassure (« Votre paiement partira dès que la connexion revient »).
- Chaque champ a un `<label>` visible ; chaque message d'erreur est relié au champ (`aria-describedby`).

## Mise en page mobile
- Fond `color-fond`, contenus sur des cartes `color-carte`. Largeur de lecture : une colonne de 360 à 480 px.
- De haut en bas : `TopBar` (ou le salut sur l'accueil), le chiffre (`BalanceCard`), trois actions au plus, la liste, la `BottomNav`.
- Le bouton principal reste visible en bas de l'écran ; réservez `pb-nav` sous le contenu quand la `BottomNav` est affichée.
- Le tableau de bord web suit les mêmes règles en plus large : cartes en grille `grid-cols-1 md:grid-cols-2 lg:grid-cols-3`, jamais de tableau dense pour les novices.

## Mouvement
- Sobre : transitions de 150 ms (couleurs, appui), 300 ms pour une barre de progression ou une feuille qui monte.
- Pas d'animation décorative. Tout mouvement s'arrête si l'utilisateur a demandé moins d'animations (géré dans `samaplace.css`).

## Logo
- Trois pistes sont proposées dans le groupe d'images **Logos** (maison validée, épingle « ma place », quatre places), en attendant les logos officiels.
- Mot-symbole : « Sama » en Plus Jakarta Sans ExtraBold 800, « Place » en Medium 500, en `color-primaire` (ou `color-sur-primaire` sur bleu roi). Zone de protection : la hauteur du « S ». Taille minimale : 24 px pour le symbole.
- Le nom SamaPlace est provisoire : vérifiez sa disponibilité (OAPI, nom de domaine) avant tout dépôt.

## Ajouts volontaires
La charte graphique v1 définissait les boutons, le champ montant, le champ téléphone, la carte de solde, les badges, les messages, le parcours guidé, la barre de navigation, les cartes, les lignes de paiement et les icônes. Le système ajoute, parce que l'application en a besoin :
- `Field` : la base commune de tous les champs (le montant et le téléphone s'appuient dessus).
- `TopBar` : l'en-tête avec retour, présent sur tous les écrans secondaires.
- `Sheet` : le récapitulatif avant de payer, exigé par le principe « Rassurer à chaque étape ».
- `EmptyState` : le premier écran d'un propriétaire qui n'a encore rien ajouté.
- `Avatar` et `ProgressBar` : déjà présents dans la charte (lignes de paiement, carte de solde), isolés pour être réutilisés.

## Où trouver quoi
- `tokens.json` : **la seule source** des valeurs. Ne la contournez jamais.
- `code/samaplace.css` : la feuille Tailwind CSS v4 à importer (thème + classes `sp-*`). Voir la section Tailwind CSS v4.
- `code/samaplace.theme.css` et `code/flutter/sp_tokens.dart` : générés depuis `tokens.json` par `code/build-tokens.mjs`.
- `components/src/` : les composants React. `components/<Composant>/README.md` : leurs règles d'usage.
- `fonts/` : la police. `assets/Icones` et `assets/Logos` : les fichiers SVG.
