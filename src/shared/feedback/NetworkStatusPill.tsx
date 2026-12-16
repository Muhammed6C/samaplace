import { useSandboxStore } from '@core/sandbox';

export function NetworkStatusPill() {
  const profile = useSandboxStore((s) => s.networkProfile);
  const label =
    profile === 'OFFLINE' ? 'Hors-ligne' : profile === 'SLOW_3G' ? '3G lente' : 'En ligne';
  const color =
    profile === 'OFFLINE'
      ? 'bg-rose-100 text-rose-800 border-rose-300'
      : profile === 'SLOW_3G'
        ? 'bg-amber-100 text-amber-800 border-amber-300'
        : 'bg-emerald-100 text-emerald-800 border-emerald-300';

  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${color}`}>
      {label}
    </span>
  );
}
