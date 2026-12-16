// Formats d'affichage SamaPlace : « 60 000 F », « 77 123 45 67 ».
const nombre = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });

/** 60000 → « 60 000 » (espace insécable, jamais de décimales). */
export function formatNombre(n) {
  // Intl met une espace fine (U+202F) : on la remplace par une espace insécable normale, plus lisible.
  return nombre.format(Math.round(Number(n) || 0)).replace(/\u202f/g, '\u00a0');
}

/** 60000 → « 60 000 F ». Sur un reçu ou un document officiel, passez unite="FCFA". */
export function formatMontant(n, unite = 'F') {
  const s = formatNombre(Math.abs(n));
  return (n < 0 ? '−' : '') + s + ' ' + unite;
}

/** « 771234567 » → « 77 123 45 67 ». */
export function formatTelephone(chiffres) {
  const d = String(chiffres || '').replace(/\D/g, '').slice(0, 9);
  return [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join(' ');
}

/** « Moussa Diop » → « MD ». */
export function initiales(nom) {
  return String(nom || '').trim().split(/\s+/).slice(0, 2).map((m) => m[0] || '').join('').toUpperCase();
}

export const classes = (...c) => c.filter(Boolean).join(' ');
