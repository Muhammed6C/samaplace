# Composants React

Les 17 composants vivent dans `components/src/` (React 18 ou plus, JSX automatique, aucune dépendance en plus de React). Ils n'utilisent que les classes `sp-*` de `samaplace.css` : importez la feuille une fois, puis les composants.

## Installer
1. Copiez `components/src/` dans le projet, par exemple sous `src/samaplace/`.
2. Importez la feuille Tailwind (`samaplace.css`) dans votre point d'entrée CSS : Tailwind v4 détecte seul les classes utilisées dans les composants.
3. Importez les composants depuis l'index :
```jsx
import { Button, AmountField, PhoneField, BalanceCard, BottomNav, Sheet, formatMontant } from './samaplace';
```

## La liste
| Groupe | Composants |
|---|---|
| Actions | `Button` |
| Saisie | `Field` (+ `FieldHelp`), `AmountField`, `PhoneField` |
| Affichage | `Card`, `BalanceCard`, `ProgressBar`, `Badge`, `Message`, `Avatar`, `List` + `ListItem`, `EmptyState` |
| Navigation | `TopBar`, `BottomNav`, `Steps`, `Sheet` |
| Fondations | `Icon`, `formatMontant`, `formatNombre`, `formatTelephone`, `initiales` |

Chaque composant a sa fiche (quand l'utiliser, ce que vous fournissez, à faire / à éviter) et un aperçu vivant dans ce système. Les types sont dans `components/index.d.ts`.

## Un écran type : payer son loyer
```jsx
<>
  <TopBar titre="Payer mon loyer" onRetour={retour} />
  <main className="grid gap-6 p-4 pb-nav">
    <Steps etapes={['Montant', 'Moyen de paiement', 'Vérifier et payer']} courante={0} />
    <AmountField attendu={60000} rapides={[{ libelle: 'Loyer complet', valeur: 60000 }]} onChange={setMontant} />
    <Button icone="payer" disabled={!montant} onClick={suivant}>Continuer</Button>
  </main>
</>
```

## Règles
- Ne recréez pas un composant qui existe : étendez-le par ses props, ou proposez un changement (voir Contribuer).
- Les textes viennent de l'écran qui utilise le composant, mais les messages de validation des champs montant et téléphone sont fixés par le système.
- Formatez toujours un montant avec `formatMontant()` et un numéro avec `formatTelephone()`.
