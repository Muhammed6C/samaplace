Ligne de liste : qui, quoi, combien, et où en est le paiement ; `List` regroupe les lignes dans une carte.

## Ce que vous fournissez
| Prop | Rôle |
|---|---|
| `nom` | Personne : affiche l'`Avatar` et sert de titre. |
| `titre` | Titre si ce n'est pas une personne (un bien). |
| `sousTitre` | Bien et date (« Studio A2 · 3 déc. »). |
| `montant` | Nombre en F CFA, aligné à droite en chiffres tabulaires. |
| `statut` | Statut de `Badge`. |
| `debut` | Remplace l'avatar (une `Icon`). |
| `onClick` | Rend toute la ligne cliquable (48 px minimum). |

```jsx
<List titre="Derniers paiements">
  <ListItem nom="Moussa Diop" sousTitre="Studio A2 · 3 déc." montant={60000} statut="paye" />
</List>
```

## À faire / à éviter
- À faire : 5 lignes au plus sur l'accueil, puis « Voir tout ».
- À éviter : des colonnes de tableau sur mobile.
