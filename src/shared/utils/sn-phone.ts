/**
 * Normalise et valide un numéro mobile sénégalais (+221 7X XXX XX XX).
 */
export function normalizeSenegalPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('221') && digits.length === 12) {
    return `+${digits}`;
  }
  if (digits.length === 9 && digits.startsWith('7')) {
    return `+221${digits}`;
  }
  return raw.trim();
}

export function isValidSenegalMobile(raw: string): boolean {
  return /^\+2217[05678]\d{7}$/.test(normalizeSenegalPhone(raw));
}
