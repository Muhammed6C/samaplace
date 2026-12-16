import { Icon } from './Icon.jsx';
import { classes } from './format.js';

const VARIANTES = {
  primaire: 'sp-bouton-primaire',
  secondaire: 'sp-bouton-secondaire',
  danger: 'sp-bouton-danger',
  discret: 'sp-bouton-discret',
};

/** Bouton d'action : 56 px, un verbe (« Payer mon loyer »). Un seul `primaire` par écran. */
export function Button({ variante = 'primaire', taille = 'normal', icone, chargement = false, reussi = false,
  texteChargement = 'Un instant…', type = 'button', className, children, onClick, ...props }) {
  return (
    <button type={type} {...props}
      className={classes('sp-bouton', reussi ? 'sp-bouton-reussi' : VARIANTES[variante], taille === 'compact' && 'sp-bouton-compact', className)}
      aria-busy={chargement || undefined}
      onClick={chargement ? (e) => e.preventDefault() : onClick}>
      {chargement ? <span className="sp-roue" aria-hidden="true" />
        : reussi ? <Icon nom="coche" /> : icone ? <Icon nom={icone} /> : null}
      <span>{chargement ? texteChargement : children}</span>
    </button>
  );
}
