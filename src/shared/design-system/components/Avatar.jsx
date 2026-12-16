import { initiales, classes } from './format.js';

/** Pastille aux initiales d'une personne (pas de photo par défaut). */
export function Avatar({ nom, className }) {
  return <span className={classes('sp-avatar', className)} aria-hidden="true">{initiales(nom)}</span>;
}
