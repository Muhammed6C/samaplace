import { classes } from './format.js';

/** Carte blanche : rayon 20 px, ombre douce, un seul sujet. */
export function Card({ as: Balise = 'div', className, ...props }) {
  return <Balise className={classes('sp-carte', className)} {...props} />;
}
