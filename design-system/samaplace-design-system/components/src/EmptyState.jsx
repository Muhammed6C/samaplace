import { Icon } from './Icon.jsx';

/** État vide : ce qui manque, pourquoi c'est normal, et la première action. */
export function EmptyState({ icone = 'biens', titre, texte, action }) {
  return (
    <div className="sp-vide">
      <span className="sp-vide-icone"><Icon nom={icone} /></span>
      <h2 className="sp-vide-titre">{titre}</h2>
      {texte && <p className="sp-vide-texte">{texte}</p>}
      {action}
    </div>
  );
}
