import { adaptateurPaiementSandbox } from '../infrastructure/adaptateur-paiement-sandbox';
export function utiliserLiensSms() { return { listerSms: (transactionId?: string) => adaptateurPaiementSandbox.listerSms(transactionId) }; }
