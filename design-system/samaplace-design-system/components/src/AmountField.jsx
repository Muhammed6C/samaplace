import { useState } from 'react';
import { Field } from './Field.jsx';
import { formatMontant, formatNombre } from './format.js';

/** Saisie d'un montant en francs CFA, avec montants rapides et messages bienveillants. */
export function AmountField({ libelle = 'Combien voulez-vous payer ?', valeur, valeurInitiale = null, onChange, attendu, rapides = [], ...props }) {
  const [interne, setInterne] = useState(valeurInitiale);
  const v = valeur !== undefined ? valeur : interne;
  const choisir = (n) => { if (valeur === undefined) setInterne(n); onChange?.(n); };

  let message = {};
  if (v == null) message = attendu ? { aide: `Montant attendu : ${formatMontant(attendu)}.` } : {};
  else if (v === 0) message = { erreur: 'Le montant doit être plus grand que 0 F.' };
  else if (attendu && v > attendu) message = { erreur: `C'est plus que le montant attendu (${formatMontant(attendu)}). Vérifiez le chiffre : il y a peut-être un zéro en trop.` };
  else if (attendu && v < attendu) message = { attente: `Paiement en partie : il restera ${formatMontant(attendu - v)} à payer.` };
  else if (attendu) message = { succes: 'Montant exact. Vous pouvez continuer.' };

  return (
    <div className="sp-champ-bloc">
      <Field {...props} {...message} libelle={libelle} className="sp-champ-montant" suffixe="F"
        inputMode="numeric" autoComplete="off" placeholder="0"
        value={v == null ? '' : formatNombre(v)}
        onChange={(e) => {
          const d = e.target.value.replace(/\D/g, '').slice(0, 9);
          choisir(d === '' ? null : Number(d));
        }} />
      {rapides.length > 0 && (
        <div className="sp-puces" role="group" aria-label="Montants rapides">
          {rapides.map((r) => (
            <button key={r.valeur} type="button" className="sp-puce" aria-pressed={v === r.valeur} onClick={() => choisir(r.valeur)}>
              {r.libelle} · {formatMontant(r.valeur)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
