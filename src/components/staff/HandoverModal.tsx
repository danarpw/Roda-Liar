import { useState } from 'react';
import { useRentalStore } from '../../store/useRentalStore';
import { FuelLevel, HandoverCondition, RentalTransaction } from '../../types/rental';
import { formatDateRangeID, formatIDR, formatKm, TODAY_ISO } from '../../utils/rentalCalc';
import { StatusBadge } from '../shared/StatusBadge';

interface HandoverModalProps {
  transaction: RentalTransaction;
  officerRole: 'Admin Rental' | 'Petugas Rental';
  onClose: () => void;
}

export function HandoverModal({
  transaction,
  officerRole,
  onClose,
}: HandoverModalProps) {
  const { motors, processHandover } = useRentalStore();
  const motor = motors.find((m) => m.id === transaction.motorId);
  const minKm = motor?.odometerKm ?? 0;

  const [date, setDate] = useState(TODAY_ISO);
  const [odometerKm, setOdometerKm] = useState(String(minKm));
  const [fuelLevel, setFuelLevel] = useState<FuelLevel>('Penuh');
  const [physicalCondition, setPhysicalCondition] =
    useState<HandoverCondition>('Baik / Mulus');
  const [notes, setNotes] = useState(
    'Bodi mulus, lampu dan rem berfungsi baik, 2 helm dan STNK diserahkan.'
  );
  const [errorText, setErrorText] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedKm = Number(odometerKm);
    if (!Number.isFinite(parsedKm) || parsedKm < 0) {
      setErrorText('Masukkan angka odometer awal yang valid.');
      return;
    }

    const res = processHandover({
      transactionId: transaction.id,
      date,
      odometerKm: parsedKm,
      fuelLevel,
      physicalCondition,
      notes,
      officerRole,
    });

    if (!res.ok) {
      setErrorText(res.reason || 'Gagal mencatat penyerahan.');
      return;
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-on-canvas/40 p-4 overflow-y-auto">
      <div className="w-full max-w-xl rounded-[24px] border border-line bg-surface p-6 sm:p-8 shadow-[0_12px_40px_rgba(24,24,24,0.14)] my-auto">
        <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
          <div>
            <span className="text-xs font-bold text-ink-soft">
              Catat Penyerahan Motor · {officerRole}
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

        {/* Summary with Financial Context */}
        <div className="mt-4 rounded-2xl border border-line bg-canvas p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <span className="block text-ink-soft">Pelanggan & telepon</span>
            <span className="font-bold text-on-surface text-sm">
              {transaction.customerName}
            </span>
            <span className="block tabular-nums text-ink-soft">
              {transaction.customerPhone}
            </span>
          </div>
          <div>
            <span className="block text-ink-soft">Periode & biaya sewa</span>
            <span className="tabular-nums font-bold text-on-surface text-sm">
              {formatIDR(transaction.baseTotal)} ({transaction.paymentMethod})
            </span>
            <span className="block tabular-nums text-ink-soft">
              {formatDateRangeID(transaction.startDate, transaction.endDate)}
            </span>
          </div>
          <div className="sm:col-span-2 flex items-center justify-between pt-2 border-t border-line">
            <span className="text-ink-soft tabular-nums">
              Nopol: <strong>{transaction.motorPlate}</strong> · Odometer tercatat:{' '}
              <strong>{formatKm(minKm)}</strong>
            </span>
            <StatusBadge status={transaction.paymentStatus} compact />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="handoverDate" className="text-xs font-bold text-on-surface">
                Tanggal penyerahan
              </label>
              <input
                id="handoverDate"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="tabular-nums h-11 rounded-xl border border-line bg-surface px-3.5 text-sm text-on-surface focus:border-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="handoverKm" className="text-xs font-bold text-on-surface">
                Kilometer awal (km)
              </label>
              <input
                id="handoverKm"
                type="number"
                required
                min={minKm}
                value={odometerKm}
                onChange={(e) => setOdometerKm(e.target.value)}
                className="tabular-nums h-11 rounded-xl border border-line bg-surface px-3.5 text-sm text-on-surface focus:border-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="handoverFuel" className="text-xs font-bold text-on-surface">
                Kondisi bahan bakar
              </label>
              <select
                id="handoverFuel"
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
              <label htmlFor="handoverCond" className="text-xs font-bold text-on-surface">
                Kondisi fisik motor
              </label>
              <select
                id="handoverCond"
                value={physicalCondition}
                onChange={(e) => setPhysicalCondition(e.target.value as HandoverCondition)}
                className="h-11 rounded-xl border border-line bg-surface px-3.5 text-sm text-on-surface focus:border-primary focus:outline-none"
              >
                <option value="Baik / Mulus">Baik / Mulus</option>
                <option value="Ada Goresan Ringan">Ada Goresan Ringan</option>
                <option value="Perlu Catatan Khusus">Perlu Catatan Khusus</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label htmlFor="handoverNotes" className="text-xs font-bold text-on-surface">
                Catatan kondisi & kelengkapan kendaraan
              </label>
              <textarea
                id="handoverNotes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Catat kondisi bodi, lampu, ban, atau kelengkapan helm/STNK"
                className="rounded-xl border border-line bg-surface p-3 text-sm text-on-surface placeholder:text-muted focus:border-primary focus:outline-none"
              />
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
              Simpan Penyerahan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
