import { classes } from './format.js';

/** Feuille qui monte du bas : le récapitulatif à vérifier avant de payer. Le placement (fixed, fond) revient à l'écran qui l'ouvre. */
export function Sheet({ titre, lignes = [], children, className }) {
  return (
    <section className={classes('sp-feuille', className)} role="dialog" aria-label={titre}>
      <span className="sp-feuille-poignee" aria-hidden="true" />
      {titre && <h2 className="text-titre-2 text-primaire">{titre}</h2>}
      {lignes.length > 0 && (
        <dl className="sp-recap">
          {lignes.map((l) => (
            <div key={l.libelle} className={l.total ? 'sp-recap-total' : undefined}>
              <dt>{l.libelle}</dt><dd>{l.valeur}</dd>
            </div>
          ))}
        </dl>
      )}
      {children}
    </section>
  );
}
