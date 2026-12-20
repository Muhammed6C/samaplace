# SamaPlace — Parcours utilisateur

**Gestion des locaux, des occupations, des paiements et des signalements**

| Rubrique | Valeur |
| --- | --- |
| Version | 0.2 — acteurs et parcours harmonisés |
| Date | 17 décembre 2026 |
| Document associé | [SamaPlace_User_Stories.md](./SamaPlace_User_Stories.md) |

## 1. Objectif du document

Ce document décrit l'expérience des personnes qui utilisent SamaPlace, dans l'ordre où elles rencontrent les principales fonctions : ouverture d'un espace, configuration des locaux, arrivée d'un Occupant, paiement, relance, signalement et suivi comptable.

Il complète les user stories : les identifiants `US-XXX-NN` renvoient à [SamaPlace_User_Stories.md](./SamaPlace_User_Stories.md). Les deux documents reposent sur les mêmes quatre acteurs, sans rôle utilisateur supplémentaire.

## 2. Acteurs de référence

| Acteur | Ce qu'il fait dans les parcours |
| --- | --- |
| **Administrateur SaaS** | Crée et administre les espaces clients ; demande une autorisation avant toute intervention dans un espace. |
| **Propriétaire d'espace** | Possède ou gère des locaux à louer, qu'il s'agisse d'une institution, d'une agence ou d'un propriétaire ; configure les locaux et suit les occupations et signalements. |
| **Occupant** | Loue ou occupe un local ; consulte son solde, paie, reçoit des notifications et signale les problèmes. |
| **Comptable** | Suit les recettes, les impayés et les rapprochements ; examine les écarts et documente les corrections autorisées. |

Les services de paiement et de SMS interviennent comme intégrations externes. Ils ne créent pas de parcours utilisateur et ne remplacent aucun des quatre acteurs.

## 3. Principes d'expérience

1. **Un état toujours compréhensible** : paiement, échéance et signalement affichent un statut explicite.
2. **Aucune surprise financière** : montant dû, frais éventuels et total sont affichés avant validation.
3. **Une preuve retrouvable** : tout paiement confirmé donne lieu à un reçu disponible dans l'espace de l'Occupant.
4. **Pas de paiement répété par incertitude** : après une coupure, SamaPlace recherche l'état réel avant de proposer un nouvel essai.
5. **Un suivi accessible** : les parcours essentiels fonctionnent sur mobile et les étapes importantes sont également notifiées par SMS.
6. **Des actions traçables** : changement de tarif, correction financière, accès sensible et évolution d'un signalement sont historisés.
7. **Des rôles cohérents** : le Propriétaire d'espace gère les locaux ; le Comptable suit les finances ; l'Occupant consulte ses propres informations ; l'Administrateur SaaS administre la plateforme.

## 4. Carte générale

```mermaid
flowchart LR
    A[Administrateur SaaS ouvre un espace] --> B[Propriétaire d'espace configure locaux et règles]
    B --> C[Propriétaire d'espace enregistre une occupation]
    C --> D[Occupant consulte son échéance]
    D --> E[Occupant paie et reçoit un reçu]
    D --> F[Relance en cas de retard]
    E --> G[Comptable rapproche les transactions]
    F --> G
    C --> H[Occupant envoie un signalement]
    H --> I[Propriétaire d'espace suit son traitement]
    G --> J[Propriétaire d'espace consulte le bilan]
    I --> J
```

