Badge d'état d'un paiement : couleur, icône et mot ensemble, jamais la couleur seule.

## Ce que vous fournissez
| Prop | Valeurs |
|---|---|
| `statut` | `paye` (menthe) · `attente` (ambre) · `retard` (corail) · `nouveau` (ciel) |
| `children` | Remplace le mot par défaut si besoin (« Payé le 3 »). |

```jsx
<Badge statut="retard" />
```
```html
<span class="sp-badge sp-badge-paye">…icône…Payé</span>
```

## À faire / à éviter
- À éviter : un badge sans mot, ou un 5e statut inventé : proposez-le d'abord dans le système.
