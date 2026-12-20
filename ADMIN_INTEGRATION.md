# Revue d’intégration du backoffice SamaPlace

Ce document décrit le backoffice SaaS du prototype L1. Les routes sont protégées dans `src/app/Router/AppRouter.tsx`; les adaptateurs locaux servent les pages tant que les services de production ne sont pas raccordés.

## Routes et permissions plateforme

Toutes les routes `/saas` exigent une session `SAMAPLACE_ADMIN` et le garde historique `tenant:manage`. Elles vérifient aussi une permission plateforme depuis les rôles actifs de l’opérateur.

| Route | Permission plateforme | Vue |
| --- | --- | --- |
| `/saas` | `dashboard:read` | Tableau de bord |
| `/saas/tenants` | `clients:read` | Liste et filtres clients |
| `/saas/tenants/:tenantId` | `clients:manage` | Fiche, suspension, réactivation, changement d’offre |
| `/saas/plans` | `subscriptions:manage` | Catalogue et période d’essai |
| `/saas/promotions` | `promotions:manage` | Promotions, codes et aperçu de remise |
| `/saas/payments` | `payments:read` | Transactions de démonstration |
| `/saas/settings/payments` | `payments:manage` | Moyens activés, frais et délai de grâce |
| `/saas/accounts` | `accounts:manage` | Comptes opérateurs et statut |
| `/saas/roles` | `roles:manage` | Rôles et affectations |
| `/saas/permissions` | `roles:read` | Référentiel des permissions |
| `/saas/settings` | `settings:manage` | Paramètres de plateforme |
| `/saas/settings/trial` | `settings:manage` | Politique d’essai |
| `/saas/audit-logs` | `audit:read` | Journal filtrable en lecture seule |

Le rôle protégé `role_system_admin` est créé à l’initialisation des contrôles d’accès et reçoit toutes les permissions déclarées dans `src/core/domain-engines/platform-rbac/index.ts`. Les commandes sensibles vérifient également leur permission dans l’adaptateur. Les règles bloquent la désactivation de son propre compte et la suppression du dernier accès d’administration.

## Ports et adaptateurs

Les contrats sont définis dans `src/core/contracts/ports/index.ts` : `PlatformPromotionAdminPort`, `PlatformPaymentAdminPort`, `PlatformAccountAdminPort`, `PlatformAccessControlPort`, `PlatformSettingsPort` et `PlatformAuditPort`.

Les implémentations locales vivent dans `src/modules/saas-console/infrastructure/` et sont exposées par `application/useSaasTenants.ts`. Elles doivent être remplacées par des adaptateurs HTTP quand les API de plateforme seront disponibles.

## Stockage du prototype

- IndexedDB (`SamaPlaceL1DB`) contient les promotions et codes (schéma v5), comptes opérateurs (v6), rôles (v7) et journaux append-only partagés.
- Les préférences de paiement et paramètres plateforme non secrets sont conservés dans `localStorage`, propres au navigateur.
- Le tableau de bord conserve ses agrégats mensuels simulés. La liste de paiements est générée à partir des clients de démonstration ; elle ne décrit aucun encaissement réel.
- Les compteurs d’utilisation des promotions sont consultables et leurs plafonds validés. Aucun tunnel d’abonnement réel ne consomme encore ces codes.
- La période d’essai existante reste enregistrée dans IndexedDB avec le catalogue de plans.

## Sécurité et audit

Les résumés d’audit plateforme masquent les propriétés dont le nom indique un secret, mot de passe, jeton, OTP ou numéro de compte/carte. Aucun champ de secret d’intégration n’est proposé dans le prototype. Le stockage des clés d’intégration et l’exécution des paiements relèvent d’un backend sécurisé.

Les événements de connexion administrateur, changements de compte, de rôle, de plan, de promotion et de paramètres sont écrits via le journal append-only. Les événements ne peuvent pas être modifiés depuis le backoffice.

## Raccordement aux services

Avant le passage en production, les adaptateurs locaux devront être remplacés, les rôles et comptes devront être chargés depuis une source serveur faisant autorité, et toutes les commandes devront être autorisées côté serveur. Les paiements, remboursements, notifications et calculs d’usage de code promotionnel ne sont pas des opérations réelles dans ce prototype.
