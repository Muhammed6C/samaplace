import { useId } from 'react';
import { Icon } from './Icon.jsx';
import { classes } from './format.js';

const TONS = { erreur: ['sp-aide-erreur', 'signaler'], attente: ['sp-aide-attente', 'info'], succes: ['sp-aide-ok', 'coche'], aide: ['', 'info'] };

/** Message sous un champ : il dit quoi faire, jamais « champ invalide ». */
export function FieldHelp({ id, ton = 'aide', children }) {
  const [cls, icone] = TONS[ton] || TONS.aide;
  return (
    <p id={id} className={classes('sp-aide', cls)} aria-live="polite">
      <Icon nom={icone} /><span>{children}</span>
    </p>
  );
}

/** Champ de saisie de 64 px avec libellé visible et retour immédiat. */
export function Field({ libelle, aide, erreur, attente, succes, prefixe, suffixe, className, champClassName, id, ...inputProps }) {
  const auto = useId();
  const champId = id || auto;
  const aideId = champId + '-aide';
  const ton = erreur ? 'erreur' : attente ? 'attente' : succes ? 'succes' : aide ? 'aide' : null;
  const message = erreur || attente || succes || aide;
  return (
    <div className={classes('sp-champ-bloc', className)}>
      {libelle && <label htmlFor={champId} className="sp-libelle">{libelle}</label>}
      <div className={classes('sp-champ', ton === 'erreur' && 'sp-champ-erreur', ton === 'succes' && 'sp-champ-ok', champClassName)}>
        {prefixe}
        <input id={champId} aria-invalid={erreur ? true : undefined} aria-describedby={message ? aideId : undefined} {...inputProps} />
        {suffixe && <span className="sp-champ-suffixe">{suffixe}</span>}
      </div>
      {message && <FieldHelp id={aideId} ton={ton}>{message}</FieldHelp>}
    </div>
  );
}
