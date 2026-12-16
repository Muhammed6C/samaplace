import { create } from 'zustand';
import type { WebhookOutcome } from '@core/contracts/domain-types';

export type NetworkProfile = 'FAST' | 'SLOW_3G' | 'OFFLINE';

interface SandboxState {
  isSandboxMode: true;
  networkProfile: NetworkProfile;
  nextWebhookOutcome: WebhookOutcome;
  setNetworkProfile: (profile: NetworkProfile) => void;
  setNextWebhookOutcome: (outcome: WebhookOutcome) => void;
}

export const useSandboxStore = create<SandboxState>((set) => ({
  isSandboxMode: true,
  networkProfile: 'FAST',
  nextWebhookOutcome: 'SUCCESS',
  setNetworkProfile: (networkProfile) => set({ networkProfile }),
  setNextWebhookOutcome: (nextWebhookOutcome) => set({ nextWebhookOutcome }),
}));

export function isEffectivelyOnline(): boolean {
  const browserOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
  return browserOnline && useSandboxStore.getState().networkProfile !== 'OFFLINE';
}

export async function simulateNetworkLatency(): Promise<void> {
  const profile = useSandboxStore.getState().networkProfile;
  if (profile === 'OFFLINE' || (typeof navigator !== 'undefined' && !navigator.onLine)) {
    throw new Error('NETWORK_OFFLINE');
  }
  const delayMs = profile === 'SLOW_3G' ? 900 + Math.floor(Math.random() * 900) : 60;
  await new Promise((resolve) => setTimeout(resolve, delayMs));
}
