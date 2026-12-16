import type { Space } from '@core/contracts/domain-types';
import { assertIntegerFcfa } from '@core/domain-engines/fcfa-money';

export function validateSpaceCsvRow(row: Pick<Space, 'code' | 'monthlyRentFcfa'>): boolean {
  if (!row.code.trim()) return false;
  assertIntegerFcfa(row.monthlyRentFcfa, 'loyer emplacement');
  return row.monthlyRentFcfa >= 0;
}