| ID | Parcours | Acteurs principaux | Stories |
| --- | --- | --- | --- |
| P01 | Créer et sécuriser un espace client | Administrateur SaaS, Propriétaire d'espace | ADM-01 à 04, AUT-01 à 04 |
| P02 | Configurer les locaux et les règles financières | Propriétaire d'espace | PAR-01 à 06 |
| P03 | Enregistrer une occupation et accueillir l'Occupant | Propriétaire d'espace, Occupant | OCC-01 à 03, OCC-05, ECH-01 |
| P04 | Payer depuis son téléphone et obtenir un reçu | Occupant | ECH-02, PAY-01 à 04, PAY-07, REC-02 |
| P05 | Payer depuis un lien SMS | Occupant | PAY-05, PAY-03, PAY-07 |
| P06 | Résoudre un paiement en attente ou échoué | Occupant, Comptable | PAY-03, PAY-04, PAY-06, PAY-08, SIG-05 |
| P07 | Suivre une échéance impayée | Occupant, Propriétaire d'espace, Comptable | REC-01, IMP-01 à 03, ECH-03 |
| P08 | Signaler et suivre un problème | Occupant, Propriétaire d'espace | SIG-01 à 04, REC-03 |
| P09 | Vérifier un paiement absent et le rapprocher | Occupant, Comptable, Propriétaire d'espace | SIG-05, PAY-08, PAY-09, PAY-07 |
| P10 | Clôturer la période comptable et consulter le bilan | Comptable, Propriétaire d'espace | TDB-01 à 04, PAY-08, IMP-01 |
| P11 | Terminer ou transférer une occupation | Propriétaire d'espace, Occupant, Comptable | OCC-04, OCC-05, ECH-04 |
| P12 | Demander une assistance ou exercer ses droits | Propriétaire d'espace, Administrateur SaaS, Occupant | ADM-04, CON-01, CON-03, CON-04 |

## 5. Parcours détaillés

### P01 — Créer et sécuriser un espace client

| Élément | Description |
| --- | --- |
| **Acteurs** | Administrateur SaaS, Propriétaire d'espace |
| **Déclencheur** | Un propriétaire de locaux souhaite utiliser SamaPlace. |
| **Objectif** | Créer un espace isolé et permettre au Propriétaire d'espace d'y accéder. |
| **Résultat attendu** | L'espace existe, son accès est sécurisé et les premières personnes autorisées peuvent se connecter. |
| **Stories** | US-ADM-01 à 04, US-AUT-01 à 04 |

#### Étapes

| # | Action | Réponse de SamaPlace | Point de vigilance |
| --- | --- | --- | --- |
| 1 | L'Administrateur SaaS saisit les informations du client et crée son espace. | Un espace doté d'un identifiant distinct est créé. | Éviter les doublons et empêcher l'accès croisé entre espaces. |
| 2 | Il définit l'abonnement et transmet une invitation au Propriétaire d'espace. | Le message explique l'origine de l'invitation et sa durée de validité. | Ne pas exposer de lien durable ou transmissible sans protection. |
| 3 | Le Propriétaire d'espace ouvre l'invitation et vérifie son numéro. | Le compte est activé avec une authentification adaptée. | Le message doit être identifiable et facile à comprendre. |
| 4 | Le Propriétaire d'espace configure l'authentification renforcée et vérifie les limites de son espace. | Les fonctions financières restent protégées par le second facteur requis. | La sécurité doit être expliquée plutôt que présentée comme une étape opaque. |
| 5 | Le Propriétaire d'espace invite un Comptable et attribue les autorisations appropriées. | Le Comptable accède uniquement aux fonctions et données financières autorisées. | Le Propriétaire d'espace conserve la maîtrise des droits. |
| 6 | L'Administrateur SaaS demande une intervention de support, si nécessaire. | Le Propriétaire d'espace approuve l'accès temporaire ; les consultations sont tracées. | Aucun accès silencieux ou permanent au contenu client. |

**Moment de confiance :** le Propriétaire d'espace comprend qui peut consulter ses données et comment révoquer un accès.

**Parcours dégradé :** si l'invitation expire ou arrive au mauvais numéro, le Propriétaire d'espace peut demander un nouvel envoi ; l'ancien lien est invalidé.

### P02 — Configurer les locaux et les règles financières

| Élément | Description |
| --- | --- |
| **Acteur principal** | Propriétaire d'espace |
| **Déclencheur** | Le premier accès à l'espace vient d'être activé. |
| **Objectif** | Enregistrer les sites, locaux, tarifs, échéances et compte de réception. |
| **Résultat attendu** | Les locaux et règles sont prêts pour enregistrer des occupations. |
| **Stories** | US-PAR-01 à 06 |

#### Étapes

