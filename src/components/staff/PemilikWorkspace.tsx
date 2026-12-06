import { useMemo, useState } from 'react';
import { useRentalStore } from '../../store/useRentalStore';
import { MotorCategory, PaymentMethod } from '../../types/rental';
import {
  formatDateID,
  formatDateRangeID,
  formatIDR,
  getMonthKeyLabel,
} from '../../utils/rentalCalc';
import { StatusBadge } from '../shared/StatusBadge';
import { StaffNavItem, StaffShell } from './StaffShell';

type PemilikView = 'dashboard' | 'pendapatan' | 'performa';

interface PemilikWorkspaceProps {
  onLogout: () => void;
  onSwitchPublic: () => void;
}

const PEMILIK_NAV: StaffNavItem[] = [
  { id: 'dashboard', label: 'Dashboard', mobileLabel: 'Ringkasan', icon: 'dashboard' },
  {
    id: 'pendapatan',
    label: 'Laporan Pendapatan',
    mobileLabel: 'Laporan',
    icon: 'bar_chart',
  },
  {
    id: 'performa',
    label: 'Performa Armada',
    mobileLabel: 'Performa',
    icon: 'two_wheeler',
  },
];

const VIEW_TITLES: Record<PemilikView, string> = {
  dashboard: 'Ringkasan Eksekutif',
  pendapatan: 'Filter & Laporan Pendapatan',
  performa: 'Performa Armada & Usaha',
};

const REPORT_MONTHS = [
  { key: '2026-07', label: 'Jul' },
  { key: '2026-08', label: 'Agu' },
  { key: '2026-09', label: 'Sep' },
  { key: '2026-10', label: 'Okt' },
  { key: '2026-11', label: 'Nov' },
  { key: '2026-12', label: 'Des' },
];

