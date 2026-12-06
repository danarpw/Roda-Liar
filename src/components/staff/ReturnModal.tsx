import { useState } from 'react';
import { useRentalStore } from '../../store/useRentalStore';
import { FuelLevel, RentalTransaction, ReturnCondition } from '../../types/rental';
import {
  calculateLatePenalty,
  formatDateID,
  formatIDR,
  formatKm,
  TODAY_ISO,
} from '../../utils/rentalCalc';
import { StatusBadge } from '../shared/StatusBadge';

interface ReturnModalProps {
  transaction: RentalTransaction;
  officerRole: 'Admin Rental' | 'Petugas Rental';
  onClose: () => void;
}

export function ReturnModal({ transaction, officerRole, onClose }: ReturnModalProps) {
  const { processReturn } = useRentalStore();
  const initialKm = transaction.handover?.odometerKm ?? 0;

  const [actualReturnDate, setActualReturnDate] = useState(TODAY_ISO);
  const [odometerKm, setOdometerKm] = useState(String(initialKm + 180));
  const [fuelLevel, setFuelLevel] = useState<FuelLevel>('Penuh');
  const [physicalCondition, setPhysicalCondition] = useState<ReturnCondition>(
    'Baik / Sesuai Kondisi Awal'
  );
  const [notes, setNotes] = useState(
    'Unit kembali lengkap dengan 2 helm dan STNK tanpa kerusakan baru.'
  );
  const [errorText, setErrorText] = useState<string | null>(null);

  const penalty = calculateLatePenalty(
    transaction.endDate,
    actualReturnDate,
    transaction.dailyRate
  );
  const finalTotal = transaction.baseTotal + penalty.penaltyAmount;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedKm = Number(odometerKm);
    if (!Number.isFinite(parsedKm) || parsedKm < initialKm) {
      setErrorText(
        `Kilometer akhir harus lebih besar atau sama dengan kilometer awal (${formatKm(
          initialKm
        )}).`
      );
      return;
    }

    const res = processReturn({
      transactionId: transaction.id,
      actualReturnDate,
      odometerKm: parsedKm,
      fuelLevel,
      physicalCondition,
      notes,
      officerRole,
    });

    if (!res.ok) {
      setErrorText(res.reason || 'Gagal mencatat pengembalian.');
      return;
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-on-canvas/40 p-4 overflow-y-auto">
      <div className="w-full max-w-2xl rounded-[24px] border border-line bg-surface p-6 sm:p-8 shadow-[0_12px_40px_rgba(24,24,24,0.14)] my-auto">
        <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
          <div>
            <span className="text-xs font-bold text-ink-soft">
              Catat Pengembalian Motor · {officerRole}
            </span>
            <h2 className="mt-1 text-xl font-extrabold text-on-surface tabular-nums">
              {transaction.bookingCode} · {transaction.motorName}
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

        {/* Comparison & Financial Summary */}
        <div className="mt-4 rounded-2xl border border-line bg-canvas p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div>
            <span className="block text-ink-soft">Pelanggan</span>
            <span className="font-bold text-on-surface text-sm">
              {transaction.customerName}
            </span>
          </div>
          <div>
            <span className="block text-ink-soft">Kilometer awal</span>
            <span className="tabular-nums font-bold text-on-surface text-sm">
              {formatKm(initialKm)}
            </span>
          </div>
          <div>
            <span className="block text-ink-soft">Batas kembali</span>
            <span className="tabular-nums font-bold text-on-surface text-sm">
              {formatDateID(transaction.endDate)}
            </span>
          </div>
          <div>
            <span className="block text-ink-soft">Sewa dasar</span>
            <span className="tabular-nums font-bold text-on-surface text-sm">
              {formatIDR(transaction.baseTotal)}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="retDate" className="text-xs font-bold text-on-surface">
                Tanggal kembali aktual
              </label>
              <input
                id="retDate"
                type="date"
                required
                value={actualReturnDate}
                onChange={(e) => setActualReturnDate(e.target.value)}
                className="tabular-nums h-11 rounded-xl border border-line bg-surface px-3.5 text-sm text-on-surface focus:border-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="retKm" className="text-xs font-bold text-on-surface">
                Kilometer akhir (km)
              </label>
              <input
                id="retKm"
                type="number"
                required
                min={initialKm}
                value={odometerKm}
                onChange={(e) => setOdometerKm(e.target.value)}
                className="tabular-nums h-11 rounded-xl border border-line bg-surface px-3.5 text-sm text-on-surface focus:border-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="retFuel" className="text-xs font-bold text-on-surface">
                Kondisi bahan bakar
              </label>
              <select
                id="retFuel"
                value={fuelLevel}
                onChange={(e) => setFuelLevel(e.target.value as FuelLevel)}
                className="h-11 rounded-xl border border-line bg-surface px-3.5 text-sm text-on-surface focus:border-primary focus:outline-none"
              >
                <option value="Penuh">Penuh</option>
                <option value="3/4 Tangki">3/4 Tangki</option>
                <option value="1/2 Tangki">1/2 Tangki</option>
                <option value="1/4 Tangki">1/4 Tangki</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="retCond" className="text-xs font-bold text-on-surface">
                Kondisi fisik akhir
              </label>
              <select
                id="retCond"
                value={physicalCondition}
                onChange={(e) => setPhysicalCondition(e.target.value as ReturnCondition)}
                className="h-11 rounded-xl border border-line bg-surface px-3.5 text-sm text-on-surface focus:border-primary focus:outline-none"
              >
                <option value="Baik / Sesuai Kondisi Awal">
                  Baik / Sesuai Kondisi Awal
                </option>
                <option value="Ada Kerusakan Baru">Ada Kerusakan Baru</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label htmlFor="retNotes" className="text-xs font-bold text-on-surface">
                Catatan pengembalian
              </label>
              <textarea
                id="retNotes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Catat kondisi motor saat kembali atau keterangan tambahan bila ada"
                className="rounded-xl border border-line bg-surface p-3 text-sm text-on-surface placeholder:text-muted focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          {/* Automatic Late Penalty Calculator Box */}
          <div className="rounded-2xl border border-line bg-canvas p-4 flex flex-col gap-2.5 text-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-on-surface">
                Kalkulasi denda keterlambatan otomatis
              </span>
              <StatusBadge
                status={penalty.isLate ? 'Terlambat' : 'Tepat Waktu'}
                compact
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-xs">
              <div>
                <span className="block text-ink-soft">Keterlambatan</span>
                <span className="tabular-nums font-bold text-on-surface">
                  {penalty.lateDays} hari
                </span>
              </div>
              <div>
                <span className="block text-ink-soft">Denda otomatis</span>
                <span
                  className={`tabular-nums font-bold ${
                    penalty.isLate ? 'text-on-danger-surface' : 'text-on-success-surface'
                  }`}
                >
                  {penalty.isLate
                    ? `${penalty.lateDays} × ${formatIDR(penalty.penaltyPerDay)} = ${formatIDR(
                        penalty.penaltyAmount
                      )}`
                    : 'Rp 0'}
                </span>
              </div>
              <div>
                <span className="block text-ink-soft">Total tagihan akhir</span>
                <span className="tabular-nums text-base font-extrabold text-on-surface">
                  {formatIDR(finalTotal)}
                </span>
              </div>
            </div>
          </div>

          {errorText && (
            <div className="rounded-xl border border-danger/20 bg-danger-surface px-4 py-2.5 text-xs font-semibold text-on-danger-surface">
              {errorText}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-line pt-4">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[44px] items-center justify-center rounded-2xl border border-line bg-surface px-5 py-2 text-xs font-bold text-on-surface hover:bg-surface-muted cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center justify-center rounded-2xl bg-primary px-6 py-2 text-xs font-bold text-on-primary hover:bg-on-canvas/85 cursor-pointer"
            >
              Simpan Pengembalian
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