| # | Action | Réponse de SamaPlace | Point de vigilance |
| --- | --- | --- | --- |
| 1 | Le Propriétaire d'espace crée les sites et les zones utiles. | La structure reste lisible et permet de filtrer les locaux. | Éviter une hiérarchie complexe qui complique la recherche. |
| 2 | Il enregistre les locaux un par un ou importe une liste. | Un aperçu signale les doublons et erreurs avant import. | Aucune donnée ne doit être importée sans validation. |
| 3 | Il précise le type, le statut, le tarif et les règles de chaque local. | Les échéances futures utilisent les règles et tarifs applicables. | Toute modification garde l'historique ; les changements financiers sont explicables. |
| 4 | Il définit les échéances, le délai de grâce, les rappels et les éventuels frais. | Un résumé affiche un exemple de montant et de date avant confirmation. | Aucun montant ou frais ne doit être déduit de manière implicite. |
| 5 | Il configure le bénéficiaire des paiements. | La configuration est vérifiée par le prestataire avant activation des paiements réels. | Les fonds sont dirigés vers le bénéficiaire configuré, pas présentés comme détenus par SamaPlace. |
| 6 | Il vérifie le récapitulatif de préparation. | Les éléments manquants ou non validés sont clairement indiqués. | Ne pas déclarer l'espace prêt si la réception des paiements n'est pas activée. |

**Moment de confiance :** le récapitulatif confirme les locaux enregistrés, les règles appliquées et le bénéficiaire des paiements.

**Parcours dégradé :** si l'import comporte des erreurs, le Propriétaire d'espace corrige les lignes signalées ou procède à une importation partielle confirmée.

### P03 — Enregistrer une occupation et accueillir l'Occupant

| Élément | Description |
| --- | --- |
| **Acteurs** | Propriétaire d'espace, Occupant |
| **Déclencheur** | Un local est loué ou attribué. |
| **Objectif** | Relier la bonne personne au bon local, avec des conditions comprises par les deux parties. |
| **Résultat attendu** | L'occupation est active et les échéances applicables peuvent être générées. |
| **Stories** | US-OCC-01 à 03, US-OCC-05, US-ECH-01 |

#### Étapes

| # | Action | Réponse de SamaPlace | Point de vigilance |
| --- | --- | --- | --- |
| 1 | Le Propriétaire d'espace crée le dossier de l'Occupant avec les informations nécessaires. | Le numéro est vérifié et un dossier potentiellement existant est signalé. | Collecter uniquement les données nécessaires à la location et au suivi. |
| 2 | Il sélectionne le local et précise la période, le montant et la périodicité. | Le système vérifie la disponibilité du local et présente un récapitulatif. | Empêcher deux occupations actives incompatibles pour le même local. |
| 3 | Le Propriétaire d'espace partage les conditions et l'information sur l'usage des données. | L'Occupant peut consulter les informations sur mobile ou via un canal alternatif. | Un Occupant sans application ou connexion ne doit pas être exclu de l'information essentielle. |
| 4 | L'Occupant vérifie les informations de son occupation. | Il peut retrouver le local, les montants, la période et le contact du Propriétaire d'espace. | Les conditions affichées doivent correspondre à celles enregistrées. |
| 5 | SamaPlace génère les échéances selon les règles de l'espace. | Chaque échéance affiche une période, un montant et une date d'exigibilité. | Aucune échéance ne doit être créée deux fois. |

**Moment de confiance :** l'Occupant voit les mêmes conditions financières que celles enregistrées par le Propriétaire d'espace.

**Parcours dégradé :** si l'Occupant n'a pas accès à internet, les informations essentielles et les notifications peuvent être communiquées par SMS ; l'accès à ses données reste limité et protégé.

### P04 — Payer depuis son téléphone et obtenir un reçu

| Élément | Description |
| --- | --- |
| **Acteur principal** | Occupant |
| **Déclencheur** | Une échéance est à payer. |
| **Objectif** | Payer le montant exact et obtenir une preuve vérifiable. |
| **Résultat attendu** | Le paiement est confirmé, le solde actualisé et le reçu accessible. |
| **Stories** | US-ECH-02, US-PAY-01 à 04, US-PAY-07, US-REC-02 |

#### Étapes

