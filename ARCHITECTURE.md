# Base commune SamaPlace

Ce document fixe le point de départ de l'équipe. Les spécifications graphiques des archives ont été intégrées sous `design-system/`; l'implémentation React consommée par l'application est sous `src/shared/design-system/`.

La spécification visuelle et les règles d'usage complètes sont dans [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md). Toute nouvelle interface suit cette référence et le catalogue `/design-system`.

## Sources de référence

- `design-system/samaplace-design-system/tokens.json` est la source des valeurs visuelles.
- `design-system/samaplace-design-system/code/samaplace.theme.css` est généré depuis les tokens. Le thème est importé par `src/app/index.css` via `samaplace.css`.
- `design-system/samaplace-design-system/components/` contient les fiches et implémentations d'origine du kit.
- `design-system/reference/SamaPlace/` contient la charte, les fiches détaillées, les aperçus et les ressources du premier ZIP.
- `src/shared/design-system/` expose les composants React du produit. Importer depuis `@shared/design-system`.

Ne modifiez pas le CSS généré à la main. Modifiez `tokens.json`, puis régénérez les fichiers avec `node design-system/samaplace-design-system/code/build-tokens.mjs`. Les utilitaires Tailwind natifs restent actifs pendant la migration des écrans existants ; tout nouvel écran doit employer les tokens SamaPlace et la bibliothèque partagée.

## Architecture applicative

```text
src/
  app/                 Assemblage : routes, providers, shell, injection de dépendances
  core/                Contrats partagés, domaine transversal, persistance et sécurité
  shared/              Design system, feedback et utilitaires sans règle métier
  modules/<domaine>/   Domaine isolé : ui, application, domain, infrastructure, i18n
  public-lite/         Parcours public à chargement léger, isolé de l'application privée
```

Les modules ne s'importent pas directement entre eux. Un échange inter-module passe par un contrat publié sous `src/core/contracts/` et injecté par l'application. Les composants partagés ne connaissent ni les routes ni les modèles métier. Les adaptateurs d'infrastructure implémentent les ports du domaine.

## Découpage de travail pour six développeurs

1. **Socle et intégration** : `app/`, `core/`, `shared/`, conventions de branche et contrats transversaux.
2. **Console et configuration** : `saas-console/`, `institution-setup/`.
3. **Occupants et baux** : `occupants-leases/`.
4. **Paiements et reçus** : `payments-receipts/` et `public-lite/`.
5. **Opérations terrain** : `field-agent/`.
6. **Suivi et pilotage** : `arrears-incidents/`, `analytics-reconciliation/`.

Le propriétaire d'un module garde ses règles métier et son adaptateur. Les changements de contrat et du design system sont relus par l'intégrateur avant d'être consommés par plusieurs domaines. Les interfaces entre lots se définissent via les ports/types avant le développement parallèle.

## Conventions d'équipe

- Un module suit les mêmes couches : `domain/` pur, `application/` pour les cas d'usage, `infrastructure/` pour les adaptateurs, `ui/` pour React, `i18n/` pour les textes, `manifest.ts` pour sa déclaration.
- Les montants utilisent les types et fonctions de `src/core/domain-engines/fcfa-money/`; ne pas réimplémenter leur formatage dans un module.
- Les composants partagés et les couleurs viennent de `@shared/design-system` et des tokens. Pas de palette concurrente dans les écrans.
- Les textes utilisateurs restent courts, en français et wolof via les dictionnaires du module. Aucun texte métier ne vit dans `shared/`.
- Toute donnée tenant est filtrée par le tenant guard. Les opérations sensibles restent auditées et idempotentes.
- La route publique garde son entrée `public-lite.html` séparée afin de préserver son budget de chargement.

## Design system React

```tsx
import { Button, Card, Field, Message, formatMontant } from '@shared/design-system';

<Card>
  <Field libelle="Nom du bien" autoComplete="organization" />
  <Message ton="info">Les informations sont enregistrées dans votre espace.</Message>
  <Button variante="primaire">Ajouter un bien</Button>
</Card>

formatMontant(60000); // « 60 000 F »
```

Les composants partagés couvrent les actions, champs texte/date/fichier, sélections, interrupteurs, recherche, cartes et listes, badges et messages, chargement, squelettes, onglets, pagination, fil d'Ariane, parcours guidé, navigation basse, accordéon, feuilles et dialogues. La liste et les règles complètes sont dans [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) ; les props sont typées et le catalogue `/design-system` présente chaque famille.

### Règles d'interface

- Un bouton primaire par écran, libellé avec un verbe et un objet. Taille tactile minimale : 48 px, bouton principal : 56 px.
- Libellés de champs visibles, erreurs associées au champ, focus clavier visible et état transmis avec une icône et un texte.
- Une seule famille typographique, Plus Jakarta Sans. Le texte courant mobile ne descend pas sous 16 px.
- Les couleurs de texte utilisent les tokens de rôle pour conserver le contraste. La couleur seule ne porte jamais un statut.
- Pas de mode sombre tant qu'il n'a pas été conçu dans les tokens.

## Flux de contribution

1. Confirmer le domaine propriétaire et les contrats nécessaires avant de modifier un module.
2. Faire évoluer un composant existant avant d'en créer un doublon.
3. Pour un changement visuel, modifier les tokens ou les classes `sp-*` du kit, puis mettre à jour les sources générées et l'usage React.
4. Décrire dans la demande de fusion le contrat affecté, les écrans consommateurs et la vérification faite.

Commandes disponibles : `npm run typecheck`, `npm run lint`, `npm run build`.
