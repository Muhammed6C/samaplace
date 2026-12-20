import waveLogo from '../../assets/icons/logo_wave.jpg';
import orangeMoneyLogo from '../../assets/icons/logo_orange_money.png';
import freeMoneyLogo from '../../assets/icons/logo_free_money.png';
import bankTransferLogo from '../../assets/icons/logo_virement.png';
import bankCardLogo from '../../assets/icons/logo_carte_bancaire.png';
import type { PlatformPaymentProvider } from '@core/contracts/domain-types';

const PROVIDER_LOGOS: Record<PlatformPaymentProvider, string> = {
  WAVE: waveLogo,
  ORANGE_MONEY: orangeMoneyLogo,
  FREE_MONEY: freeMoneyLogo,
  BANK: bankTransferLogo,
  CARD: bankCardLogo,
};

const PROVIDER_LABELS: Record<PlatformPaymentProvider, string> = {
  WAVE: 'Wave',
  ORANGE_MONEY: 'Orange Money',
  FREE_MONEY: 'Free Money',
  BANK: 'Virement bancaire',
  CARD: 'Carte bancaire',
};

export function PaymentProviderLogo({ provider, className = '' }: { provider: PlatformPaymentProvider; className?: string }) {
  return (
    <img
      src={PROVIDER_LOGOS[provider]}
      alt=""
      aria-label={PROVIDER_LABELS[provider]}
      className={`aspect-square h-9 w-9 shrink-0 rounded-full bg-white p-1 object-contain ${className}`}
      style={{ clipPath: 'circle(50%)' }}
    />
  );
}