| # | Action | Réponse de SamaPlace | Point de vigilance |
| --- | --- | --- | --- |
| 1 | L'Occupant ouvre son solde depuis l'application ou le web mobile. | Les montants à payer et en retard sont séparés des échéances réglées. | Montrer le local et la période auxquels chaque montant se rapporte. |
| 2 | Il sélectionne l'échéance et le moyen de paiement. | Le montant dû, les frais éventuels et le total à débiter sont affichés. | Ne jamais cacher les frais dans le montant total. |
| 3 | Il confirme et s'authentifie auprès du prestataire de paiement. | SamaPlace affiche un état « vérification en cours » si la confirmation n'est pas encore reçue. | SamaPlace ne collecte pas le code secret du prestataire. |
| 4 | Le prestataire confirme la transaction. | SamaPlace vérifie le statut, met à jour l'échéance et génère un reçu numéroté. | Ne pas marquer payé sur la base de la seule redirection ou d'une capture d'écran. |
| 5 | L'Occupant retrouve le reçu dans son historique et reçoit une notification. | Le reçu indique le montant, la date, la période, le local et le numéro de référence. | Un échec d'envoi SMS ne doit pas effacer le reçu ni annuler un paiement confirmé. |

**Moment de confiance :** le passage de la confirmation du prestataire au reçu vérifiable, sans ambiguïté sur le statut.

**Parcours dégradé :** si le réseau coupe, l'Occupant retrouve la transaction en attente à sa prochaine connexion. Le système vérifie son état avant de proposer une nouvelle tentative.

### P05 — Payer depuis un lien SMS

| Élément | Description |
| --- | --- |
| **Acteur principal** | Occupant |
| **Déclencheur** | L'Occupant reçoit un rappel et ne souhaite pas installer l'application. |
| **Objectif** | Consulter son échéance et payer depuis une page légère. |
| **Résultat attendu** | Paiement associé au bon Occupant et reçu accessible par SMS. |
| **Stories** | US-PAY-05, US-PAY-03, US-PAY-07 |

#### Étapes

| # | Action | Réponse de SamaPlace | Point de vigilance |
| --- | --- | --- | --- |
| 1 | L'Occupant ouvre le lien de paiement reçu par SMS. | Une page légère présente le nom du Propriétaire d'espace, le local et l'échéance. | Le lien ne doit pas donner accès à d'autres informations personnelles. |
| 2 | Il vérifie le montant et les frais. | Le total à payer est présenté avant le choix du moyen de paiement. | Un lien périmé ou déjà utilisé affiche un état clair. |
| 3 | Il confirme auprès du prestataire. | La page indique si le paiement est en attente, confirmé ou échoué. | Ne pas afficher un résultat de succès avant vérification. |
| 4 | Il reçoit un SMS avec le résultat et le reçu. | Le reçu peut être consulté ultérieurement avec un lien de vérification. | Le contenu du SMS est concis et ne contient pas de donnée sensible superflue. |

**Parcours dégradé :** si la page ne peut pas vérifier l'état de la transaction, elle indique à l'Occupant de patienter plutôt que de repayer.

### P06 — Résoudre un paiement en attente ou échoué

| Élément | Description |
| --- | --- |
| **Acteurs** | Occupant, Comptable |
| **Déclencheur** | Une transaction reste en attente, échoue ou n'apparaît pas dans l'historique. |
| **Objectif** | Vérifier la transaction et éviter un second débit ou un litige non suivi. |
| **Résultat attendu** | L'Occupant connaît le statut final ; tout écart restant est transmis au Comptable. |
| **Stories** | US-PAY-03, US-PAY-04, US-PAY-06, US-PAY-08, US-SIG-05 |

#### Étapes

| # | Action | Réponse de SamaPlace | Point de vigilance |
| --- | --- | --- | --- |
| 1 | L'Occupant consulte le paiement qui semble incertain. | Le statut et l'heure de la dernière vérification sont affichés. | Un statut « en attente » ne doit pas être présenté comme un échec. |
| 2 | SamaPlace vérifie à nouveau la transaction auprès du prestataire. | La transaction est confirmée, refusée ou conservée en examen. | Les demandes répétées sont idempotentes. |
| 3 | Si elle est confirmée, le solde est mis à jour et le reçu est émis. | L'Occupant reçoit une notification de confirmation. | L'opération ne crée pas une deuxième transaction. |
| 4 | Si la transaction ne peut être retrouvée, l'Occupant transmet sa référence et peut créer un signalement. | Le dossier est transmis au Comptable avec les informations disponibles. | Ne pas demander le code secret ou des informations d'authentification. |
| 5 | Le Comptable compare le dossier au relevé du prestataire. | Le résultat, la décision et toute correction sont historisés. | Une correction suit les permissions et ne supprime pas l'opération initiale. |

**Moment de confiance :** le message « paiement en vérification » est accompagné d'une consigne claire pour ne pas repayer et d'un moyen de suivi.

