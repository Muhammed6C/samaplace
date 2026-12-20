export type LanguageCode = 'fr' | 'wo';

export interface LanguageSwitchProps {
  /** Langue actuellement active. */
  value: LanguageCode;
  /** Callback déclenché lors du changement de langue. */
  onChange: (next: LanguageCode) => void;
  /** Libellé accessible du groupe de boutons. */
  groupLabel?: string;
  /** Libellés complets ou courts affichés sur les boutons. */
  frLabel?: string;
  woLabel?: string;
  /** Afficher des libellés complets (Français / Wolof) ou courts (FR / WO). */
  showFullNames?: boolean;
  className?: string;
}

/**
 * Sélecteur segmenté tactile FR / Wolof (minimum 48 px de hauteur).
 * Composant pur du design system : ne dépend d'aucun store ni routeur.
 */
export function LanguageSwitch({
  value,
  onChange,
  groupLabel = 'Langue de l’application',
  frLabel = 'Français',
  woLabel = 'Wolof',
  showFullNames = false,
  className = '',
}: LanguageSwitchProps) {
  const options: Array<{ code: LanguageCode; text: string; aria: string }> = [
    { code: 'fr', text: showFullNames ? frLabel : 'FR', aria: frLabel },
    { code: 'wo', text: showFullNames ? woLabel : 'WO', aria: woLabel },
  ];

  return (
    <div
      role="group"
      aria-label={groupLabel}
      className={`inline-flex shrink-0 items-center rounded-bouton border-2 border-bordure bg-glace-50 p-0.5 ${className}`.trim()}
    >
      {options.map((option) => {
        const active = value === option.code;
        return (
          <button
            key={option.code}
            type="button"
            lang={option.code}
            aria-pressed={active}
            aria-label={option.aria}
            onClick={() => {
              if (!active) onChange(option.code);
            }}
            className={`inline-flex min-h-cible min-w-[3.25rem] items-center justify-center rounded-[calc(var(--radius-bouton)-4px)] px-3 text-bouton-compact font-bold transition ${
              active
                ? 'bg-primaire text-sur-primaire shadow-carte'
                : 'bg-transparent text-primaire hover:bg-accent-doux'
            }`}
          >
            {option.text}
          </button>
        );
      })}
    </div>
  );
}
