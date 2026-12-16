import { Icon } from './Icon.jsx';

const TONS = {
  succes: ['sp-message-succes', 'securite'],
  attente: ['sp-message-attente', 'info'],
  erreur: ['sp-message-erreur', 'signaler'],
  info: ['sp-message-info', 'info'],
};

/** Message : ce qui s'est passé (titre), puis quoi faire (texte). */
export function Message({ ton = 'info', titre, children }) {
  const [cls, icone] = TONS[ton] || TONS.info;
  return (
    <div className={`sp-message ${cls}`} role={ton === 'erreur' ? 'alert' : 'status'}>
      <Icon nom={icone} />
      <p>{titre && <b className="sp-message-titre">{titre}</b>}{children}</p>
    </div>
  );
}
