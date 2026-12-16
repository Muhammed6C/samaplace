import { ICONES } from './icones.js';

const camel = (k) => k.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const rendre = (els, prefixe) => els.map(([Balise, attrs], i) => {
  const p = {};
  for (const [k, v] of Object.entries(attrs)) p[camel(k)] = v;
  return <Balise key={prefixe + i} {...p} />;
});

/** Icône bicolore SamaPlace. Décorative par défaut ; donnez `libelle` si elle est seule à porter le sens. */
export function Icon({ nom, libelle, className = '' }) {
  const def = ICONES[nom];
  if (!def) return null;
  return (
    <svg viewBox="0 0 24 24" className={`sp-icone ${className}`.trim()} role={libelle ? 'img' : undefined}
      aria-label={libelle} aria-hidden={libelle ? undefined : true} focusable="false">
      {def.forme && <g transform="translate(1.2 1.2)" className={`sp-icone-plein-${def.plein}`}>{rendre(def.forme, 'f')}</g>}
      <g className="sp-icone-trait">{rendre(def.trait, 't')}</g>
    </svg>
  );
}
