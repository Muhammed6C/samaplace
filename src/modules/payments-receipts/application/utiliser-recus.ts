import type { ExecutionContext } from '@core/contracts/ports';
import { adaptateurPaiementSandbox } from '../infrastructure/adaptateur-paiement-sandbox';
export function utiliserRecus(ctx: ExecutionContext) { return { lister: () => adaptateurPaiementSandbox.listerRecus(ctx), trouverParNumero: adaptateurPaiementSandbox.getReceiptByNumber.bind(adaptateurPaiementSandbox) }; }
