import { useState } from 'react';
import { Icon } from './Icon.jsx';
import { ProgressBar } from './ProgressBar.jsx';
import { formatMontant, classes } from './format.js';

/** Carte de solde bleu roi : le chiffre d'abord, un œil pour le cacher, une action. */
export function BalanceCard({ libelle, montant, detail, progression, action, masquable = true, className }) {
  const [cache, setCache] = useState(false);
  return (
    <section className={classes('sp-solde', className)} aria-label={libelle}>
      <span className="sp-solde-libelle">{libelle}</span>
      <div className="sp-solde-ligne">
        <strong className="sp-solde-montant">{cache ? '••• ••• F' : formatMontant(montant)}</strong>
        {masquable && (
          <button type="button" className="sp-oeil" aria-pressed={cache} aria-label={cache ? 'Afficher le montant' : 'Masquer le montant'} onClick={() => setCache(!cache)}>
            <Icon nom={cache ? 'oeil-ferme' : 'oeil'} />
          </button>
        )}
      </div>
      {progression != null && <ProgressBar valeur={progression} libelle={detail} />}
      {detail && <p className="sp-solde-detail">{detail}</p>}
      {action}
    </section>
  );
}
