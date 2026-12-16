# Design system SamaPlace

Cette spécification est le contrat visuel et d'interaction de toutes les interfaces SamaPlace : application web, parcours public express et composants partagés. Elle complète les fiches présentes dans `design-system/reference/SamaPlace/components/`.

## Sources et règles de changement

1. **Valeurs** : `design-system/samaplace-design-system/tokens.json` est la source des couleurs, de la typographie, des espacements, des rayons et des ombres.
2. **CSS** : `design-system/samaplace-design-system/code/samaplace.theme.css` est généré depuis les tokens. Les classes `sp-*` du fichier `samaplace.css` portent les règles des composants.
3. **React** : consommer les composants depuis `@shared/design-system`. Ne pas recopier leurs styles dans un module.
4. **Parcours express** : `src/public-lite/index-lite/lite.css` charge le même thème et les mêmes rôles de couleur, avec une feuille légère adaptée à son entrée séparée.

Un changement de valeur passe par `tokens.json`, puis `node design-system/samaplace-design-system/code/build-tokens.mjs`. Un changement de comportement ou d'apparence passe par le composant partagé et ses styles. Les écrans métier choisissent le contenu et les données ; ils ne recréent pas les fondations visuelles.

Les valeurs Tailwind historiques restent actives pour permettre la migration des écrans existants. Pour tout nouveau code, employer les rôles documentés ici, pas les couleurs génériques ou des valeurs hexadécimales.

## Palette et usage

| Rôle | Valeur | Usage |
|---|---:|---|
| `fond` | `#e8f6ff` | Fond d'écran et zones de respiration. |
| `carte` | `#ffffff` | Cartes, champs, feuilles et panneaux. |
| `encre` | `#1e2a3b` | Texte courant et titres secondaires. Jamais de noir pur. |
| `encre-douce` | `#4a5b70` | Aide, description, date et texte secondaire. |
| `primaire` | `#0b3d91` | Action principale, titre important, montant principal et marque. |
| `primaire-appuye` | `#0a3379` | Survol et appui d'une action principale. |
| `sur-primaire` | `#ffffff` | Texte et icône sur une surface primaire. |
| `accent` | `#3ba7f2` | Indicateur, icône ou progression. **Ne jamais l'utiliser pour du texte.** |
| `accent-doux` | `#d8eefd` | Fond secondaire, sélection douce et information. Texte associé en `primaire`. |
| `lien` / `focus` | `#1268b3` | Lien lisible et anneau de focus clavier. |
| `succes` | `#7fe7d6` | Fond de réussite, coche et indicateur. Texte associé en `primaire`. |
| `succes-doux` / `succes-texte` | `#ddf8f3` / `#0b6e5f` | Message de réussite et son texte. |
| `alerte-doux` / `alerte` | `#ffedea` / `#b03a27` | Erreur, retard ou action destructive. |
| `attente-doux` / `attente` | `#fff3d6` / `#8a5300` | En attente, réseau lent ou hors connexion. |
| `bordure` | `#d6e6f3` | Séparation décorative ; ne porte pas seule une information. |
| `bordure-champ` | `#6f86a0` | Contour de contrôle interactif. |
| `desactive` / `desactive-texte` | `#e6edf4` / `#4a5b70` | Action indisponible avec contraste lisible. |

Les échelles `roi-*`, `ciel-*`, `menthe-*`, `glace-*`, `ardoise-*`, `corail-*` et `ambre-*` servent à construire le système. Les vues de produit utilisent les rôles ci-dessus. La couleur ne suffit jamais pour exprimer un statut : joindre un mot et, si le composant le prévoit, une icône.

## Typographie

Une seule famille : **Plus Jakarta Sans**, auto-hébergée et licenciée OFL. Aucun écran ne charge une police distante ou une seconde famille.

