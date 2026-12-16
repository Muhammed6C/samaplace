Barre de progression de 10 px (0 à 1), toujours accompagnée d'une phrase qui dit où on en est.

## Ce que vous fournissez
| Prop | Rôle |
|---|---|
| `valeur` | De 0 à 1. |
| `libelle` | Lu par les lecteurs d'écran ; écrivez la même phrase à côté. |

Sur `color-primaire` (dans `BalanceCard`), la barre passe seule en menthe sur fond translucide.

```html
<div class="sp-progression" role="progressbar" aria-valuenow="75"><span style="width:75%"></span></div>
```
