import { RentalTransaction } from '../types/rental';

const MONTHS_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export function formatIDR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `Rp ${new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 0,
  }).format(safe)}`;
}

export function formatKm(km: number): string {
  const safe = Number.isFinite(km) ? Math.max(0, Math.round(km)) : 0;
  return `${new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 0,
  }).format(safe)} km`;
}

export function parseUtcDate(isoDate: string): number {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return Date.UTC(2026, 11, 5);
  }
  const [y, m, d] = isoDate.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

export function calculateDays(startIso: string, endIso: string): number {
  const start = parseUtcDate(startIso);
  const end = parseUtcDate(endIso);
  const diffDays = Math.round((end - start) / 86_400_000);
  return Math.max(1, diffDays);
}

export interface LatePenaltyBreakdown {
  lateDays: number;
  penaltyPerDay: number;
  penaltyAmount: number;
  isLate: boolean;
}

export function calculateLatePenalty(
  scheduledEndIso: string,
  actualReturnIso: string,
  dailyRate: number
): LatePenaltyBreakdown {
  const scheduled = parseUtcDate(scheduledEndIso);
  const actual = parseUtcDate(actualReturnIso);
  const diffDays = Math.round((actual - scheduled) / 86_400_000);
  const lateDays = Math.max(0, diffDays);
  const penaltyPerDay = Math.max(0, dailyRate);
  const penaltyAmount = lateDays * penaltyPerDay;

  return {
    lateDays,
    penaltyPerDay,
    penaltyAmount,
    isLate: lateDays > 0,
  };
}

export function formatDateID(isoDate: string): string {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return isoDate || '-';
  }
  const [y, m, d] = isoDate.split('-').map(Number);
  const dayStr = String(d).padStart(2, '0');
  const monthStr = MONTHS_ID[m - 1] ?? 'Des';
  return `${dayStr} ${monthStr} ${y}`;
}

export function formatShortDateID(isoDate: string): string {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return isoDate || '-';
  }
  const [, m, d] = isoDate.split('-').map(Number);
  const dayStr = String(d).padStart(2, '0');
  const monthStr = MONTHS_ID[m - 1] ?? 'Des';
  return `${dayStr} ${monthStr}`;
}

export function formatDateRangeID(startIso: string, endIso: string): string {
  if (!startIso || !endIso) return '-';
  const [sy] = startIso.split('-');
  const [ey] = endIso.split('-');
  if (sy === ey) {
    return `${formatShortDateID(startIso)} — ${formatDateID(endIso)}`;
  }
  return `${formatDateID(startIso)} — ${formatDateID(endIso)}`;
}

export function getMonthKeyLabel(isoDate: string): { key: string; label: string } {
  const [y, m] = isoDate.split('-').map(Number);
  const monthIdx = Math.max(0, Math.min(11, (m || 1) - 1));
  return {
    key: `${y}-${String(monthIdx + 1).padStart(2, '0')}`,
    label: MONTHS_ID[monthIdx] ?? 'Des',
  };
}

export function generateNextCodes(existing: RentalTransaction[]): {
  bookingCode: string;
  paymentCode: string;
} {
  let maxBookingNum = 8492014;
  let maxPayNum = 30192;

  for (const trx of existing) {
    const bMatch = /^RR-(\d+)$/.exec(trx.bookingCode);
    if (bMatch) {
      const n = Number(bMatch[1]);
      if (n > maxBookingNum) maxBookingNum = n;
    }
    const pMatch = /^PAY-(\d+)$/.exec(trx.paymentCode);
    if (pMatch) {
      const n = Number(pMatch[1]);
      if (n > maxPayNum) maxPayNum = n;
    }
  }

  return {
    bookingCode: `RR-${maxBookingNum + 1}`,
    paymentCode: `PAY-${maxPayNum + 1}`,
  };
}

export function formatTimeNow(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export const TODAY_ISO = '2026-12-06';
