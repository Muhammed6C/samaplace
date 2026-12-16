Champ de saisie de 64 px avec libellé toujours visible et un message qui dit quoi faire.

## Quand l'utiliser
Pour tout texte libre : nom, numéro de bien, date. Pour un montant, prenez `AmountField` ; pour un numéro mobile, `PhoneField`.

## Ce que vous fournissez
| Prop | Rôle |
|---|---|
| `libelle` | Question simple au-dessus du champ (« Nom du locataire »). Jamais un placeholder seul. |
| `aide` | Exemple ou précision sous le champ. |
| `erreur` · `attente` · `succes` | Un seul à la fois : il remplace l'aide, colore le contour et l'icône. |
| `prefixe` · `suffixe` | Élément avant le texte, unité après (« F »). |
| `...` | Toutes les props d'un `<input>` (`value`, `onChange`, `inputMode`…). |

`FieldHelp` (exporté) affiche le même message sous un champ que vous construisez vous-même.

## React
```jsx
<Field libelle="Date d'entrée" value={date} onChange={(e) => setDate(e.target.value)}
  erreur={dateInvalide && "Cette date n'existe pas. Vérifiez le jour."} />
```

## HTML (Blade)
```html
<div class="sp-champ-bloc">
  <label class="sp-libelle" for="nom">Nom du locataire</label>
  <div class="sp-champ"><input id="nom" aria-describedby="nom-aide"></div>
  <p class="sp-aide" id="nom-aide">Tel qu'il est écrit sur le contrat.</p>
</div>
```

## À faire / à éviter
- À faire : une erreur dit ce qui ne va pas et comment corriger, avec un exemple.
- À éviter : « Champ invalide », « Erreur de format », les messages en rouge sans icône.
