# SamaPlace — Phase 1 (Lot L1) Frontend Prototype

> Architecture d'équipe, conventions de contribution et guide du design system : [ARCHITECTURE.md](./ARCHITECTURE.md).

Les composants d'interface partagés sont importés depuis `@shared/design-system`. Les tokens, ressources de marque et fiches complètes des deux kits fournis se trouvent sous `design-system/`.

Architecture modulaire multi-tenant pour la gestion numérique des espaces marchands et le recouvrement des loyers au Sénégal.

## Principes directeurs
- **6 développeurs en parallèle** : un module par domaine sous `src/modules/`, zéro import direct inter-modules (passage par `src/core/contracts/`).
- **Route publique < 150 Ko** : point d'entrée isolé via `public-lite.html` -> `src/public-lite/`.
- **Prêt pour la migration Backend (Lot L2)** : architecture hexagonale (Ports dans `src/core/contracts/ports/`, adaptateurs locaux JSON/IndexedDB en L1).
- **Mode Test / Bac à sable explicite** : aucun flux financier réel, simulateur de webhooks agrégateur et profils réseau 3G/Offline.

## Répartition des dossiers
- `src/app/` : assemblage routes, providers, conteneur DI, shells applicatifs (Dev 1)
- `src/core/` : contrats, moteurs FCFA/idempotence/RBAC, persistance IndexedDB, audit, sandbox, i18n (Dev 1)
- `src/shared/` : primitives UI légères, bandeaux feedback, web worker photo, utilitaires (Dev 1)
- `src/modules/auth/` : connexion classique, OTP SMS simulé, support temporaire (Dev 1)
- `src/modules/saas-console/` : gestion tenants, licences, quotas, support (Dev 2)
- `src/modules/institution-setup/` : sites/zones/biens, import CSV/Excel, règles d'échéance (Dev 2)
- `src/modules/occupants-leases/` : occupants, baux, échéances, ajustements motivés, vue solde (Dev 3)
- `src/modules/payments-receipts/` & `src/public-lite/` : Mobile Money simulé, webhooks, reçus QR, route publique (Dev 4)
- `src/modules/field-agent/` : tournée priorisée, constats/promesses, paiement assisté, Outbox & conflits (Dev 5)
- `src/modules/arrears-incidents/` & `src/modules/analytics-reconciliation/` : impayés, signalements photo, rapprochement, KPI & Décideur (Dev 6)
