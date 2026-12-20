import type { ExecutionContext } from '@core/contracts/ports';
import { adaptateurPaiementSandbox } from '../infrastructure/adaptateur-paiement-sandbox';
import { utiliserPaiement } from './utiliser-paiement';
export function utiliserTunnelPaiement(ctx: ExecutionContext) { return { listerEcheances: () => adaptateurPaiementSandbox.listerEcheancesOuvertes(ctx), payer: utiliserPaiement.bind(null, ctx), verifierStatutTransaction: (id: string) => adaptateurPaiementSandbox.verifierStatutTransaction(ctx, id) }; }
