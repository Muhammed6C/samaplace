import type { AuthSession, EntityId, TenantId } from '@core/contracts/domain-types';
import { create } from 'zustand';
import { localAuthAdapter } from '@modules/auth/infrastructure/local-auth.adapter';

interface AuthStoreState {
  session: AuthSession | null;
  hydrate: () => Promise<void>;
  loginDemo: (phone: string) => Promise<void>;
  startSupport: (superAdminId: EntityId, tenantId: TenantId, reason: string) => Promise<void>;
  endSupport: () => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthStoreState>((set) => ({
  session: null,
  hydrate: async () => {
    const session = await localAuthAdapter.getCurrentSession();
    set({ session });
  },
  loginDemo: async (phone: string) => {
    const session = await localAuthAdapter.loginWithCredentials(phone, 'sandbox');
    set({ session });
  },
  startSupport: async (superAdminId, tenantId, reason) => {
    const session = await localAuthAdapter.startSupportSession(superAdminId, tenantId, reason);
    set({ session });
  },
  endSupport: async () => {
    const session = await localAuthAdapter.endSupportSession();
    set({ session });
  },
  logout: async () => {
    await localAuthAdapter.logout();
    set({ session: null });
  },
}));
