Carte blanche (rayon 20 px, ombre douce `shadow-carte`) posée sur le fond `color-fond` : un seul sujet par carte.

## Ce que vous fournissez
| Prop | Rôle |
|---|---|
| `children` | Le contenu : un titre `text-titre-3`, une ligne `text-aide`, une action compacte. |
| `as` | Balise rendue (`div`, `section`, `article`, `li`). |
| `className` | Mise en page interne (`grid gap-3`). |

## React / HTML
```jsx
<Card className="grid gap-3"><h3 className="text-titre-3">Studio A2</h3>…</Card>
```
```html
<div class="sp-carte grid gap-3">…</div>
```

## À faire / à éviter
- À faire : 16 à 24 px d'écart entre deux cartes (`gap-4`, `gap-6`).
- À éviter : une carte dans une carte, une bordure colorée sur un côté.
