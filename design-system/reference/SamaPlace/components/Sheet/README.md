Feuille qui monte du bas (rayon 24 px) : le récapitulatif à vérifier avant de payer, puis le bouton qui paie.

## Ce que vous fournissez
| Prop | Rôle |
|---|---|
| `titre` | « Vérifiez avant de payer ». |
| `lignes` | `[{ libelle, valeur, total? }]` : la ligne `total` est en bleu roi. |
| `children` | Un `Message` facultatif, le `Button` qui paie, un `Button variante="discret"` pour modifier. |
| `className` | Placement : l'écran qui ouvre la feuille la fixe en bas (`fixed inset-x-0 bottom-0`) et assombrit le fond. |

## À faire / à éviter
- À faire : répéter le montant dans le bouton (« Payer 60 000 F »).
- À éviter : payer sans récapitulatif.
