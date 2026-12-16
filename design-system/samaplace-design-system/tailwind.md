# Tailwind CSS v4

SamaPlace utilise Tailwind CSS v4, configuré **en CSS** (directive `@theme`) : il n'y a pas de `tailwind.config.js`. Le thème retire la palette, les tailles de texte, les rayons et les ombres par défaut de Tailwind : seules les valeurs SamaPlace existent, donc un écran ne peut pas sortir de la charte par accident.

## Installer dans un projet
1. Installez Tailwind v4 : `npm install tailwindcss @tailwindcss/vite` (Vite + React) ou `npm install tailwindcss @tailwindcss/cli` (Laravel sans Vite).
2. Copiez dans le projet le dossier `code/` (`samaplace.css`, `samaplace.theme.css`, `build-tokens.mjs`), `tokens.json` à côté de `code/`, et le dossier `fonts/` au même niveau que `code/` (les `@font-face` pointent vers `../fonts/`).
3. Importez **un seul fichier** dans votre feuille principale :
```css
@import "./samaplace/code/samaplace.css";
```
4. Vite : ajoutez le plugin `tailwindcss()` de `@tailwindcss/vite` dans `vite.config.js`. Laravel : le même plugin dans le `vite.config.js` du projet, et `@vite('resources/css/app.css')` dans la vue.

## Les utilitaires disponibles
| Famille | Exemples | Jetons |
|---|---|---|
| Couleurs de rôle | `bg-fond` `bg-carte` `text-encre` `text-encre-douce` `bg-primaire` `text-sur-primaire` `text-lien` `bg-succes` `bg-alerte-doux` `text-alerte` `border-bordure-champ` | `color-*` de rôle |
| Échelles | `bg-roi-50` … `bg-roi-900`, `ciel-*`, `menthe-*`, `glace-*`, `ardoise-*`, `corail-*`, `ambre-*` | réservées aux composants |
| Texte | `text-montant` `text-titre-1` `text-titre-2` `text-titre-3` `text-corps` `text-corps-fort` `text-aide` `text-mention` `text-bouton` `text-bouton-compact` `text-onglet` | taille, interligne et graisse en une classe |
| Espacements | `p-4` (16 px), `gap-6` (24 px)… et `h-bouton` `h-bouton-compact` `size-cible` `min-h-champ` `h-entete` `h-nav` `pb-nav` | base 4 px |
| Rayons | `rounded-champ` `rounded-bouton` `rounded-carte` `rounded-feuille` `rounded-t-feuille` `rounded-pastille` `rounded-petit` | |
| Ombres | `shadow-carte` `shadow-flottant` `shadow-feuille` | |
| Police | `font-sans` (Plus Jakarta Sans), `font-mono` (code) | |

## Les classes de composants `sp-*`
`samaplace.css` définit, dans `@layer components`, les classes de tous les composants : `sp-bouton`, `sp-bouton-primaire`, `sp-champ`, `sp-aide-erreur`, `sp-badge-paye`, `sp-message-succes`, `sp-solde`, `sp-nav`, `sp-feuille`, etc. Les composants React n'utilisent que ces classes. Dans une vue Blade, écrivez les mêmes classes : le rendu est identique, sans React.

```html
<button class="sp-bouton sp-bouton-primaire">Payer mon loyer</button>
<span class="sp-badge sp-badge-attente">En attente</span>
```

## Règles
- **Pas de valeur arbitraire** : ni `bg-[#0b3d91]`, ni `p-[13px]`, ni `text-[15px]`. Une valeur manque ? Elle s'ajoute dans `tokens.json` (voir Contribuer).
- **Pas de couleur d'échelle dans un écran** : `bg-primaire`, pas `bg-roi-600`. Les échelles servent aux composants.
- **Pas de `style=""`** sauf une largeur calculée (barre de progression).
- Mise en page avec les utilitaires (`grid`, `flex`, `gap-*`, `md:grid-cols-2`) ; apparence avec les classes `sp-*` ou les composants React.
- Les points de rupture sont ceux de Tailwind (`sm` 640 px, `md` 768 px, `lg` 1024 px) : on dessine d'abord pour le téléphone.

## Régénérer le thème
`samaplace.theme.css` est généré : ne le modifiez pas. Après un changement de `tokens.json` :
```bash
node code/build-tokens.mjs
```
Le script réécrit `samaplace.theme.css` (Tailwind) et `flutter/sp_tokens.dart` (Flutter) à partir des mêmes valeurs.
