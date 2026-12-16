Message de retour : un titre qui dit ce qui s'est passé, un texte qui dit quoi faire.

## Ce que vous fournissez
| Prop | Valeurs / rôle |
|---|---|
| `ton` | `succes` · `attente` · `erreur` · `info` |
| `titre` | Une phrase courte et calme (« Votre loyer est payé. »). |
| `children` | La suite : quoi faire, ou ce qui va se passer. |

Une erreur est annoncée aux lecteurs d'écran (`role="alert"`), les autres poliment (`role="status"`).

```jsx
<Message ton="erreur" titre="Le paiement n'est pas passé.">Votre argent n'a pas été retiré. Réessayez.</Message>
```

## À faire / à éviter
- À faire : rassurer sur l'argent d'abord (« Votre argent n'a pas été retiré »).
- À éviter : « Erreur 402 », « Échec de la transaction », un ton qui accuse.
