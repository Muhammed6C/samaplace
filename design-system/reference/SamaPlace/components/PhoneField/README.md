Choix de l'opérateur (Wave, Orange Money, Mixx by Yas) et numéro mobile sénégalais à 9 chiffres, formaté en direct.

## Quand l'utiliser
Juste avant de payer, à l'étape « Moyen de paiement ».

## Ce que vous fournissez
| Prop | Rôle |
|---|---|
| `operateurs` | Liste affichée en puces. Défaut : Wave, Orange Money, Mixx by Yas. |
| `operateur` + `onOperateurChange` | Mode contrôlé de l'opérateur. |
| `valeur` + `onChange` | Les 9 chiffres, sans espaces. |
| `aide` | Défaut : « Les frais de l'opérateur s'affichent avant de valider. » |

Le champ vérifie seul : 9 chiffres, commence par 7.

## React
```jsx
<PhoneField operateur={op} onOperateurChange={setOp} valeur={tel} onChange={setTel} />
```

## À faire / à éviter
- À faire : préremplir avec le dernier numéro utilisé.
- À éviter : afficher les logos des opérateurs : leurs noms en texte suffisent et restent lisibles.
