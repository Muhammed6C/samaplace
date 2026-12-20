import type { MobileMoneyProvider } from '@core/contracts/domain-types';

export const PROVIDER_IDS: MobileMoneyProvider[] = ['WAVE', 'ORANGE_MONEY', 'FREE_MONEY'];

export const PROVIDER_NAME_KEYS: Record<MobileMoneyProvider, string> = {
  WAVE: 'operator.wave',
  ORANGE_MONEY: 'operator.orange',
  FREE_MONEY: 'operator.free',
};

export const PROVIDER_NOTE_KEYS: Record<MobileMoneyProvider, string> = {
  WAVE: 'operator.waveNote',
  ORANGE_MONEY: 'operator.orangeNote',
  FREE_MONEY: 'operator.freeNote',
};
