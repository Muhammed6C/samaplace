import { ProgressBar } from './ProgressBar.jsx';

/** Parcours guidé en 3 étapes au plus, avec « Étape X sur N » écrit en mots. */
export function Steps({ etapes, courante = 0, onChange }) {
  const n = etapes.length;
  return (
    <div className="grid gap-3">
      <ol className="sp-etapes" aria-label="Étapes">
        {etapes.map((e, i) => {
          const props = {
            className: `sp-etape ${i < courante ? 'sp-etape-faite' : ''}`,
            'aria-current': i === courante ? 'step' : undefined,
          };
          const contenu = <><span className="sp-etape-numero">ÉTAPE {i + 1}</span>{e}</>;
          return (
            <li key={e} className="grid">
              {onChange ? <button type="button" {...props} onClick={() => onChange(i)}>{contenu}</button> : <div {...props}>{contenu}</div>}
            </li>
          );
        })}
      </ol>
      <ProgressBar valeur={(courante + 1) / n} libelle={`Étape ${courante + 1} sur ${n}`} />
      <p className="text-corps-fort">Étape {courante + 1} sur {n}.</p>
    </div>
  );
}
