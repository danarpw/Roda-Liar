import { useState } from 'react';
import { useRentalStore } from '../../store/useRentalStore';
import { PaymentMethod, PaymentStatus, RentalTransaction } from '../../types/rental';
import { formatDateRangeID, formatIDR } from '../../utils/rentalCalc';
import { StatusBadge } from '../shared/StatusBadge';

interface VerificationModalProps {
  transaction: RentalTransaction;
  verifierRole: 'Admin Rental' | 'Petugas Rental';
  onClose: () => void;
}

export function VerificationModal({
  transaction,
  verifierRole,
  onClose,
}: VerificationModalProps) {
  const { verifyTransaction } = useRentalStore();
  const [orderStatus, setOrderStatus] = useState<
    'Menunggu Verifikasi' | 'Diverifikasi' | 'Ditolak'
  >(
    transaction.status === 'Ditolak'
      ? 'Ditolak'
      : transaction.status === 'Menunggu Verifikasi'
      ? 'Diverifikasi'
      : 'Diverifikasi'
  );
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(
    transaction.paymentStatus === 'Ditolak'
      ? 'Ditolak'
      : transaction.paymentStatus === 'Menunggu Verifikasi'
      ? 'Diverifikasi'
      : transaction.paymentStatus
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    transaction.paymentMethod
  );
  const [notes, setNotes] = useState(
    transaction.verificationNotes || 'Identitas KTP/SIM C dan bukti pembayaran sesuai.'
  );

  const canEditVerification =
    transaction.status === 'Menunggu Verifikasi' ||
    transaction.status === 'Diverifikasi' ||
    transaction.status === 'Ditolak';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditVerification) {
      onClose();
      return;
    }
    verifyTransaction({
      transactionId: transaction.id,
      status: orderStatus,
      paymentStatus,
      paymentMethod,
      verificationNotes: notes,
      verifierRole,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-on-canvas/40 p-4 overflow-y-auto">
      <div className="w-full max-w-2xl rounded-[24px] border border-line bg-surface p-6 sm:p-8 shadow-[0_12px_40px_rgba(24,24,24,0.14)] my-auto">
        <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
          <div>
            <span className="text-xs font-bold text-ink-soft">
              Verifikasi Pemesanan & Pembayaran · {verifierRole}
            </span>
            <h2 className="mt-1 text-xl font-extrabold text-on-surface tabular-nums">
              {transaction.bookingCode} · {transaction.paymentCode}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line text-on-surface hover:bg-surface-muted cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Customer Identity & Financial Reference */}
        <div className="mt-5 rounded-2xl border border-line bg-canvas p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div>
            <span className="block text-xs text-ink-soft">Nama pelanggan</span>
            <span className="font-bold text-on-surface">{transaction.customerName}</span>
          </div>
          <div>
            <span className="block text-xs text-ink-soft">Status saat ini</span>
            <div className="mt-0.5">
              <StatusBadge status={transaction.status} compact />
            </div>
          </div>
          <div>
            <span className="block text-xs text-ink-soft">Nomor telepon</span>
            <span className="tabular-nums font-semibold text-on-surface">
              {transaction.customerPhone}
            </span>
          </div>
          <div>
            <span className="block text-xs text-ink-soft">Nomor identitas (KTP / SIM C)</span>
            <span className="tabular-nums font-semibold text-on-surface">
              {transaction.customerIdentity}
            </span>
          </div>
          <div>
            <span className="block text-xs text-ink-soft">Unit & periode sewa</span>
            <span className="font-semibold text-on-surface">
              {transaction.motorName} ({transaction.motorPlate})
            </span>
            <span className="block text-xs text-ink-soft tabular-nums">
              {formatDateRangeID(transaction.startDate, transaction.endDate)} (
              {transaction.durationDays} hari)
            </span>
          </div>
          <div>
            <span className="block text-xs text-ink-soft">Total biaya sewa</span>
            <span className="tabular-nums text-base font-extrabold text-on-surface">
              {formatIDR(transaction.baseTotal)}
            </span>
            <span className="block text-xs text-ink-soft tabular-nums">
              Tarif: {formatIDR(transaction.dailyRate)} / hari
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-on-surface">Kode pemesanan</label>
              <input
                type="text"
                readOnly
                value={transaction.bookingCode}
                className="tabular-nums h-11 rounded-xl border border-line bg-surface-muted px-3.5 text-sm font-semibold text-ink-soft"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-on-surface">Kode pembayaran</label>
              <input
                type="text"
                readOnly
                value={transaction.paymentCode}
                className="tabular-nums h-11 rounded-xl border border-line bg-surface-muted px-3.5 text-sm font-semibold text-ink-soft"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="verOrderStatus" className="text-xs font-bold text-on-surface">
                Status pemesanan
              </label>
              <select
                id="verOrderStatus"
                disabled={!canEditVerification}
                value={orderStatus}
                onChange={(e) => {
                  const val = e.target.value as
                    | 'Menunggu Verifikasi'
                    | 'Diverifikasi'
                    | 'Ditolak';
                  setOrderStatus(val);
                  if (val === 'Ditolak') setPaymentStatus('Ditolak');
                  if (val === 'Diverifikasi') setPaymentStatus('Diverifikasi');
                }}
                className="h-11 rounded-xl border border-line bg-surface px-3.5 text-sm text-on-surface focus:border-primary focus:outline-none"
              >
                <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
                <option value="Diverifikasi">Diverifikasi</option>
                <option value="Ditolak">Ditolak</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="verPayStatus" className="text-xs font-bold text-on-surface">
                Status pembayaran
              </label>
              <select
                id="verPayStatus"
                disabled={!canEditVerification}
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
                className="h-11 rounded-xl border border-line bg-surface px-3.5 text-sm text-on-surface focus:border-primary focus:outline-none"
              >
                <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
                <option value="Diverifikasi">Diverifikasi</option>
                <option value="Ditolak">Ditolak</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label htmlFor="verMethod" className="text-xs font-bold text-on-surface">
                Metode pembayaran
              </label>
              <select
                id="verMethod"
                disabled={!canEditVerification}
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="h-11 rounded-xl border border-line bg-surface px-3.5 text-sm text-on-surface focus:border-primary focus:outline-none"
              >
                <option value="Transfer Bank">Transfer Bank</option>
                <option value="Tunai di Tempat">Tunai di Tempat</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label htmlFor="verNotes" className="text-xs font-bold text-on-surface">
                Catatan verifikasi
              </label>
              <textarea
                id="verNotes"
                rows={2}
                disabled={!canEditVerification}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Tambahkan catatan pemeriksaan identitas, jadwal, atau alasan penolakan bila ditolak"
                className="rounded-xl border border-line bg-surface p-3 text-sm text-on-surface placeholder:text-muted focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-end gap-3 border-t border-line pt-4">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[44px] items-center justify-center rounded-2xl border border-line bg-surface px-5 py-2 text-xs font-bold text-on-surface hover:bg-surface-muted cursor-pointer"
            >
              {canEditVerification ? 'Batal' : 'Tutup'}
            </button>
            {canEditVerification && (
              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center justify-center rounded-2xl bg-primary px-6 py-2 text-xs font-bold text-on-primary hover:bg-on-canvas/85 cursor-pointer"
              >
                Simpan Verifikasi
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
