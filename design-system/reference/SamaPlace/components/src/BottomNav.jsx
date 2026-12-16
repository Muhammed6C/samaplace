import { Icon } from './Icon.jsx';

/** Barre de navigation basse : 4 entrées au plus, icône + mot toujours visibles. */
export function BottomNav({ items, actif, onChange, className = '' }) {
  return (
    <nav className={`sp-nav ${className}`.trim()} aria-label="Navigation principale">
      {items.slice(0, 4).map((it) => {
        const props = { className: 'sp-nav-item', 'aria-current': it.id === actif ? 'page' : undefined };
        const contenu = <><span className="sp-nav-pastille"><Icon nom={it.icone} /></span>{it.libelle}</>;
        return it.href
          ? <a key={it.id} href={it.href} {...props} style={{ textDecoration: 'none' }} onClick={onChange ? (e) => onChange(it.id, e) : undefined}>{contenu}</a>
          : <button key={it.id} type="button" {...props} onClick={() => onChange?.(it.id)}>{contenu}</button>;
      })}
    </nav>
  );
}
