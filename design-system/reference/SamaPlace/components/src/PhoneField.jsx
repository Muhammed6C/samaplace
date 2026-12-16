import { useId, useState } from 'react';
import { Field } from './Field.jsx';
import { formatTelephone } from './format.js';

/** Numéro de paiement mobile (9 chiffres, commence par 7) et choix de l'opérateur. */
export function PhoneField({ libelle = 'Numéro de paiement mobile', operateurs = ['Wave', 'Orange Money', 'Mixx by Yas'],
  operateur, onOperateurChange, valeur, onChange, aide = 'Les frais de l’opérateur s’affichent avant de valider.', ...props }) {
  const groupeId = useId();
  const [opInterne, setOpInterne] = useState(operateurs[0]);
  const [numInterne, setNumInterne] = useState('');
  const op = operateur !== undefined ? operateur : opInterne;
  const d = String(valeur !== undefined ? valeur : numInterne).replace(/\D/g, '').slice(0, 9);

  let message = { aide };
  if (d.length > 0 && d[0] !== '7') message = { erreur: 'Un numéro mobile commence par 7, par exemple 77 123 45 67. Vérifiez le premier chiffre.' };
  else if (d.length > 0 && d.length < 9) message = { aide: `Encore ${9 - d.length} chiffre${9 - d.length > 1 ? 's' : ''}. Un numéro a 9 chiffres, par exemple 77 123 45 67.` };
  else if (d.length === 9) message = { succes: `Numéro complet. Vous recevrez la demande ${op} sur ce téléphone.` };

  return (
    <div className="sp-champ-bloc">
      <span className="sp-libelle" id={groupeId}>Moyen de paiement</span>
      <div className="sp-puces" role="group" aria-labelledby={groupeId}>
        {operateurs.map((o) => (
          <button key={o} type="button" className="sp-puce" aria-pressed={o === op}
            onClick={() => { if (operateur === undefined) setOpInterne(o); onOperateurChange?.(o); }}>{o}</button>
        ))}
      </div>
      <Field {...props} {...message} libelle={libelle} type="tel" inputMode="tel" autoComplete="tel-national" placeholder="77 123 45 67"
        value={formatTelephone(d)}
        onChange={(e) => {
          const n = e.target.value.replace(/\D/g, '').slice(0, 9);
          if (valeur === undefined) setNumInterne(n);
          onChange?.(n);
        }} />
    </div>
  );
}
