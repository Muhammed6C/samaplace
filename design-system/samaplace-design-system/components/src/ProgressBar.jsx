import { classes } from './format.js';

/** Barre de progression (0 à 1). Toujours accompagnée d'une phrase qui dit où on en est. */
export function ProgressBar({ valeur = 0, libelle, className }) {
  const pct = Math.round(Math.max(0, Math.min(1, valeur)) * 100);
  return (
    <div className={classes('sp-progression', className)} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={libelle}>
      <span style={{ width: pct + '%' }} />
    </div>
  );
}