### P07 — Suivre une échéance impayée

| Élément | Description |
| --- | --- |
| **Acteurs** | Occupant, Propriétaire d'espace, Comptable |
| **Déclencheur** | Une échéance arrive à terme sans paiement confirmé. |
| **Objectif** | Informer l'Occupant, permettre au Comptable de suivre le retard et convenir d'une solution si nécessaire. |
| **Résultat attendu** | L'impayé est visible, les relances sont tracées et le solde est exact. |
| **Stories** | US-REC-01, US-IMP-01 à 03, US-ECH-03 |

#### Étapes

| # | Action | Réponse de SamaPlace | Point de vigilance |
| --- | --- | --- | --- |
| 1 | L'Occupant reçoit un rappel avant l'échéance ou après son expiration. | Le message précise le montant, l'échéance et les options de paiement. | Annuler les rappels lorsqu'un paiement est confirmé ou qu'un litige est examiné. |
| 2 | Le Comptable consulte les impayés par ancienneté, local et période. | Les montants sont regroupés par Occupant, avec accès au détail. | Les données doivent inclure les paiements en vérification et les ajustements documentés. |
| 3 | Le Propriétaire d'espace examine les retards nécessitant une action. | L'historique des rappels et échanges est accessible. | Les relances doivent rester cohérentes avec les règles convenues. |
| 4 | Si nécessaire, le Propriétaire d'espace enregistre un échéancier convenu avec l'Occupant. | Les dates et montants sont visibles par l'Occupant et suivis par le Comptable. | Le plan ne doit pas effacer la dette ou l'historique initial. |
| 5 | L'Occupant paie les versements ou consulte le montant encore dû. | Chaque paiement confirmé est associé au plan et donne un reçu. | Les rappels liés à un versement réglé sont arrêtés. |

**Moment de confiance :** l'Occupant reçoit une relance exacte, respectueuse et reliée à son solde réel.

**Parcours dégradé :** si l'Occupant conteste le montant, un signalement peut être ouvert ; le statut et les communications de suivi restent consultables.

### P08 — Signaler et suivre un problème

| Élément | Description |
| --- | --- |
| **Acteurs** | Occupant, Propriétaire d'espace |
| **Déclencheur** | Un problème technique ou fonctionnel concerne le local ou un service SamaPlace. |
| **Objectif** | Enregistrer le problème, suivre son traitement et confirmer sa résolution. |
| **Résultat attendu** | Un signalement numéroté dispose d'un statut et d'un historique lisibles par l'Occupant et le Propriétaire d'espace. |
| **Stories** | US-SIG-01 à 04, US-REC-03 |

#### Étapes

| # | Action | Réponse de SamaPlace | Point de vigilance |
| --- | --- | --- | --- |
| 1 | L'Occupant choisit une catégorie et décrit le problème. | Le formulaire permet d'ajouter des détails et des photos utiles. | Les catégories couvrent le local, le fonctionnement et la relation de location. |
| 2 | Il envoie le signalement. | Un numéro et un statut initial sont affichés ; un accusé est envoyé. | Si l'envoi est interrompu, l'Occupant voit si le signalement est en attente ou transmis. |
| 3 | Le Propriétaire d'espace examine le signalement et met à jour le statut. | La réponse, le statut et la prochaine action sont enregistrés. | Un signalement urgent est repérable et traité selon les règles de l'espace. |
| 4 | L'Occupant suit l'avancement et reçoit les changements importants. | L'historique des échanges reste attaché au signalement. | Les notifications ne doivent pas révéler le signalement à une autre personne. |
| 5 | Le Propriétaire d'espace marque le problème comme résolu. | L'Occupant peut confirmer la résolution ou demander la réouverture. | Une clôture sans réponse ne doit pas être présentée comme confirmée par l'Occupant. |

**Moment de confiance :** l'Occupant reçoit un accusé de réception, un numéro de suivi et une mise à jour lorsqu'une action est entreprise.

**Parcours dégradé :** si l'Occupant n'a pas d'application ou de connexion, il peut communiquer le problème au Propriétaire d'espace, qui l'enregistre avec l'origine du signalement.

### P09 — Vérifier un paiement absent et le rapprocher

