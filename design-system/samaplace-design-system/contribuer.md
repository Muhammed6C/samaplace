# Contribuer : un seul système pour toute l'équipe

Le système reste cohérent parce que chaque valeur a une seule source et chaque changement suit le même chemin.

## Une seule source
- **Valeurs** (couleurs, textes, espacements, rayons, ombres) : `tokens.json`, rien d'autre. `samaplace.theme.css` et `sp_tokens.dart` en sont générés.
- **Apparence des composants** : les classes `sp-*` de `code/samaplace.css`. React et Blade les utilisent ; personne ne les recopie.
- **Comportement des composants** : `components/src/`. Une seule implémentation React ; Flutter suit les mêmes fiches.
- **Règles** : ce système (le guide et les fiches des composants).

## Changer une valeur
1. Modifiez le jeton dans ce système (page Couleurs, Typographie…) ou dans `tokens.json`.
2. Lancez `node code/build-tokens.mjs`.
3. Ouvrez une demande de fusion qui contient `tokens.json` **et** les deux fichiers générés.
4. Vérifiez le contraste de toute couleur de texte modifiée (4,5:1 minimum, 7:1 pour le texte courant).

## Ajouter un composant ou une variante
1. Vérifiez qu'aucun composant existant ne fait déjà l'affaire avec ses props.
2. Décrivez le besoin (écran, utilisateur, pourquoi) et faites valider par la personne responsable du design.
3. Ajoutez les classes dans `samaplace.css` (`@layer components`, préfixe `sp-`), le composant dans `components/src/`, son export dans `index.js`, sa fiche et son aperçu.

## Nommage
- Jetons et classes en français, en minuscules, avec des tirets : `color-succes-doux`, `sp-bouton-primaire`.
- Composants React en anglais (`Button`, `BalanceCard`) ; leurs props et valeurs en français (`variante="primaire"`, `statut="paye"`).

## Avant de fusionner : la liste
- Aucune valeur en dur (`#…`, `px` arbitraires, `bg-[…]`).
- Un seul bouton principal par écran ; chaque icône a son mot.
- Textes sans jargon, montants formatés avec `formatMontant()`.
- Zones de clic de 48 px minimum, focus visible au clavier.
- Testé sur un petit téléphone (360 px de large) et en plein soleil (luminosité au maximum).
