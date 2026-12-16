import { Avatar } from './Avatar.jsx';
import { Badge } from './Badge.jsx';
import { formatMontant } from './format.js';

/** Liste blanche qui regroupe des lignes. */
export function List({ titre, children }) {
  return (
    <section className="sp-liste" aria-label={titre}>
      {titre && <h3 className="pt-3 text-aide text-encre-douce">{titre}</h3>}
      <ul>{children}</ul>
    </section>
  );
}

/** Ligne de liste : qui, quoi, combien, où en est le paiement. */
export function ListItem({ nom, titre, sousTitre, montant, statut, debut, onClick }) {
  const contenu = (
    <>
      {debut || (nom && <Avatar nom={nom} />)}
      <span className="sp-ligne-texte">
        <span className="sp-ligne-titre">{titre || nom}</span>
        {sousTitre && <span className="sp-ligne-sous-titre">{sousTitre}</span>}
      </span>
      {(montant != null || statut) && (
        <span className="sp-ligne-fin">
          {montant != null && <span className="sp-montant">{formatMontant(montant)}</span>}
          {statut && <Badge statut={statut} />}
        </span>
      )}
    </>
  );
  return (
    <li className="sp-ligne">
      {onClick ? <button type="button" onClick={onClick} className="flex w-full items-center gap-3 text-left">{contenu}</button> : contenu}
    </li>
  );
}
