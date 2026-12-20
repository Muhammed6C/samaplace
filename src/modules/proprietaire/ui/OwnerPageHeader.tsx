import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

export interface OwnerPageHeaderProps {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}

/**
 * En-tête de page commun à l'espace Propriétaire :
 * tuile d'icône + titre + sous-titre, actions (boutons icônes) alignées à droite.
 */
export function OwnerPageHeader({ icon: Icon, title, subtitle, actions }: OwnerPageHeaderProps) {
  return (
    <header className="flex flex-col gap-3 rounded-carte border border-bordure bg-carte p-4 shadow-carte sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div className="flex min-w-0 items-start gap-3">
        <span
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent-doux text-primaire"
          aria-hidden="true"
        >
          <Icon size={20} />
        </span>
        <div className="min-w-0">
          <h1 className="text-titre-2 font-extrabold text-primaire">{title}</h1>
          {subtitle && <p className="mt-0.5 max-w-2xl text-aide text-encre-douce">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2 self-start sm:self-auto">{actions}</div>}
    </header>
  );
}

/** Classe utilitaire commune des boutons icônes secondaires (bleu doux). */
export const OWNER_ICON_BUTTON =
  'inline-flex size-11 shrink-0 items-center justify-center rounded-bouton bg-accent-doux text-primaire transition hover:bg-ciel-200 disabled:cursor-not-allowed disabled:bg-desactive disabled:text-desactive-texte';
