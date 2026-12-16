import { Icon } from './Icon.jsx';

/** En-tête d'écran : retour, titre en mots simples, une action au plus. */
export function TopBar({ titre, onRetour, action }) {
  return (
    <header className="sp-entete">
      {onRetour
        ? <button type="button" className="sp-entete-bouton" aria-label="Retour" onClick={onRetour}><Icon nom="retour" /></button>
        : <span className="size-2" aria-hidden="true" />}
      <h1 className="sp-entete-titre">{titre}</h1>
      {action}
    </header>
  );
}
