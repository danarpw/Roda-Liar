import { MotorStatus, OrderStatus, PaymentStatus } from '../../types/rental';

type BadgeVariant =
  | OrderStatus
  | PaymentStatus
  | MotorStatus
  | 'Tepat Waktu'
  | 'Terlambat';

interface StatusBadgeProps {
  status: BadgeVariant;
  compact?: boolean;
}

export function StatusBadge({ status, compact = false }: StatusBadgeProps) {
  let tone = 'bg-surface-muted text-on-surface border border-line';

  if (
    status === 'Tersedia' ||
    status === 'Diverifikasi' ||
    status === 'Selesai' ||
    status === 'Tepat Waktu'
  ) {
    tone = 'bg-success-surface text-on-success-surface border border-success/20';
  } else if (
    status === 'Menunggu Verifikasi' ||
    status === 'Berjalan' ||
    status === 'Disewa'
  ) {
    tone = 'bg-warning-surface text-on-warning-surface border border-warning/20';
  } else if (
    status === 'Ditolak' ||
    status === 'Perawatan' ||
    status === 'Terlambat'
  ) {
    tone = 'bg-danger-surface text-on-danger-surface border border-danger/20';
  }

  return (
    <span
      className={`inline-flex items-center whitespace-nowrap shrink-0 rounded-full font-bold tracking-wide ${
        compact ? 'px-2.5 py-0.5 text-[11px] leading-4' : 'px-3 py-1 text-xs leading-4'
      } ${tone}`}
    >
      {status}
    </span>
  );
}
