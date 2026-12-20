import type { FcfaAmount, MobileMoneyProvider, PaymentIntent, PaymentIntentStatus, PublicPaymentLink, Receipt } from '@core/contracts/domain-types';

export type StatutTransaction = 'INITIE' | 'EN_ATTENTE_24H' | 'CONFIRME' | 'ECHOUE' | 'ANNULE';
export type MoyenPaiement = MobileMoneyProvider;
export interface TransactionPaiement { id: string; echeanceId: string; moyen: MoyenPaiement; montantDu: FcfaAmount; fraisOperateur: FcfaAmount; totalADebiter: FcfaAmount; statut: StatutTransaction; referenceExterne: string | null; message: string | null; creeLe: string; misAJourLe: string; }
export interface RecuPaiement { numero: string; transactionId: string; echeanceId: string; montantPaye: FcfaAmount; fraisOperateur: FcfaAmount; empreinteVerification: string; emisLe: string; }
export interface NotificationSmsSimulee { id: string; transactionId: string; destinataire: string; contenu: string; statut: 'ENVOYE' | 'ECHEC'; creeLe: string; }
export type LienPaiementPublic = PublicPaymentLink;

const statuts: Record<PaymentIntentStatus, StatutTransaction> = { INITIATED: 'INITIE', PENDING_24H: 'EN_ATTENTE_24H', SUCCEEDED: 'CONFIRME', FAILED: 'ECHOUE', CANCELLED_DUPLICATE: 'ANNULE' };
export function presenterTransaction(intent: PaymentIntent): TransactionPaiement { return { id: intent.id, echeanceId: intent.installmentId, moyen: intent.provider, montantDu: intent.principalFcfa, fraisOperateur: intent.feeFcfa, totalADebiter: intent.totalChargedFcfa, statut: statuts[intent.status], referenceExterne: intent.externalTxRef, message: intent.failureReason, creeLe: intent.createdAt, misAJourLe: intent.updatedAt }; }
export function presenterRecu(receipt: Receipt): RecuPaiement { return { numero: receipt.receiptNumber, transactionId: receipt.paymentIntentId, echeanceId: receipt.installmentId, montantPaye: receipt.amountPaidFcfa, fraisOperateur: receipt.feeFcfa, empreinteVerification: receipt.verificationHash, emisLe: receipt.issuedAt }; }
