import { Icon } from './Icon.jsx';

const STATUTS = {
  paye: ['sp-badge-paye', 'coche', 'Payé'],
  attente: ['sp-badge-attente', 'historique', 'En attente'],
  retard: ['sp-badge-retard', 'info', 'En retard'],
  nouveau: ['sp-badge-nouveau', 'rappel', 'Nouveau'],
};

/** Badge d'état d'un paiement : couleur + icône + mot, jamais la couleur seule. */
export function Badge({ statut = 'paye', children }) {
  const [cls, icone, mot] = STATUTS[statut] || STATUTS.paye;
  return <span className={`sp-badge ${cls}`}><Icon nom={icone} />{children || mot}</span>;
}