| Style | Taille / interligne | Graisse | Usage |
|---|---:|---:|---|
| `montant` | 40 / 44 px | 800 | Chiffre principal, un seul par écran. Chiffres tabulaires. |
| `titre-1` | 28 / 34 px | 700 | Titre d'écran. |
| `titre-2` | 22 / 28 px | 700 | Titre de section ou de feuille. |
| `titre-3` | 19 / 26 px | 700 | Titre de carte ou de ligne. |
| `bouton` | 18 / 24 px | 700 | Bouton de taille normale. |
| `montant-liste` | 18 / 24 px | 800 | Montant de liste et récapitulatif. Chiffres tabulaires. |
| `corps` / `corps-fort` | 17 / 26 px | 400 / 600 | Texte courant et libellé important. |
| `aide` | 16 / 24 px | 500 | Aide, date, sous-titre et description. |
| `bouton-compact` | 16 / 22 px | 700 | Bouton compact et puce de sélection. |
| `mention` | 14 / 20 px | 600 | Mot isolé, badge ou statut court. Jamais une phrase d'aide. |
| `onglet` | 14 / 18 px | 700 | Libellé de navigation basse avec zone tactile de 48 px. |

Texte courant mobile : 16 px minimum. Les paragraphes font trois lignes au plus quand c'est possible. Utiliser `tabular-nums` pour aligner montants et chiffres comparables.

## Espacement, taille et grille

L'unité de base vaut **4 px** ; les classes d'espacement Tailwind sont des multiples de cette unité. Pour les écrans et composants partagés, appliquer ces valeurs :

| Contexte | Valeur |
|---|---:|
| Écart icône / libellé compact | 4 px (`gap-1`) |
| Entre éléments proches | 8 px (`gap-2`) |
| Entre cibles interactives | 12 px minimum (`gap-3`) |
| Marge latérale mobile | 16 px (`p-4`) |
| Intérieur d'une carte | 20 px (`p-5`) |
| Entre blocs d'une page | 24 px (`gap-6`) |
| Entre sections | 32 px (`gap-8`) |
| Zone tactile minimale | 48 × 48 px (`size-cible`, `min-h-cible`) |
| Bouton compact / bouton principal | 48 / 56 px de haut |
| Champ / en-tête / navigation basse | 64 / 64 / 72 px |

