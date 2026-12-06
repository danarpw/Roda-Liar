import { useState } from 'react';
import { useRentalStore } from '../../store/useRentalStore';
import { MotorUnit, PaymentMethod, RentalTransaction } from '../../types/rental';
import { calculateDays, formatDateRangeID, formatIDR } from '../../utils/rentalCalc';
import { MotorVisual } from '../shared/MotorVisual';
import { StatusBadge } from '../shared/StatusBadge';

interface BookingFormViewProps {
  motor: MotorUnit;
  startDate: string;
  endDate: string;
  onChangeDates: (start: string, end: string) => void;
  onViewOrders: () => void;
}

export function BookingFormView({
  motor,
  startDate,
  endDate,
  onChangeDates,
  onViewOrders,
}: BookingFormViewProps) {
  const { createBooking, showToast } = useRentalStore();
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerIdentity, setCustomerIdentity] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Transfer Bank');
  const [customerNotes, setCustomerNotes] = useState('');
  const [submittedOrder, setSubmittedOrder] = useState<RentalTransaction | null>(null);

  const days = calculateDays(startDate, endDate);
  const totalEstimate = days * motor.dailyRate;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim() || !customerIdentity.trim()) {
      showToast('Lengkapi nama, nomor telepon, dan nomor identitas.');
      return;
    }

    const created = createBooking({
      motorId: motor.id,
      customerName,
      customerPhone,
      customerIdentity,
      customerNotes,
      startDate,
      endDate,
      paymentMethod,
    });

    if (created) {
      setSubmittedOrder(created);
      showToast(`Pengajuan ${created.bookingCode} dikirim (Menunggu Verifikasi).`);
    }
  };

  const summaryCard = (
    <aside className="rounded-[22px] border border-line bg-surface p-6 flex flex-col gap-4">
      <h2 className="text-sm font-bold text-on-surface">Ringkasan motor</h2>
      <div className="flex items-center gap-4">
        <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-line bg-surface-muted">
          <MotorVisual
            imageUrl={motor.imageUrl}
            alt={motor.imageAlt}
            category={motor.category}
          />
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-ink-soft">
            {motor.category} · {motor.plateNumber}
          </span>
          <h3 className="text-base font-bold text-on-surface">{motor.name}</h3>
          <span className="text-xs text-ink-soft tabular-nums">
            {motor.cc} cc · {motor.transmission}
          </span>
        </div>
      </div>

      <div className="border-t border-line pt-4 flex flex-col gap-2 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-ink-soft">Harga sewa / hari</span>
          <span className="tabular-nums font-bold text-on-surface">
            {formatIDR(motor.dailyRate)} / hari
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-ink-soft">Durasi sewa</span>
          <span className="tabular-nums font-semibold text-on-surface">{days} hari</span>
        </div>
        <div className="flex items-center justify-between border-t border-line pt-2">
          <span className="font-bold text-on-surface">Estimasi total</span>
          <span className="tabular-nums text-lg font-extrabold text-on-surface">
            {formatIDR(totalEstimate)}
          </span>
        </div>
      </div>
    </aside>
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <span className="text-xs font-bold tracking-wide text-ink-soft">
          Pengajuan sewa
        </span>
        <h1 className="mt-1 text-[28px] leading-[32px] sm:text-[34px] sm:leading-[40px] font-extrabold tracking-tight text-on-canvas">
          Form Pemesanan
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Mobile Summary Above Form */}
        <div className="lg:hidden">{summaryCard}</div>

        {/* Main Form or Confirmation */}
        <div className="lg:col-span-7">
          {submittedOrder ? (
            <div className="rounded-[24px] border border-line bg-surface p-6 sm:p-8 flex flex-col gap-5">
              <div className="flex items-center justify-between gap-3">
                <StatusBadge status={submittedOrder.status} />
                <span className="tabular-nums text-xs font-semibold text-ink-soft">
                  {submittedOrder.createdAt}
                </span>
              </div>

              <div>
                <h2 className="text-2xl font-extrabold text-on-surface">
                  Pengajuan pemesanan diterima
                </h2>
                <p className="mt-1 text-sm text-ink-soft">
                  Pesanan Anda masuk ke antrean verifikasi Admin Rental dan Petugas Rental.
                </p>
              </div>

              <div className="rounded-2xl border border-line bg-canvas p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="block text-xs text-ink-soft">Kode pemesanan</span>
                  <span className="tabular-nums text-base font-extrabold text-on-surface">
                    {submittedOrder.bookingCode}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-ink-soft">Kode pembayaran</span>
                  <span className="tabular-nums text-base font-bold text-on-surface">
                    {submittedOrder.paymentCode}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-ink-soft">Periode sewa</span>
                  <span className="tabular-nums font-semibold text-on-surface">
                    {formatDateRangeID(submittedOrder.startDate, submittedOrder.endDate)}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-ink-soft">Total biaya sewa</span>
                  <span className="tabular-nums font-extrabold text-on-surface">
                    {formatIDR(submittedOrder.baseTotal)} ({submittedOrder.paymentMethod})
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onViewOrders}
                className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center rounded-2xl bg-primary px-6 py-3 text-sm font-bold text-on-primary hover:bg-on-canvas/85 transition-colors cursor-pointer"
              >
                Lihat Pesanan Saya
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="rounded-[24px] border border-line bg-surface p-6 sm:p-8 flex flex-col gap-6"
            >
              <h2 className="text-lg font-bold text-on-surface">Data penyewa</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label htmlFor="custName" className="text-xs font-bold text-on-surface">
                    Nama pelanggan*
                  </label>
                  <input
                    id="custName"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nama lengkap sesuai identitas"
                    className="h-11 rounded-xl border border-line bg-surface px-3.5 text-sm text-on-surface placeholder:text-muted focus:border-primary focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="custPhone" className="text-xs font-bold text-on-surface">
                    Nomor telepon*
                  </label>
                  <input
                    id="custPhone"
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="08xxxxxxxxxx"
                    className="tabular-nums h-11 rounded-xl border border-line bg-surface px-3.5 text-sm text-on-surface placeholder:text-muted focus:border-primary focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="custId" className="text-xs font-bold text-on-surface">
                    Nomor identitas*
                  </label>
                  <input
                    id="custId"
                    type="text"
                    required
                    value={customerIdentity}
                    onChange={(e) => setCustomerIdentity(e.target.value)}
                    placeholder="Nomor KTP atau SIM C"
                    className="tabular-nums h-11 rounded-xl border border-line bg-surface px-3.5 text-sm text-on-surface placeholder:text-muted focus:border-primary focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="bookStart" className="text-xs font-bold text-on-surface">
                    Tanggal Mulai*
                  </label>
                  <input
                    id="bookStart"
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => onChangeDates(e.target.value, endDate)}
                    className="tabular-nums h-11 rounded-xl border border-line bg-surface px-3.5 text-sm text-on-surface focus:border-primary focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="bookEnd" className="text-xs font-bold text-on-surface">
                    Tanggal Kembali*
                  </label>
                  <input
                    id="bookEnd"
                    type="date"
                    required
                    value={endDate}
                    min={startDate}
                    onChange={(e) => onChangeDates(startDate, e.target.value)}
                    className="tabular-nums h-11 rounded-xl border border-line bg-surface px-3.5 text-sm text-on-surface focus:border-primary focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label htmlFor="payMethod" className="text-xs font-bold text-on-surface">
                    Metode pembayaran*
                  </label>
                  <select
                    id="payMethod"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    className="h-11 rounded-xl border border-line bg-surface px-3.5 text-sm text-on-surface focus:border-primary focus:outline-none"
                  >
                    <option value="Transfer Bank">Transfer Bank</option>
                    <option value="Tunai di Tempat">Tunai di Tempat</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label htmlFor="custNotes" className="text-xs font-bold text-on-surface">
                    Catatan opsional
                  </label>
                  <textarea
                    id="custNotes"
                    rows={3}
                    value={customerNotes}
                    onChange={(e) => setCustomerNotes(e.target.value)}
                    placeholder="Tambahkan catatan pengambilan atau kebutuhan helm jika ada"
                    className="rounded-xl border border-line bg-surface p-3.5 text-sm text-on-surface placeholder:text-muted focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-line bg-canvas p-4 text-xs leading-relaxed text-ink-soft">
                Pemesanan akan diperiksa oleh Admin Rental atau Petugas Rental. Pesanan
                belum berstatus terkonfirmasi hingga diverifikasi (`Menunggu Verifikasi`).
              </div>

              <button
                type="submit"
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-2xl bg-primary px-6 py-3.5 text-sm font-bold text-on-primary hover:bg-on-canvas/85 transition-colors cursor-pointer"
              >
                Kirim Pemesanan
              </button>
            </form>
          )}
        </div>

        {/* Desktop Persistent Right Summary */}
        <div className="hidden lg:block lg:col-span-5 sticky top-24">{summaryCard}</div>
      </div>
    </div>
  );
}