export function PemilikWorkspace({ onLogout, onSwitchPublic }: PemilikWorkspaceProps) {
  const { motors, transactions, showToast } = useRentalStore();
  const [activeView, setActiveView] = useState<PemilikView>('dashboard');

  const [filterStart, setFilterStart] = useState('2026-07-01');
  const [filterEnd, setFilterEnd] = useState('2026-12-31');
  const [filterCategory, setFilterCategory] = useState<'Semua' | MotorCategory>('Semua');
  const [filterMethod, setFilterMethod] = useState<'Semua' | PaymentMethod>('Semua');
  const [ownerNote, setOwnerNote] = useState(
    'Evaluasi utilisasi armada dan ketepatan pengembalian selama semester berjalan.'
  );

  const metrics = useMemo(() => {
    const verifiedValid = transactions.filter(
      (t) => t.paymentStatus === 'Diverifikasi' && t.status !== 'Ditolak'
    );
    const completed = transactions.filter((t) => t.status === 'Selesai');
    const totalRevenue = verifiedValid.reduce((s, t) => s + t.finalTotal, 0);
    const totalPenalties = verifiedValid.reduce((s, t) => s + t.penaltyAmount, 0);

    const activeMotors = motors.filter((m) => m.status === 'Disewa').length;
    const maintenanceMotors = motors.filter((m) => m.status === 'Perawatan').length;
    const availableMotors = motors.filter((m) => m.status === 'Tersedia').length;

    const categories: MotorCategory[] = ['Matic', 'Manual', 'Sport'];
    const byCategory = categories.map((cat) => {
      const list = verifiedValid.filter((t) => t.motorCategory === cat);
      return {
        category: cat,
        count: list.length,
        revenue: list.reduce((s, t) => s + t.finalTotal, 0),
      };
    });

    const monthlySeries = REPORT_MONTHS.map((m) => {
      const monthTrx = transactions.filter((t) => {
        if (t.status === 'Ditolak') return false;
        return getMonthKeyLabel(t.startDate).key === m.key;
      });
      const monthRevenue = monthTrx
        .filter((t) => t.paymentStatus === 'Diverifikasi')
        .reduce((s, t) => s + t.finalTotal, 0);
      return {
        ...m,
        count: monthTrx.length,
        revenue: monthRevenue,
      };
    });

    const totalSixMonthRentals = monthlySeries.reduce((s, m) => s + m.count, 0);
    const totalSixMonthRevenue = monthlySeries.reduce((s, m) => s + m.revenue, 0);

    const motorPerformance = motors
      .map((motor) => {
        const count = transactions.filter(
          (t) => t.motorId === motor.id && t.status !== 'Ditolak'
        ).length;
        const revenue = transactions
          .filter(
            (t) =>
              t.motorId === motor.id &&
              t.paymentStatus === 'Diverifikasi' &&
              t.status !== 'Ditolak'
          )
          .reduce((s, t) => s + t.finalTotal, 0);
        return { motor, count, revenue };
      })
      .sort((a, b) => b.count - a.count);

    const statusCounts = [
      {
        label: 'Selesai',
        count: transactions.filter((t) => t.status === 'Selesai').length,
      },
      {
        label: 'Berjalan',
        count: transactions.filter((t) => t.status === 'Berjalan').length,
      },
      {
        label: 'Diverifikasi',
        count: transactions.filter((t) => t.status === 'Diverifikasi').length,
      },
      {
        label: 'Menunggu Verifikasi',
        count: transactions.filter((t) => t.status === 'Menunggu Verifikasi').length,
      },
      {
        label: 'Ditolak',
        count: transactions.filter((t) => t.status === 'Ditolak').length,
      },
    ];
    const totalTrxCount = Math.max(1, transactions.length);

    return {
      verifiedValid,
      completed,
      totalRevenue,
      totalPenalties,
      activeMotors,
      maintenanceMotors,
      availableMotors,
      byCategory,
      monthlySeries,
      totalSixMonthRentals,
      totalSixMonthRevenue,
      motorPerformance,
      statusCounts,
      totalTrxCount,
    };
  }, [motors, transactions]);

  const filteredReportRows = useMemo(() => {
    return metrics.verifiedValid.filter((trx) => {
      const inDate = trx.startDate >= filterStart && trx.startDate <= filterEnd;
      const matchCat =
        filterCategory === 'Semua' || trx.motorCategory === filterCategory;
      const matchMethod =
        filterMethod === 'Semua' || trx.paymentMethod === filterMethod;
      return inDate && matchCat && matchMethod;
    });
  }, [metrics.verifiedValid, filterStart, filterEnd, filterCategory, filterMethod]);

  const filteredRevenueSum = useMemo(
    () => filteredReportRows.reduce((s, t) => s + t.finalTotal, 0),
    [filteredReportRows]
  );

  const maxMonthlyCount = Math.max(1, ...metrics.monthlySeries.map((m) => m.count));
  const maxMonthlyRev = Math.max(1, ...metrics.monthlySeries.map((m) => m.revenue));

  return (
    <StaffShell
      roleLabel="Pemilik Rental"
      roleIcon="analytics"
      panelKicker="Laporan & Performa (Read-Only) · Pemilik Rental"
      pageTitle={VIEW_TITLES[activeView]}
      navItems={PEMILIK_NAV}
      activeNav={activeView}
      onSelectNav={(id) => setActiveView(id as PemilikView)}
      onLogout={onLogout}
      onSwitchPublic={onSwitchPublic}
    >
      {/* DASHBOARD */}
      {activeView === 'dashboard' && (
        <div className="flex flex-col gap-8">
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-[20px] border border-line bg-surface p-5">
              <span className="text-xs font-semibold text-ink-soft">
                Pendapatan terverifikasi
              </span>
              <p className="mt-2 tabular-nums text-2xl sm:text-3xl font-extrabold text-on-surface">
                {formatIDR(metrics.totalRevenue)}
              </p>
              <span className="mt-1 block text-xs text-ink-soft tabular-nums">
                Termasuk denda otomatis {formatIDR(metrics.totalPenalties)}
              </span>
            </div>

            <div className="rounded-[20px] border border-line bg-surface p-5">
              <span className="text-xs font-semibold text-ink-soft">
                Total transaksi selesai
              </span>
              <p className="mt-2 tabular-nums text-3xl font-extrabold text-on-surface">
                {metrics.completed.length}
              </p>
              <span className="mt-1 block text-xs text-ink-soft">
                Dari {transactions.length} pengajuan tercatat
              </span>
            </div>

            <div className="rounded-[20px] border border-line bg-surface p-5">
              <span className="text-xs font-semibold text-ink-soft">
                Motor aktif disewa
              </span>
              <p className="mt-2 tabular-nums text-3xl font-extrabold text-on-surface">
                {metrics.activeMotors} / {motors.length}
              </p>
              <span className="mt-1 block text-xs text-ink-soft">
                Unit sedang beroperasi
              </span>
            </div>

            <div className="rounded-[20px] border border-line bg-surface p-5">
              <span className="text-xs font-semibold text-ink-soft">
                Unit dalam perawatan
              </span>
              <p className="mt-2 tabular-nums text-3xl font-extrabold text-on-surface">
                {metrics.maintenanceMotors}
              </p>
              <span className="mt-1 block text-xs text-ink-soft">Servis berkala</span>
            </div>
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 rounded-[22px] border border-line bg-surface p-6">
              <h2 className="text-base font-bold text-on-surface mb-4">
                Ringkasan transaksi terverifikasi per kategori
              </h2>
              <div className="divide-y divide-line">
                {metrics.byCategory.map((item) => (
                  <div
                    key={item.category}
                    className="flex items-center justify-between py-4 first:pt-0 last:pb-0"
                  >
                    <div>
                      <span className="block text-sm font-bold text-on-surface">
                        {item.category}
                      </span>
                      <span className="block text-xs text-ink-soft tabular-nums">
                        {item.count} transaksi terverifikasi
                      </span>
                    </div>
                    <span className="tabular-nums text-base font-extrabold text-on-surface">
                      {formatIDR(item.revenue)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-[22px] border border-line bg-surface p-6 flex flex-col justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-on-surface">
                  Catatan laporan terpadu
                </h2>
                <p className="mt-2 text-sm text-ink-soft leading-relaxed">
                  Seluruh angka pendapatan, status armada, dan frekuensi sewa dihitung
                  langsung secara real-time dari transaksi yang telah diverifikasi Admin
                  Rental atau Petugas Rental (termasuk denda keterlambatan otomatis).
                </p>
              </div>
              <div className="rounded-xl border border-line bg-canvas px-4 py-3 text-xs text-ink-soft">
                Akses peran Pemilik bersifat <strong>hanya-baca (read-only)</strong> tanpa
                tombol edit operasional.
              </div>
            </div>
          </section>
        </div>
      )}

      {/* LAPORAN PENDAPATAN & FILTER */}
      {activeView === 'pendapatan' && (
        <div className="flex flex-col gap-6">
          {/* Period Summary Strip Above Filter */}
          <section className="rounded-[22px] border border-line bg-surface p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <span className="text-xs font-semibold text-ink-soft">
                Total pendapatan periode terpilih
              </span>
              <p className="mt-1 tabular-nums text-2xl font-extrabold text-on-surface">
                {formatIDR(filteredRevenueSum)}
              </p>
            </div>
            <div>
              <span className="text-xs font-semibold text-ink-soft">Periode laporan</span>
              <p className="mt-1 tabular-nums text-base font-bold text-on-surface">
                {formatDateRangeID(filterStart, filterEnd)}
              </p>
            </div>
            <div>
              <span className="text-xs font-semibold text-ink-soft">
                Jumlah transaksi masuk
              </span>
              <p className="mt-1 tabular-nums text-2xl font-extrabold text-on-surface">
                {filteredReportRows.length} transaksi
              </p>
            </div>
          </section>

          {/* Filter Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              showToast('Filter laporan diterapkan.');
            }}
            className="rounded-[22px] border border-line bg-surface p-6 flex flex-col gap-4"
          >
            <h2 className="text-base font-bold text-on-surface">Parameter Laporan</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="repStart" className="text-xs font-bold text-on-surface">
                  Tanggal mulai laporan
                </label>
                <input
                  id="repStart"
                  type="date"
                  value={filterStart}
                  onChange={(e) => setFilterStart(e.target.value)}
                  className="tabular-nums h-11 rounded-xl border border-line bg-surface px-3 text-sm text-on-surface focus:border-primary focus:outline-none"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="repEnd" className="text-xs font-bold text-on-surface">
                  Tanggal selesai laporan
                </label>
                <input
                  id="repEnd"
                  type="date"
                  value={filterEnd}
                  onChange={(e) => setFilterEnd(e.target.value)}
                  className="tabular-nums h-11 rounded-xl border border-line bg-surface px-3 text-sm text-on-surface focus:border-primary focus:outline-none"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="repCat" className="text-xs font-bold text-on-surface">
                  Kategori motor
                </label>
                <select
                  id="repCat"
                  value={filterCategory}
                  onChange={(e) =>
                    setFilterCategory(e.target.value as 'Semua' | MotorCategory)
                  }
                  className="h-11 rounded-xl border border-line bg-surface px-3 text-sm text-on-surface focus:border-primary focus:outline-none"
                >
                  <option value="Semua">Semua Kategori</option>
                  <option value="Matic">Matic</option>
                  <option value="Manual">Manual</option>
                  <option value="Sport">Sport</option>
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="repMethod" className="text-xs font-bold text-on-surface">
                  Metode pembayaran
                </label>
                <select
                  id="repMethod"
                  value={filterMethod}
                  onChange={(e) =>
                    setFilterMethod(e.target.value as 'Semua' | PaymentMethod)
                  }
                  className="h-11 rounded-xl border border-line bg-surface px-3 text-sm text-on-surface focus:border-primary focus:outline-none"
                >
                  <option value="Semua">Semua Metode</option>
                  <option value="Transfer Bank">Transfer Bank</option>
                  <option value="Tunai di Tempat">Tunai di Tempat</option>
                </select>
              </div>
              <div className="flex flex-col gap-1.5 sm:col-span-2 lg:col-span-3">
                <label htmlFor="repNote" className="text-xs font-bold text-on-surface">
                  Catatan evaluasi pemilik (opsional)
                </label>
                <input
                  id="repNote"
                  type="text"
                  value={ownerNote}
                  onChange={(e) => setOwnerNote(e.target.value)}
                  className="h-11 rounded-xl border border-line bg-surface px-3.5 text-sm text-on-surface focus:border-primary focus:outline-none"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-primary px-4 text-xs font-bold text-on-primary hover:bg-on-canvas/85 cursor-pointer"
                >
                  Tampilkan Laporan
                </button>
              </div>
            </div>
          </form>

          {/* Filtered Revenue Table */}
          <div className="rounded-[22px] border border-line bg-surface overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-line bg-canvas/60 text-xs text-ink-soft">
                    <th className="py-3.5 px-5 font-bold">Kode Pembayaran</th>
                    <th className="py-3.5 px-4 font-bold">Motor</th>
                    <th className="py-3.5 px-4 font-bold">Metode</th>
                    <th className="py-3.5 px-4 font-bold">Tanggal</th>
                    <th className="py-3.5 px-4 font-bold">Denda Otomatis</th>
                    <th className="py-3.5 px-5 text-right font-bold">Total Nominal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filteredReportRows.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-sm text-ink-soft">
                        Tidak ada transaksi terverifikasi pada filter periode ini.
                      </td>
                    </tr>
                  ) : (
                    filteredReportRows.map((trx) => (
                      <tr key={trx.id} className="hover:bg-canvas/40">
                        <td className="py-3.5 px-5 tabular-nums font-bold text-on-surface whitespace-nowrap">
                          {trx.paymentCode}
                          <span className="block text-[11px] font-medium text-ink-soft">
                            {trx.bookingCode}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="block font-semibold text-on-surface">
                            {trx.motorName}
                          </span>
                          <span className="block text-xs text-ink-soft">
                            {trx.motorCategory}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-ink-soft whitespace-nowrap">
                          {trx.paymentMethod}
                        </td>
                        <td className="py-3.5 px-4 tabular-nums text-xs text-ink-soft whitespace-nowrap">
                          {formatDateID(trx.paymentDate)}
                        </td>
                        <td className="py-3.5 px-4 tabular-nums text-xs whitespace-nowrap">
                          {trx.penaltyAmount > 0 ? (
                            <span className="font-semibold text-on-danger-surface">
                              {formatIDR(trx.penaltyAmount)} ({trx.lateDays}h)
                            </span>
                          ) : (
                            <span className="text-ink-soft">Rp 0</span>
                          )}
                        </td>
                        <td className="py-3.5 px-5 text-right tabular-nums font-extrabold text-on-surface whitespace-nowrap">
                          {formatIDR(trx.finalTotal)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* PERFORMA ARMADA */}
      {activeView === 'performa' && (
        <div className="flex flex-col gap-6">
          {/* Two Trend Charts */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-[22px] border border-line bg-surface p-6">
              <div className="flex items-end justify-between gap-2 mb-6">
                <div>
                  <span className="text-xs font-semibold text-ink-soft">
                    6 bulan terakhir
                  </span>
                  <h2 className="text-lg font-bold text-on-surface">Jumlah Penyewaan</h2>
                </div>
                <span className="tabular-nums text-2xl font-extrabold text-on-surface">
                  {metrics.totalSixMonthRentals} sewa
                </span>
              </div>

              <div className="grid grid-cols-6 gap-2 sm:gap-4 items-end h-[164px] pt-4 border-b border-line">
                {metrics.monthlySeries.map((m) => {
                  const heightPx = Math.max(
                    12,
                    Math.round((m.count / maxMonthlyCount) * 120)
                  );
                  return (
                    <div
                      key={m.key}
                      className="flex flex-col items-center justify-end gap-2 h-full"
                    >
                      <span className="tabular-nums text-xs font-bold text-on-surface">
                        {m.count}
                      </span>
                      <div
                        style={{ height: `${heightPx}px` }}
                        className="w-full max-w-[36px] rounded-t-lg bg-primary transition-all duration-150"
                      />
                    </div>
                  );
                })}
              </div>
              <div className="grid grid-cols-6 gap-2 sm:gap-4 pt-2 text-center">
                {metrics.monthlySeries.map((m) => (
                  <span key={m.key} className="text-xs font-semibold text-ink-soft">
                    {m.label}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-[22px] border border-line bg-surface p-6">
              <div className="flex items-end justify-between gap-2 mb-6">
                <div>
                  <span className="text-xs font-semibold text-ink-soft">
                    6 bulan terakhir
                  </span>
                  <h2 className="text-lg font-bold text-on-surface">
                    Pendapatan per Periode
                  </h2>
                </div>
                <span className="tabular-nums text-xl sm:text-2xl font-extrabold text-on-surface">
                  {formatIDR(metrics.totalSixMonthRevenue)}
                </span>
              </div>

              <div className="grid grid-cols-6 gap-2 sm:gap-4 items-end h-[164px] pt-4 border-b border-line">
                {metrics.monthlySeries.map((m) => {
                  const heightPx = Math.max(
                    12,
                    Math.round((m.revenue / maxMonthlyRev) * 120)
                  );
                  const jtLabel = (m.revenue / 1_000_000).toFixed(2).replace('.', ',');
                  return (
                    <div
                      key={m.key}
                      className="flex flex-col items-center justify-end gap-2 h-full"
                    >
                      <span className="tabular-nums text-[11px] font-bold text-on-surface">
                        {jtLabel}jt
                      </span>
                      <div
                        style={{ height: `${heightPx}px` }}
                        className="w-full max-w-[36px] rounded-t-lg bg-on-surface/80 transition-all duration-150"
                      />
                    </div>
                  );
                })}
              </div>
              <div className="grid grid-cols-6 gap-2 sm:gap-4 pt-2 text-center">
                {metrics.monthlySeries.map((m) => (
                  <span key={m.key} className="text-xs font-semibold text-ink-soft">
                    {m.label}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* 3-Panel Analytics Grid (5:4:3) */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Most Rented Units (5 cols) */}
            <div className="lg:col-span-5 rounded-[22px] border border-line bg-surface p-6">
              <h2 className="text-base font-bold text-on-surface mb-4">
                Performa Unit Armada
              </h2>
              <div className="divide-y divide-line">
                {metrics.motorPerformance.map(({ motor, count, revenue }) => (
                  <div
                    key={motor.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <span className="block text-sm font-bold text-on-surface truncate">
                        {motor.name}
                      </span>
                      <span className="block text-xs text-ink-soft tabular-nums">
                        {motor.plateNumber} · {motor.category}
                      </span>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="block tabular-nums text-sm font-extrabold text-on-surface">
                        {count} kali
                      </span>
                      <span className="block tabular-nums text-xs text-ink-soft">
                        {formatIDR(revenue)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Transaction Status Breakdown (4 cols) */}
            <div className="lg:col-span-4 rounded-[22px] border border-line bg-surface p-6">
              <h2 className="text-base font-bold text-on-surface mb-4">
                Perbandingan Status Transaksi
              </h2>
              <div className="flex flex-col gap-3.5">
                {metrics.statusCounts.map((st) => {
                  const pct = Math.round((st.count / metrics.totalTrxCount) * 100);
                  return (
                    <div key={st.label} className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-on-surface">{st.label}</span>
                        <span className="tabular-nums font-bold text-on-surface">
                          {st.count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
                        <div
                          style={{ width: `${pct}%` }}
                          className="h-full rounded-full bg-primary"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Fleet Utilization (3 cols) */}
            <div className="lg:col-span-3 rounded-[22px] border border-line bg-surface p-6 flex flex-col justify-between">
              <div>
                <h2 className="text-base font-bold text-on-surface">
                  Penggunaan Armada
                </h2>
                <p className="mt-1 text-xs text-ink-soft tabular-nums">
                  Total {motors.length} unit terdaftar
                </p>
              </div>

              <div className="my-5 flex flex-col gap-3">
                <div className="flex items-center justify-between text-sm">
                  <StatusBadge status="Tersedia" compact />
                  <span className="tabular-nums font-bold text-on-surface">
                    {metrics.availableMotors} unit
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <StatusBadge status="Disewa" compact />
                  <span className="tabular-nums font-bold text-on-surface">
                    {metrics.activeMotors} unit
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <StatusBadge status="Perawatan" compact />
                  <span className="tabular-nums font-bold text-on-surface">
                    {metrics.maintenanceMotors} unit
                  </span>
                </div>
              </div>

              <p className="text-[11px] text-ink-soft leading-relaxed">
                Seluruh angka disinkronkan secara otomatis dari status unit dan catatan
                transaksi terbaru.
              </p>
            </div>
          </section>
        </div>
      )}
    </StaffShell>
  );
}
