import { useMemo, useState } from 'react';
import { useRentalStore } from '../../store/useRentalStore';
import { OrderStatus } from '../../types/rental';
import { formatDateRangeID, formatIDR } from '../../utils/rentalCalc';
import { StatusBadge } from '../shared/StatusBadge';

interface CustomerOrdersViewProps {
  onBrowseCatalog: () => void;
}

const ORDER_FILTERS: Array<'Semua' | OrderStatus> = [
  'Semua',
  'Menunggu Verifikasi',
  'Diverifikasi',
  'Berjalan',
  'Selesai',
  'Ditolak',
];

export function CustomerOrdersView({ onBrowseCatalog }: CustomerOrdersViewProps) {
  const { transactions } = useRentalStore();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Semua' | OrderStatus>('Semua');

  const visibleOrders = useMemo(() => {
    const q = query.trim().toLowerCase();
    return transactions.filter((trx) => {
      const matchStatus = statusFilter === 'Semua' || trx.status === statusFilter;
      const matchText =
        !q ||
        trx.bookingCode.toLowerCase().includes(q) ||
        trx.customerName.toLowerCase().includes(q) ||
        trx.motorName.toLowerCase().includes(q);
      return matchStatus && matchText;
    });
  }, [transactions, query, statusFilter]);

  const getNextStepCopy = (status: OrderStatus, verifier?: string) => {
    if (status === 'Menunggu Verifikasi') {
      return 'Tunggu pemeriksaan identitas dan pembayaran dari Admin Rental atau Petugas Rental.';
    }
    if (status === 'Diverifikasi') {
      return `Terverifikasi${
        verifier ? ` oleh ${verifier}` : ''
      }. Silakan datang ke garasi Agung Motor sesuai tanggal mulai untuk serah terima unit.`;
    }
    if (status === 'Berjalan') {
      return 'Unit sedang dalam masa sewa. Pastikan mengembalikan tepat waktu untuk menghindari denda otomatis harian.';
    }
    if (status === 'Selesai') {
      return 'Penyewaan dan pemeriksaan pengembalian unit telah selesai dicatat.';
    }
    return 'Pengajuan ditolak. Periksa catatan verifikasi atau ajukan pemesanan baru dengan data yang valid.';
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold tracking-wide text-ink-soft">
            Riwayat penyewaan pelanggan
          </span>
          <h1 className="mt-1 text-[28px] leading-[32px] sm:text-[34px] sm:leading-[40px] font-extrabold tracking-tight text-on-canvas">
            Pesanan Saya
          </h1>
          <p className="mt-1 text-sm text-ink-soft max-w-xl">
            Pantau status pengajuan penyewaan motor tanpa login. Pesanan baru berstatus
            Menunggu Verifikasi hingga diperiksa staf.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <span className="material-symbols-outlined pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[20px] text-muted">
            search
          </span>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari kode RR- atau nama..."
            className="h-11 w-full rounded-xl border border-line bg-surface pl-10 pr-4 text-sm text-on-surface placeholder:text-muted focus:border-primary focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {ORDER_FILTERS.map((st) => {
          const active = statusFilter === st;
          return (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`min-h-[40px] rounded-full px-4 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-primary text-on-primary'
                  : 'border border-line bg-surface text-on-surface hover:bg-surface-muted'
              }`}
            >
              {st}
            </button>
          );
        })}
      </div>

      {visibleOrders.length === 0 ? (
        <div className="rounded-[24px] border border-line bg-surface p-10 text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-[36px] text-muted">
            receipt_long
          </span>
          <h2 className="text-lg font-bold text-on-surface">Belum ada pesanan cocok</h2>
          <p className="text-sm text-ink-soft max-w-md">
            Pengajuan penyewaan motor yang kamu kirim akan tampil di halaman ini.
          </p>
          <button
            type="button"
            onClick={onBrowseCatalog}
            className="mt-2 inline-flex min-h-[44px] items-center rounded-2xl bg-primary px-6 py-2.5 text-sm font-bold text-on-primary hover:bg-on-canvas/85 transition-colors cursor-pointer"
          >
            Cari Motor
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {visibleOrders.map((order) => (
            <article
              key={order.id}
              className="rounded-[22px] border border-line bg-surface p-6 flex flex-col gap-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="tabular-nums text-sm font-extrabold text-on-surface">
                    Kode Pemesanan {order.bookingCode}
                  </span>
                  <span className="text-xs text-ink-soft tabular-nums">
                    {order.paymentCode} · {order.customerName}
                  </span>
                </div>
                <StatusBadge status={order.status} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="block text-xs text-ink-soft">Unit motor</span>
                  <span className="font-bold text-on-surface">{order.motorName}</span>
                  <span className="block text-xs text-ink-soft tabular-nums">
                    {order.motorPlate} · {order.motorCc} cc
                  </span>
                </div>

                <div>
                  <span className="block text-xs text-ink-soft">Periode sewa</span>
                  <span className="tabular-nums font-semibold text-on-surface">
                    {formatDateRangeID(order.startDate, order.endDate)}
                  </span>
                  <span className="block text-xs text-ink-soft tabular-nums">
                    {order.durationDays} hari · {order.paymentMethod}
                  </span>
                </div>

                <div>
                  <span className="block text-xs text-ink-soft">Biaya sewa</span>
                  <span className="tabular-nums font-semibold text-on-surface">
                    {formatIDR(order.baseTotal)}
                  </span>
                  <span className="block text-xs text-ink-soft tabular-nums">
                    {formatIDR(order.dailyRate)} / hari
                  </span>
                </div>

                <div>
                  <span className="block text-xs text-ink-soft">
                    {order.penaltyAmount > 0 ? 'Total akhir (+ denda)' : 'Total tagihan'}
                  </span>
                  <span className="tabular-nums text-base font-extrabold text-on-surface">
                    {formatIDR(order.finalTotal)}
                  </span>
                  {order.penaltyAmount > 0 && (
                    <span className="block text-xs font-semibold text-on-danger-surface tabular-nums">
                      Termasuk denda otomatis {order.lateDays} hari (
                      {formatIDR(order.penaltyAmount)})
                    </span>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-line bg-canvas px-4 py-3 text-xs text-ink-soft flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span>
                  <strong className="text-on-surface">Langkah berikutnya:</strong>{' '}
                  {getNextStepCopy(order.status, order.verifiedByRole)}
                </span>
                {order.verificationNotes && (
                  <span className="text-on-surface font-medium">
                    Catatan staf: {order.verificationNotes}
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
