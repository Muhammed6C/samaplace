Carte de solde bleu roi : le montant en 40 px d'abord, un bouton œil pour le cacher, une phrase et une action.

## Quand l'utiliser
En haut de l'accueil, une seule fois : loyers reçus du mois (propriétaire), loyer à payer (locataire), recettes du marché (gestionnaire).

## Ce que vous fournissez
| Prop | Rôle |
|---|---|
| `libelle` | Ce que représente le chiffre, en mots (« Loyers reçus en décembre »). |
| `montant` | Nombre en F CFA. |
| `progression` | 0 à 1 (facultatif) : barre menthe. |
| `detail` | La phrase qui explique la barre (« 3 loyers reçus sur 4 »). |
| `action` | Un `Button variante="secondaire"`. |
| `masquable` | Défaut `true` : bouton œil. |

## React
```jsx
<BalanceCard libelle="Loyers reçus en décembre" montant={450000} progression={0.75}
  detail="3 loyers reçus sur 4" action={<Button variante="secondaire">Voir le détail</Button>} />
```

## À faire / à éviter
- À faire : c'est la seule grande surface sombre de l'écran.
- À éviter : deux cartes de solde sur un écran, un montant avec décimales.
