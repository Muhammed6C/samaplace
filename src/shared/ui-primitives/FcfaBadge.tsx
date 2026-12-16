import type { FcfaAmount, SupportedLocale } from '@core/contracts/domain-types';
import { formatFcfa } from '@core/domain-engines/fcfa-money';

interface FcfaBadgeProps {
  amount: FcfaAmount;
  locale?: SupportedLocale;
  className?: string;
}

export function FcfaBadge({ amount, locale = 'fr', className = '' }: FcfaBadgeProps) {
  return (
    <span className={`font-semibold tabular-nums tracking-tight ${className}`}>
      {formatFcfa(amount, locale)}
    </span>
  );
}
