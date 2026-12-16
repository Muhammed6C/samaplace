Saisie d'un montant en francs CFA : grand chiffre en 28 px, montants rapides et messages qui guident.

## Quand l'utiliser
Partout où l'utilisateur tape une somme : payer un loyer, fixer un loyer, saisir une taxe d'emplacement.

## Ce que vous fournissez
| Prop | Rôle |
|---|---|
| `attendu` | Montant attendu (le loyer). Active les messages : trop élevé, partiel, exact. |
| `rapides` | `[{ libelle, valeur }]` : puces qui remplissent le champ en un geste. |
| `valeur` + `onChange` | Mode contrôlé (`number` ou `null`). Sinon `valeurInitiale`. |
| `libelle` | Défaut : « Combien voulez-vous payer ? ». |

Les messages sont fixés par le système : ne les réécrivez pas écran par écran.

## React
```jsx
<AmountField attendu={60000} rapides={[{ libelle: 'Loyer complet', valeur: 60000 }]} onChange={setMontant} />
```

## À faire / à éviter
- À faire : proposer le loyer complet en puce : c'est le cas le plus fréquent.
- À éviter : des décimales, un séparateur « . » ou « , », un montant sans « F ».
