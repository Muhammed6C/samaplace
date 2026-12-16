import { useSandboxStore } from '@core/sandbox';

export function NetworkStatusPill() {
  const profile = useSandboxStore((s) => s.networkProfile);
  const label =
    profile === 'OFFLINE' ? 'Hors-ligne' : profile === 'SLOW_3G' ? '3G lente' : 'En ligne';
  const color =
    profile === 'OFFLINE'
      ? 'bg-alerte-doux text-alerte border-alerte'
      : profile === 'SLOW_3G'
        ? 'bg-attente-doux text-attente border-attente'
        : 'bg-succes text-primaire border-succes-texte';

  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${color}`}>
      {label}
    </span>
  );
}
