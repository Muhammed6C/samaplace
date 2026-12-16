Parcours guidé en 3 étapes au plus, avec « Étape X sur 3 » écrit en toutes lettres et une barre de progression.

## Ce que vous fournissez
| Prop | Rôle |
|---|---|
| `etapes` | Libellés courts (« Montant », « Moyen de paiement », « Vérifier et payer »). |
| `courante` | Index de l'étape affichée. |
| `onChange` | Facultatif : rend les étapes déjà faites cliquables pour revenir. |

Le parcours de paiement suit toujours : Montant → Moyen de paiement → Vérifier et payer (avec `Sheet`).

## À faire / à éviter
- À éviter : plus de 3 étapes ; une étape sans bouton « Continuer » en bas.
