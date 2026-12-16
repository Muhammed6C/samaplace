# Flutter

L'application mobile utilise les mêmes valeurs que le web, générées depuis `tokens.json`.

## Installer
1. Copiez `code/flutter/sp_tokens.dart` (généré) et `code/flutter/sp_theme.dart` dans `lib/theme/`.
2. Copiez les 5 fichiers TTF de `code/flutter/fonts/` dans `assets/fonts/` (Flutter ne lit pas le woff2 du web) et déclarez-les dans `pubspec.yaml` :
```yaml
flutter:
  fonts:
    - family: PlusJakartaSans
      fonts:
        - asset: assets/fonts/PlusJakartaSans-400.ttf
          weight: 400
        - asset: assets/fonts/PlusJakartaSans-500.ttf
          weight: 500
        - asset: assets/fonts/PlusJakartaSans-600.ttf
          weight: 600
        - asset: assets/fonts/PlusJakartaSans-700.ttf
          weight: 700
        - asset: assets/fonts/PlusJakartaSans-800.ttf
          weight: 800
```
3. Appliquez le thème : `MaterialApp(theme: spTheme, …)`. Il règle les boutons (`FilledButton` = principal, `OutlinedButton` = secondaire, `TextButton` = discret), les champs, les cartes, la barre du bas, l'en-tête, la feuille du bas, les puces et la barre de progression.

## Correspondances
| Web (Tailwind) | Flutter |
|---|---|
| `bg-primaire` | `SpCouleurs.primaire` |
| `text-montant` | `SpTextes.montant` |
| `h-bouton` (56 px) | `SpEspaces.bouton` |
| `p-4` (16 px) | `SpEspaces.e4` |
| `rounded-carte` | `BorderRadius.circular(SpRayons.carte)` |
| `shadow-carte` | `SpOmbres.carte` |
| `Button variante="primaire"` | `FilledButton` |
| `Button variante="secondaire"` | `OutlinedButton` |
| `Button variante="discret"` | `TextButton` |
| `BottomNav` | `NavigationBar` (4 destinations) |
| `Sheet` | `showModalBottomSheet` |

## Règles
- N'écrivez jamais `Color(0xFF…)` dans un écran : passez par `SpCouleurs`.
- `sp_tokens.dart` est généré : changez `tokens.json` puis lancez `node code/build-tokens.mjs`.
- Les règles de contenu, de tailles tactiles et d'icônes de ce système valent aussi pour l'application ; les icônes SVG du groupe Icones s'affichent avec le paquet `flutter_svg`.
