Icône bicolore SamaPlace (grille 24 px, trait 2 px arrondi, forme pleine décalée en menthe, ciel ou corail), toujours accompagnée d'un mot.

## Ce que vous fournissez
| Prop | Rôle |
|---|---|
| `nom` | Une des icônes : accueil, biens, locataires, payer, encaisser, recu, rappel, signaler, marche, historique, securite, aide, oeil, oeil-ferme, coche, croix, info, retour, plus. |
| `libelle` | Seulement si l'icône est seule (bouton œil, retour) : elle devient lisible par les lecteurs d'écran. |
| `className` | Taille (`size-6`) ; la couleur du trait suit `color` (`text-primaire`). |

La forme pleine garde son sens : menthe = positif (payer, reçu, sécurisé), ciel = information, corail = problème (signaler). Les mêmes icônes existent en SVG dans le groupe d'images Icones.

## À faire / à éviter
- À éviter : une icône venue d'une autre bibliothèque ; ajoutez-la à `icones.js` dans ce style.
