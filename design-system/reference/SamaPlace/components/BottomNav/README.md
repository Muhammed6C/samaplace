Barre de navigation basse de 72 px : 4 entrées au plus, icône et mot toujours visibles.

## Ce que vous fournissez
| Prop | Rôle |
|---|---|
| `items` | `[{ id, libelle, icone, href? }]`, 4 au plus (les suivants sont ignorés). |
| `actif` | `id` de l'écran courant : pastille `color-accent-doux` et texte `color-primaire`. |
| `onChange` | Appelé avec l'`id` choisi. |

Les 4 entrées de l'application : Accueil, Mes biens (ou Mon loyer pour un locataire), Paiements, Aide. Réservez `pb-nav` en bas de page.

## À faire / à éviter
- À éviter : un menu caché « ☰ », des icônes sans mot, une 5e entrée.