| Élément | Description |
| --- | --- |
| **Acteurs** | Occupant, Comptable, Propriétaire d'espace |
| **Déclencheur** | L'Occupant pense avoir payé, mais son échéance reste impayée dans SamaPlace. |
| **Objectif** | Retrouver la transaction, corriger son affectation si nécessaire et informer l'Occupant. |
| **Résultat attendu** | La transaction est rapprochée ou l'Occupant reçoit une explication documentée. |
| **Stories** | US-SIG-05, US-PAY-08, US-PAY-09, US-PAY-07 |

#### Étapes

| # | Action | Réponse de SamaPlace | Point de vigilance |
| --- | --- | --- | --- |
| 1 | L'Occupant déclare le paiement manquant et fournit date, montant et référence disponibles. | Un dossier est créé avec un identifiant et un accusé de réception. | Ne jamais demander le code confidentiel du moyen de paiement. |
| 2 | Le Comptable compare les informations au relevé du prestataire. | Les correspondances possibles et écarts sont présentés. | Comparer les références et montants avant toute modification manuelle. |
| 3 | Si la transaction est retrouvée, le Comptable vérifie son bénéficiaire et son affectation. | La transaction est affectée à l'échéance concernée selon les autorisations. | Conserver la transaction d'origine et tracer l'affectation. |
| 4 | Si une correction est nécessaire, le Propriétaire d'espace valide les opérations soumises à approbation. | La correction, son motif et son auteur sont enregistrés. | Aucun paiement ne doit être supprimé ou réécrit sans historique. |
| 5 | L'Occupant reçoit le résultat et un reçu, si le paiement est confirmé. | Le solde est actualisé et le signalement est fermé ou expliqué. | Une absence de transaction doit être communiquée sans présenter une hypothèse comme un fait. |

**Moment de confiance :** le Comptable peut justifier l'écart à partir de références vérifiables et l'Occupant reçoit une réponse suivie.

### P10 — Clôturer la période comptable et consulter le bilan

| Élément | Description |
| --- | --- |
| **Acteurs** | Comptable, Propriétaire d'espace |
| **Déclencheur** | Le Comptable réalise un contrôle périodique des recettes et des impayés. |
| **Objectif** | Vérifier les paiements reçus, expliquer les écarts et donner une synthèse au Propriétaire d'espace. |
| **Résultat attendu** | Les transactions sont rapprochées ou identifiées comme restant à traiter ; les indicateurs sont datés et vérifiables. |
| **Stories** | US-TDB-01 à 04, US-PAY-08, US-IMP-01 |

#### Étapes

| # | Action | Réponse de SamaPlace | Point de vigilance |
| --- | --- | --- | --- |
| 1 | Le Comptable choisit la période et le compte de réception à vérifier. | SamaPlace présente les paiements et les frais associés sur la période. | Distinguer paiements confirmés, en attente, refusés et remboursés. |
| 2 | Il compare la liste SamaPlace au relevé du prestataire. | Les transactions concordantes et les écarts sont séparés. | Les totaux doivent pouvoir être recalculés à partir des détails. |
| 3 | Il examine les anomalies et documente leur statut. | Les écarts non résolus restent visibles avec leur historique. | Ne pas masquer un écart en modifiant seulement le total. |
| 4 | Il consulte les impayés et les signalements liés aux paiements. | Les dossiers sont consultables sans confondre une contestation et un paiement confirmé. | Les relances suivent l'état réel des transactions. |
| 5 | Il partage ou exporte le rapport autorisé au Propriétaire d'espace. | Le rapport précise sa période, ses filtres et sa date de génération. | Les données personnelles apparaissent uniquement si le destinataire y est autorisé. |
| 6 | Le Propriétaire d'espace consulte les indicateurs et les locaux concernés. | Chaque indicateur renvoie au détail qui le compose. | Expliquer les notions de recette, frais et impayé. |

**Moment de confiance :** chaque total du rapport correspond à des transactions vérifiables et à des écarts explicitement identifiés.

### P11 — Terminer ou transférer une occupation

| Élément | Description |
| --- | --- |
| **Acteurs** | Propriétaire d'espace, Occupant, Comptable |
| **Déclencheur** | Un Occupant quitte un local ou la location est transférée. |
| **Objectif** | Arrêter les futures échéances et conserver un solde final exact. |
| **Résultat attendu** | L'ancienne occupation est clôturée, les soldes restent rattachés à la bonne personne et le local est disponible ou réattribué. |
| **Stories** | US-OCC-04, US-OCC-05, US-ECH-04 |

