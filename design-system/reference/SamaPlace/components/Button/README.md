Bouton d'action de 56 px avec un verbe simple (« Payer mon loyer ») ; un seul bouton `primaire` par écran.

## Quand l'utiliser
- `primaire` : l'action principale de l'écran, en bas, à portée du pouce.
- `secondaire` : une action utile mais pas obligatoire (« Voir mon reçu »).
- `danger` : annuler ou supprimer, jamais en premier.
- `discret` : « Plus tard », « Modifier » : un lien souligné de 48 px de haut.
- `taille="compact"` (48 px, largeur auto) : dans une carte ou une ligne, jamais pour payer.

## Ce que vous fournissez
| Prop | Valeurs | Rôle |
|---|---|---|
| `children` | texte | Verbe + objet : « Payer mon loyer », « Ajouter un bien ». |
| `variante` | `primaire` · `secondaire` · `danger` · `discret` | Défaut `primaire`. |
| `taille` | `normal` · `compact` | Défaut `normal` (56 px, pleine largeur). |
| `icone` | un nom d'`Icon` | Icône à gauche du texte. |
| `chargement` | booléen | Roue + `texteChargement` ; les clics sont ignorés. |
| `reussi` | booléen | Fond `color-succes` et coche : la réussite se voit sur le bouton. |
| `disabled` | booléen | Le texte doit dire pourquoi (« Payer (montant manquant) »). |

## React
```jsx
<Button icone="payer" chargement={envoi} texteChargement="Paiement en cours…" onClick={payer}>Payer mon loyer</Button>
<Button variante="discret">Plus tard</Button>
```

## HTML (Blade)
```html
<button class="sp-bouton sp-bouton-primaire">Payer mon loyer</button>
<button class="sp-bouton sp-bouton-secondaire sp-bouton-compact">Voir le détail</button>
```

## À faire / à éviter
- À faire : écrire l'action, pas l'objet (« Payer 60 000 F », pas « Paiement »).
- À éviter : deux boutons `primaire` côte à côte ; « OK », « Valider », « Soumettre ».
