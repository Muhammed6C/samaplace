import { useState, type ReactNode } from 'react';

type TooltipIconButtonProps = {
  label: string;
  onClick: () => void;
  icon: ReactNode;
  disabled?: boolean;
  className?: string;
};

export function TooltipIconButton({ label, onClick, icon, disabled = false, className = '' }: TooltipIconButtonProps) {
  const [position, setPosition] = useState<{ left: number; top: number } | null>(null);
  function showTooltip(target: HTMLButtonElement) {
    const rect = target.getBoundingClientRect();
    setPosition({ left: rect.left + rect.width / 2, top: rect.top - 7 });
  }
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      onMouseEnter={(event) => showTooltip(event.currentTarget)}
      onMouseLeave={() => setPosition(null)}
      onFocus={(event) => showTooltip(event.currentTarget)}
      onBlur={() => setPosition(null)}
      className={`relative grid size-9 shrink-0 place-items-center rounded-lg text-encre-douce transition hover:bg-fond hover:text-primaire focus-visible:outline-2 focus-visible:outline-primaire disabled:opacity-40 ${className}`}
    >
      {icon}
      {position && <span role="tooltip" className="pointer-events-none fixed z-[100] -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md bg-[#111827] px-2.5 py-1.5 text-[11px] font-semibold text-white shadow-lg" style={position}>{label}</span>}
    </button>
  );
}