#### Étapes

| # | Action | Réponse de SamaPlace | Point de vigilance |
| --- | --- | --- | --- |
| 1 | Le Propriétaire d'espace indique la date de fin de l'occupation. | SamaPlace calcule le solde jusqu'à cette date et affiche les échéances futures concernées. | La date et ses effets sont montrés avant confirmation. |
| 2 | Le Comptable vérifie les paiements et montants restant dus. | Le solde final distingue paiement, impayé et éventuel trop-perçu. | Les corrections éventuelles suivent les autorisations financières. |
| 3 | Le Propriétaire d'espace confirme le départ ou le transfert. | Les échéances futures sont arrêtées ou affectées à la nouvelle occupation. | Ne jamais transférer automatiquement une dette d'une personne à une autre. |
| 4 | L'Occupant consulte son état de clôture et son historique. | Les paiements passés et les montants restant dus demeurent accessibles selon les règles de conservation. | Garder une preuve datée des conditions de clôture. |

**Moment de confiance :** l'état de clôture distingue ce qui est payé, ce qui reste dû et ce qui concerne le nouvel Occupant.

### P12 — Demander une assistance ou exercer ses droits

| Élément | Description |
| --- | --- |
| **Acteurs** | Propriétaire d'espace, Administrateur SaaS, Occupant |
| **Déclencheur** | Un utilisateur a besoin d'aide ou souhaite accéder à ses données ou les corriger. |
| **Objectif** | Résoudre la demande sans ouvrir un accès excessif ni perdre la traçabilité. |
| **Résultat attendu** | La demande est suivie, les accès temporaires sont contrôlés et la réponse est conservée. |
| **Stories** | US-ADM-04, US-CON-01, US-CON-03, US-CON-04 |

#### Étapes

| # | Action | Réponse de SamaPlace | Point de vigilance |
| --- | --- | --- | --- |
| 1 | L'utilisateur décrit sa demande au Propriétaire d'espace ou à l'Administrateur SaaS. | La demande reçoit un état de suivi et une catégorie. | Ne pas inclure de secret de paiement ou d'authentification dans le dossier. |
| 2 | Si l'Administrateur SaaS doit consulter l'espace, il demande l'autorisation au Propriétaire d'espace. | L'accès est limité dans le temps, enregistré et en lecture seule par défaut. | Pas d'accès implicite ni de prolongation silencieuse. |
| 3 | L'Occupant demande l'accès ou la correction de ses données au Propriétaire d'espace. | La demande et son traitement sont suivis selon les règles applicables. | Vérifier l'identité avant de communiquer des données. |
| 4 | La personne responsable répond et clôt la demande. | La décision, sa date et les actions prises restent traçables. | Communiquer le résultat de manière compréhensible. |

## 6. Indicateurs de réussite à mesurer

| Indicateur | Ce qu'il permet de vérifier |
| --- | --- |
| Part des paiements confirmés avec reçu disponible | Fiabilité de la preuve remise à l'Occupant. |
| Nombre de paiements en attente au-delà du délai cible | Qualité du suivi des transactions incertaines. |
| Nombre d'écarts de rapprochement non résolus | Capacité du Comptable à expliquer les recettes. |
| Part des impayés avec relance et statut documentés | Cohérence du suivi des sommes dues. |
| Part des signalements avec accusé et mise à jour | Qualité du traitement des demandes de l'Occupant. |
| Nombre d'accès non autorisés ou d'actions sensibles non tracées | Respect de la séparation des espaces et des permissions. |

## 7. Périmètre écarté de ces parcours

- Les annonces publiques, la recherche de logement et la mise en avant commerciale ne sont pas incluses.
- Les fonctions auparavant attribuées à un agent de terrain ou à un décideur sont supprimées comme rôles distincts ; les responsabilités utiles sont prises en charge par le Propriétaire d'espace ou le Comptable, selon leur nature et leurs permissions.
- Le support SamaPlace n'est pas un acteur métier : l'Administrateur SaaS n'intervient dans un espace client qu'avec une autorisation temporaire et tracée.

*Fin du document — les identifiants d'acteurs et de stories sont harmonisés avec SamaPlace_User_Stories.md.*