Sur téléphone, réserver 16 px entre le bord et le contenu. La largeur de lecture courante est de 360 à 480 px. Sur grand écran, garder le contenu centré ; répartir les cartes sur une, deux puis trois colonnes (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`). Préférer des cartes et listes lisibles aux tableaux denses. Une liste longue peut proposer recherche, filtres simples et pagination.

La navigation mobile contient quatre entrées au plus, chacune avec icône et libellé. Quand elle reste fixée en bas, le contenu réserve la hauteur `pb-nav`. Garder le bouton principal de l'écran visible sans le superposer à la navigation.

## Contours, rayons et ombres

| Élément | Rayon |
|---|---:|
| Aide et vignette compacte | 8 px (`radius-petit`) |
| Champ et bouton | 16 px (`radius-champ`, `radius-bouton`) |
| Carte et message | 20 px (`radius-carte`) |
| Carte de solde et feuille | 24 px (`radius-feuille`) |
| Badge, puce et avatar | Pastille (`radius-pastille`) |

Les champs ont un contour de 2 px en `bordure-champ`. Les séparations décoratives utilisent `bordure`. Les erreurs et réussites peuvent changer le contour selon leur état. Ne pas ajouter de bordure colorée sur un seul côté d'une carte.

| Niveau | Ombre | Emploi |
|---|---|---|
| Carte | `shadow-carte` | Surface blanche posée sur le fond. |
| Flottant | `shadow-flottant` | Menu, bouton fixe ou dialogue. |
| Feuille | `shadow-feuille` | Panneau qui monte du bas de l'écran. |

Ne pas empiler plusieurs ombres sur un même élément. Une carte utilise son ombre ou une séparation discrète, pas les deux de manière systématique.

### Couches d'affichage

Garder un ordre commun pour éviter qu'une bannière ou un menu passe au-dessus d'une boîte de dialogue : contenu `0`, en-tête/navigation fixée `10`, menu ou liste déroulante `20`, notification `30`, dialogue et feuille bloquante dans la couche supérieure du navigateur. Un écran métier ne choisit pas son propre niveau de superposition ; ajouter une classe partagée si un nouveau niveau est nécessaire.

## Icônes et images

Employer `Icon` et les noms exportés par `NOMS_ICONES`. Les 19 icônes utilisent une grille 24 px, un trait arrondi de 2 px et, quand le sens le justifie, une forme pleine décalée de 1,2 px. Ne pas introduire une seconde bibliothèque d'icônes dans un écran.

- Bouton et ligne : icône de 24 à 28 px ; tuile : jusqu'à 40 px.
- Toute icône interactive dispose d'une cible d'au moins 48 px.
- Icône décorative : `aria-hidden`. Icône porteuse de sens : libellé accessible ; dans un bouton, préférer un texte visible.
- Les icônes menthe indiquent une action positive, le ciel une information et le corail un problème. Ne jamais employer une teinte d'accent comme texte.
- Les images de marque sont les ressources intégrées sous `public/` et `design-system/`. Respecter leur ratio, ne pas recolorer ni étirer le logo.

## Catalogue et règles d'usage des composants

Importer depuis `@shared/design-system`. Les pages métier fournissent les données et textes ; l'apparence et les interactions communes restent dans `shared/`.

| Famille | Composants | Règle commune |
|---|---|---|
| Action | `Button` | Un bouton primaire par écran ; verbe + objet ; états chargement, succès et désactivé explicites. |
| Saisie | `Field`, `FieldHelp`, `TextareaField`, `SelectField`, `DateField`, `SearchField`, `FileField` | Libellé visible, aide reliée par `aria-describedby`, erreur associée. |
| Choix | `Checkbox`, `RadioGroup`, `Switch` | Toute l'étiquette est cliquable ; sélection clavier et focus visibles. |
| Saisie métier | `AmountField`, `PhoneField` | Validation et formatage homogènes ; ne pas recoder ces règles dans un écran. |
| Chargement | `Spinner`, `Skeleton`, `ProgressBar` | Toujours indiquer ce qui charge ou la progression en mots accessibles. |
| Contenu | `Card`, `BalanceCard`, `List`, `ListItem`, `Avatar`, `Badge`, `EmptyState` | Une carte = un sujet ; statut avec mot ; état vide = raison et première action. |
| Retour | `Message` | Ton succès, attente, erreur ou info ; dire ce qui s'est passé et quoi faire. |
| Navigation | `TopBar`, `BottomNav`, `Steps`, `Tabs`, `Pagination`, `Breadcrumbs` | Libellés explicites, état actif programmatique, navigation cohérente clavier. |
| Superposition | `Sheet`, `Modal`, `ConfirmDialog` | Résumé avant action sensible ; fermeture clavier ; confirmation clairement nommée. |
| Structure | `Divider`, `AccordionItem`, `Icon` | Séparateur non porteur d'information ; contenu repliable clavier ; icône de la bibliothèque. |

### Actions

- `primaire` déclenche l'action principale ; éviter deux actions primaires côte à côte.
- `secondaire` propose l'action de soutien. `discret` est réservé à une action réellement secondaire. `danger` exprime une action destructive avec un libellé qui nomme sa conséquence.
- Désactivé : expliquer pourquoi l'action est indisponible à proximité. Ne jamais retirer le focus sans raison.
- Chargement : empêcher la double soumission, remplacer l'icône par un indicateur et annoncer une phrase telle que « Paiement en cours… ».
- Succès : confirmer l'action en toutes lettres et proposer l'étape suivante lorsque nécessaire.

### Formulaires

- Chaque contrôle a un libellé visible. Le placeholder est un exemple, pas le libellé.
- Associer aide, erreur ou statut à l'entrée. Mettre à jour `aria-invalid` lorsqu'une erreur est présente.
- Montrer une seule aide de statut à la fois, dans l'ordre erreur, attente, succès, aide.
- Grouper les options liées avec `RadioGroup` et une légende. Pour une préférence activable, utiliser `Switch` ; pour un choix à confirmer, utiliser une case à cocher.
- Ne pas effacer une saisie après une erreur réseau. Conserver la valeur et expliquer comment réessayer.
- Montants : `formatMontant()` affiche `60 000 F`, sans décimales. Documents officiels et reçus : unité `FCFA`.
- Téléphone sénégalais : 9 chiffres, commence par 7, format `77 123 45 67`.

### Listes, tableaux et filtres

- Une ligne expose un nom, un détail court et, si utile, le montant et le statut.
- Une ligne actionnable est un vrai bouton ou lien ; toute la ligne a une cible confortable et un focus visible.
- Une liste vide utilise `EmptyState`. Un chargement initial utilise `Skeleton`, un chargement déclenché par l'utilisateur utilise `Spinner` dans le contrôle.
- Éviter les colonnes nombreuses. Sur petit écran, transformer la donnée tabulaire en lignes de cartes.
- Recherche et pagination conservent leur valeur quand l'utilisateur change de page ou revient au résultat.

### Navigation et fenêtres

- `TopBar` est l'en-tête d'une vue secondaire et ne contient qu'une action auxiliaire au plus.
- `BottomNav` reste limitée à quatre destinations. L'icône et le mot restent visibles, l'actif est transmis via `aria-current`.
- `Steps` contient trois étapes au plus et affiche clairement l'étape courante.
- `Tabs` ne remplacent pas des liens de navigation entre pages indépendantes. Chaque panneau expose `role="tabpanel"`.
- `Sheet` sert au récapitulatif et son placement est géré par l'écran.
- `Modal` sert à une tâche brève qui garde le contexte. Utiliser `ConfirmDialog` pour une action irréversible ; un clic secondaire ferme la boîte.

## Interaction et accessibilité

- Contraste texte : 4,5:1 minimum ; texte courant privilégié à 7:1. Les ratios des rôles sont documentés dans les fiches tokens.
- Focus clavier : contour plein de 3 px en `focus`, décalage de 3 px. Sur primaire, utiliser `sur-primaire`.
- Survol : changement de ton discret. Appui : réduction visuelle brève. Le fonctionnement reste compréhensible sans survol ni animation.
- Respecter `prefers-reduced-motion`. Mouvement standard : 150 ms ; progression ou panneau : jusqu'à 300 ms.
- Nom accessible pour chaque bouton icon-only ; ordre du focus logique ; aucune information portée uniquement par couleur, forme ou position.
- Cibles interactives d'au moins 48 × 48 px et espacées de 12 px.
- Les messages dynamiques utilisent le rôle et le niveau d'annonce adaptés (`status` ou `alert`) sans déplacer le focus de force.
- Les composants doivent rester utilisables au clavier, avec zoom et largeur 360 px.

## Contenu et ton

- Vouvoiement, phrases courtes et mots courants. Pas de jargon bancaire ou technique dans l'interface.
- Bouton : verbe + objet (« Ajouter un bien », « Voir mon reçu »). Éviter « OK », « Valider » et « Soumettre ».
- Message : résultat puis prochaine action. Exemple : « Le paiement n'est pas passé. Votre argent n'a pas été retiré. Réessayez. »
- Pas d'emoji dans les interfaces. « FCFA » en toutes lettres sur reçus et documents officiels.
- Date courte (« 5 janv. », « hier »), heure (« 10 h 12 »), téléphone espacé.
- Les libellés métier sont traduits par le dictionnaire du module, en français et wolof. `shared/` ne contient pas de texte propre à un domaine.

## Page catalogue

`/design-system` affiche tous les composants, leurs variantes et des exemples interactifs. Avant de créer une variante, vérifier son rendu dans cette page. Toute nouvelle API partagée doit être ajoutée au catalogue et à cette spécification.

## Revue de cohérence avant intégration

- [ ] Couleurs prises dans les rôles du thème, aucune valeur visuelle locale.
- [ ] Espacements, rayons, hauteurs et ombres suivent les tableaux ci-dessus.
- [ ] Le bon composant partagé est utilisé ; pas de variante copiée dans le module.
- [ ] Libellé visible, contraste, focus clavier et état accessible sont présents.
- [ ] Le contenu reste lisible à 360 px, au zoom et sans animation.
- [ ] Les exemples utiles figurent dans `/design-system` et la documentation est mise à jour.
