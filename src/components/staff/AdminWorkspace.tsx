import { useMemo, useState } from 'react';
import { useRentalStore } from '../../store/useRentalStore';
import { MotorUnit, OrderStatus, RentalTransaction } from '../../types/rental';
import { formatDateID, formatDateRangeID, formatIDR, formatKm } from '../../utils/rentalCalc';
import { MotorVisual } from '../shared/MotorVisual';
import { StatusBadge } from '../shared/StatusBadge';
import { HandoverModal } from './HandoverModal';
import { MotorFormModal } from './MotorFormModal';
import { ReturnModal } from './ReturnModal';
import { StaffNavItem, StaffShell } from './StaffShell';
import { VerificationModal } from './VerificationModal';

type AdminView = 'dashboard' | 'motor' | 'pemesanan' | 'pembayaran' | 'riwayat';

interface AdminWorkspaceProps {
  onLogout: () => void;
  onSwitchPublic: () => void;
}

const ADMIN_NAV: StaffNavItem[] = [
  { id: 'dashboard', label: 'Dashboard', mobileLabel: 'Ringkas', icon: 'dashboard' },
  { id: 'motor', label: 'Data Motor', mobileLabel: 'Motor', icon: 'two_wheeler' },
  { id: 'pemesanan', label: 'Pemesanan', mobileLabel: 'Pesan', icon: 'receipt_long' },
  { id: 'pembayaran', label: 'Pembayaran', mobileLabel: 'Bayar', icon: 'payments' },
  { id: 'riwayat', label: 'Riwayat Penyewaan', mobileLabel: 'Riwayat', icon: 'history' },
];

const VIEW_TITLES: Record<AdminView, string> = {
  dashboard: 'Dashboard Admin',
  motor: 'Manajemen Kendaraan',
  pemesanan: 'Pengelolaan Pemesanan',
  pembayaran: 'Verifikasi Pembayaran',
  riwayat: 'Riwayat Penyewaan',
};

export function AdminWorkspace({ onLogout, onSwitchPublic }: AdminWorkspaceProps) {
  const {
    motors,
    transactions,
    logs,
    deleteMotor,
    quickVerifyPayment,
    showToast,
  } = useRentalStore();

  const [activeView, setActiveView] = useState<AdminView>('dashboard');
  const [motorModalTarget, setMotorModalTarget] = useState<MotorUnit | null | undefined>(
    undefined
  );
  const [verifyTarget, setVerifyTarget] = useState<RentalTransaction | null>(null);
  const [handoverTarget, setHandoverTarget] = useState<RentalTransaction | null>(null);
  const [returnTarget, setReturnTarget] = useState<RentalTransaction | null>(null);

  const [historyQuery, setHistoryQuery] = useState('');
  const [historyStatus, setHistoryStatus] = useState<'Semua' | OrderStatus>('Semua');

  const kpis = useMemo(() => {
    const totalMotors = motors.length;
    const availableMotors = motors.filter((m) => m.status === 'Tersedia').length;
    const pendingOrders = transactions.filter(
      (t) => t.status === 'Menunggu Verifikasi'
    ).length;
    const pendingPayments = transactions.filter(
      (t) => t.paymentStatus === 'Menunggu Verifikasi'
    ).length;
    const verifiedPaymentsCount = transactions.filter(
      (t) => t.paymentStatus === 'Diverifikasi'
    ).length;
    const verifiedRevenue = transactions
      .filter((t) => t.paymentStatus === 'Diverifikasi' && t.status !== 'Ditolak')
      .reduce((sum, t) => sum + t.finalTotal, 0);

    return {
      totalMotors,
      availableMotors,
      pendingOrders,
      pendingPayments,
      verifiedPaymentsCount,
      verifiedRevenue,
    };
  }, [motors, transactions]);

  const filteredHistory = useMemo(() => {
    const q = historyQuery.trim().toLowerCase();
    return transactions.filter((t) => {
      const matchStatus = historyStatus === 'Semua' || t.status === historyStatus;
      const matchQuery =
        !q ||
        t.bookingCode.toLowerCase().includes(q) ||
        t.customerName.toLowerCase().includes(q) ||
        t.motorName.toLowerCase().includes(q) ||
        t.motorPlate.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [transactions, historyQuery, historyStatus]);

  const handleDeleteMotor = (motor: MotorUnit) => {
    const res = deleteMotor(motor.id);
    if (!res.ok && res.reason) {
      showToast(res.reason);
    }
  };

  return (
    <StaffShell
      roleLabel="Admin Rental"
      roleIcon="verified_user"
      panelKicker="Panel Operasional · Admin Rental"
      pageTitle={VIEW_TITLES[activeView]}
      navItems={ADMIN_NAV}
      activeNav={activeView}
      onSelectNav={(id) => setActiveView(id as AdminView)}
      onLogout={onLogout}
      onSwitchPublic={onSwitchPublic}
      headerAction={
        activeView === 'motor' ? (
          <button
            type="button"
            onClick={() => setMotorModalTarget(null)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl bg-primary px-4 py-2 text-xs font-bold text-on-primary hover:bg-on-canvas/85 whitespace-nowrap cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">add</span>
            <span>Tambah Motor</span>
          </button>
        ) : undefined
      }
    >
      {/* DASHBOARD VIEW */}
      {activeView === 'dashboard' && (
        <div className="flex flex-col gap-8">
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-[20px] border border-line bg-surface p-5">
              <span className="text-xs font-semibold text-ink-soft">
                Total motor terdaftar
              </span>
              <p className="mt-2 tabular-nums text-3xl font-extrabold text-on-surface">
                {kpis.totalMotors}
              </p>
              <span className="mt-1 block text-xs text-ink-soft">Unit armada aktif</span>
            </div>
            <div className="rounded-[20px] border border-line bg-surface p-5">
              <span className="text-xs font-semibold text-ink-soft">
                Jumlah motor tersedia
              </span>
              <p className="mt-2 tabular-nums text-3xl font-extrabold text-on-surface">
                {kpis.availableMotors}
              </p>
              <span className="mt-1 block text-xs text-ink-soft">Siap untuk disewa</span>
            </div>
            <div className="rounded-[20px] border border-line bg-surface p-5">
              <span className="text-xs font-semibold text-ink-soft">
                Pemesanan menunggu verifikasi
              </span>
              <p className="mt-2 tabular-nums text-3xl font-extrabold text-on-surface">
                {kpis.pendingOrders}
              </p>
              <span className="mt-1 block text-xs text-ink-soft">
                Perlu tinjauan Admin / Petugas
              </span>
            </div>
            <div className="rounded-[20px] border border-line bg-surface p-5">
              <span className="text-xs font-semibold text-ink-soft">
                Pembayaran menunggu verifikasi
              </span>
              <p className="mt-2 tabular-nums text-3xl font-extrabold text-on-surface">
                {kpis.pendingPayments}
              </p>
              <span className="mt-1 block text-xs text-ink-soft">
                Menunggu cek transfer / kas
              </span>
            </div>
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Latest Bookings Table (8 cols) */}
            <div className="lg:col-span-8 rounded-[22px] border border-line bg-surface p-6">
              <div className="flex items-center justify-between gap-4 mb-4">
                <h2 className="text-base font-bold text-on-surface">
                  Daftar pemesanan terbaru
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveView('pemesanan')}
                  className="text-xs font-bold text-on-surface underline underline-offset-4 hover:text-ink-soft cursor-pointer"
                >
                  Lihat semua
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-line text-xs text-ink-soft">
                      <th className="py-3 pr-4 font-bold">Kode</th>
                      <th className="py-3 pr-4 font-bold">Pelanggan</th>
                      <th className="py-3 pr-4 font-bold">Motor</th>
                      <th className="py-3 pr-4 font-bold">Total</th>
                      <th className="py-3 pr-4 font-bold">Status</th>
                      <th className="py-3 text-right font-bold">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {transactions.slice(0, 5).map((trx) => (
                      <tr key={trx.id} className="hover:bg-canvas/60">
                        <td className="py-3.5 pr-4 tabular-nums font-bold text-on-surface whitespace-nowrap">
                          {trx.bookingCode}
                        </td>
                        <td className="py-3.5 pr-4">
                          <span className="block font-semibold text-on-surface">
                            {trx.customerName}
                          </span>
                          <span className="block text-xs text-ink-soft tabular-nums">
                            {formatDateRangeID(trx.startDate, trx.endDate)}
                          </span>
                        </td>
                        <td className="py-3.5 pr-4 text-on-surface">{trx.motorName}</td>
                        <td className="py-3.5 pr-4 tabular-nums font-semibold text-on-surface whitespace-nowrap">
                          {formatIDR(trx.finalTotal)}
                        </td>
                        <td className="py-3.5 pr-4">
                          <StatusBadge status={trx.status} compact />
                        </td>
                        <td className="py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => setVerifyTarget(trx)}
                            className="inline-flex min-h-[36px] items-center rounded-xl border border-line bg-surface px-3 py-1.5 text-xs font-bold text-on-surface hover:bg-surface-muted cursor-pointer"
                          >
                            Tinjau
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Activity Log (4 cols) */}
            <div className="lg:col-span-4 rounded-[22px] border border-line bg-surface p-6">
              <h2 className="text-base font-bold text-on-surface mb-4">
                Ringkasan aktivitas rental
              </h2>
              <div className="flex flex-col divide-y divide-line">
                {logs.slice(0, 5).map((log) => (
                  <div key={log.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-ink-soft tabular-nums">
                      <span className="font-bold text-on-surface">{log.actorRole}</span>
                      <span>{log.timestamp}</span>
                    </div>
                    <p className="mt-1 text-xs font-bold text-on-surface">{log.title}</p>
                    <p className="mt-0.5 text-xs text-ink-soft leading-relaxed">
                      {log.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* DATA MOTOR VIEW */}
      {activeView === 'motor' && (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-ink-soft">
              Kelola data unit motor, nomor polisi, harga sewa, dan status ketersediaan.
              Perubahan langsung tersinkron ke katalog pelanggan.
            </p>
            <button
              type="button"
              onClick={() => setMotorModalTarget(null)}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-2.5 text-xs font-bold text-on-primary hover:bg-on-canvas/85 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              <span>Tambah Motor</span>
            </button>
          </div>

          <div className="rounded-[22px] border border-line bg-surface overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-line bg-canvas/60 text-xs text-ink-soft">
                    <th className="py-3.5 px-5 font-bold">Motor</th>
                    <th className="py-3.5 px-4 font-bold">Nomor Polisi</th>
                    <th className="py-3.5 px-4 font-bold">Tahun & Odometer</th>
                    <th className="py-3.5 px-4 font-bold">Harga Sewa / Hari</th>
                    <th className="py-3.5 px-4 font-bold">Status</th>
                    <th className="py-3.5 px-5 text-right font-bold">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {motors.map((motor) => (
                    <tr key={motor.id} className="hover:bg-canvas/40">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-16 shrink-0 overflow-hidden rounded-xl border border-line bg-surface-muted">
                            <MotorVisual
                              imageUrl={motor.imageUrl}
                              alt={motor.imageAlt}
                              category={motor.category}
                            />
                          </div>
                          <div>
                            <span className="block font-bold text-on-surface">
                              {motor.name}
                            </span>
                            <span className="block text-xs text-ink-soft tabular-nums">
                              {motor.category} · {motor.cc} cc · {motor.transmission}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 tabular-nums font-semibold text-on-surface whitespace-nowrap">
                        {motor.plateNumber}
                      </td>
                      <td className="py-3.5 px-4 tabular-nums text-xs text-ink-soft whitespace-nowrap">
                        <span className="block text-sm font-semibold text-on-surface">
                          {motor.year}
                        </span>
                        {formatKm(motor.odometerKm)}
                      </td>
                      <td className="py-3.5 px-4 tabular-nums font-bold text-on-surface whitespace-nowrap">
                        {formatIDR(motor.dailyRate)}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={motor.status} compact />
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setMotorModalTarget(motor)}
                            className="inline-flex min-h-[36px] items-center rounded-xl border border-line bg-surface px-3 py-1.5 text-xs font-bold text-on-surface hover:bg-surface-muted cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteMotor(motor)}
                            className="inline-flex min-h-[36px] items-center rounded-xl border border-danger/30 bg-danger-surface px-3 py-1.5 text-xs font-bold text-on-danger-surface hover:bg-danger/15 cursor-pointer"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* PEMESANAN VIEW */}
      {activeView === 'pemesanan' && (
        <div className="flex flex-col gap-6">
          <p className="text-sm text-ink-soft">
            Periksa pengajuan sewa dari pelanggan, lakukan verifikasi atau penolakan, dan
            pantau kelanjutan penyerahan maupun pengembalian.
          </p>

          <div className="rounded-[22px] border border-line bg-surface overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-line bg-canvas/60 text-xs text-ink-soft">
                    <th className="py-3.5 px-5 font-bold">Kode Pemesanan</th>
                    <th className="py-3.5 px-4 font-bold">Pelanggan</th>
                    <th className="py-3.5 px-4 font-bold">Motor</th>
                    <th className="py-3.5 px-4 font-bold">Periode Sewa</th>
                    <th className="py-3.5 px-4 font-bold">Total Biaya</th>
                    <th className="py-3.5 px-4 font-bold">Status</th>
                    <th className="py-3.5 px-5 text-right font-bold">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {transactions.map((trx) => (
                    <tr key={trx.id} className="hover:bg-canvas/40">
                      <td className="py-3.5 px-5 tabular-nums font-bold text-on-surface whitespace-nowrap">
                        {trx.bookingCode}
                        <span className="block text-[11px] font-medium text-ink-soft">
                          {trx.paymentCode}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="block font-semibold text-on-surface">
                          {trx.customerName}
                        </span>
                        <span className="block text-xs text-ink-soft tabular-nums">
                          {trx.customerPhone}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-on-surface">{trx.motorName}</td>
                      <td className="py-3.5 px-4 tabular-nums text-xs text-ink-soft whitespace-nowrap">
                        {formatDateRangeID(trx.startDate, trx.endDate)}
                      </td>
                      <td className="py-3.5 px-4 tabular-nums font-bold text-on-surface whitespace-nowrap">
                        {formatIDR(trx.finalTotal)}
                        {trx.penaltyAmount > 0 && (
                          <span className="block text-[11px] font-semibold text-on-danger-surface">
                            +Denda {formatIDR(trx.penaltyAmount)}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={trx.status} compact />
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="inline-flex flex-wrap justify-end items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setVerifyTarget(trx)}
                            className="inline-flex min-h-[36px] items-center rounded-xl border border-line bg-surface px-3 py-1.5 text-xs font-bold text-on-surface hover:bg-surface-muted cursor-pointer"
                          >
                            {trx.status === 'Menunggu Verifikasi' ? 'Verifikasi' : 'Detail'}
                          </button>
                          {trx.status === 'Diverifikasi' && (
                            <button
                              type="button"
                              onClick={() => setHandoverTarget(trx)}
                              className="inline-flex min-h-[36px] items-center rounded-xl bg-primary px-3 py-1.5 text-xs font-bold text-on-primary hover:bg-on-canvas/85 cursor-pointer"
                            >
                              Serahkan
                            </button>
                          )}
                          {trx.status === 'Berjalan' && (
                            <button
                              type="button"
                              onClick={() => setReturnTarget(trx)}
                              className="inline-flex min-h-[36px] items-center rounded-xl bg-primary px-3 py-1.5 text-xs font-bold text-on-primary hover:bg-on-canvas/85 cursor-pointer"
                            >
                              Kembalikan
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* PEMBAYARAN VIEW */}
      {activeView === 'pembayaran' && (
        <div className="flex flex-col gap-6">
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-[20px] border border-line bg-surface p-5">
              <span className="text-xs font-semibold text-ink-soft">
                Menunggu Verifikasi
              </span>
              <p className="mt-2 tabular-nums text-3xl font-extrabold text-on-surface">
                {kpis.pendingPayments}
              </p>
            </div>
            <div className="rounded-[20px] border border-line bg-surface p-5">
              <span className="text-xs font-semibold text-ink-soft">
                Sudah Diverifikasi
              </span>
              <p className="mt-2 tabular-nums text-3xl font-extrabold text-on-surface">
                {kpis.verifiedPaymentsCount}
              </p>
            </div>
            <div className="rounded-[20px] border border-line bg-surface p-5">
              <span className="text-xs font-semibold text-ink-soft">
                Total Nominal Terverifikasi
              </span>
              <p className="mt-2 tabular-nums text-2xl sm:text-3xl font-extrabold text-on-surface">
                {formatIDR(kpis.verifiedRevenue)}
              </p>
            </div>
          </section>

          <div className="rounded-[22px] border border-line bg-surface overflow-hidden">
            <div className="border-b border-line px-6 py-4">
              <h2 className="text-base font-bold text-on-surface">
                Daftar Pembayaran Pelanggan
              </h2>
              <p className="text-xs text-ink-soft">
                Periksa nominal, metode, dan tanggal pembayaran sebelum melakukan verifikasi.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-line bg-canvas/60 text-xs text-ink-soft">
                    <th className="py-3.5 px-5 font-bold">Kode Pembayaran</th>
                    <th className="py-3.5 px-4 font-bold">Kode Pemesanan</th>
                    <th className="py-3.5 px-4 font-bold">Pelanggan</th>
                    <th className="py-3.5 px-4 font-bold">Nominal</th>
                    <th className="py-3.5 px-4 font-bold">Metode</th>
                    <th className="py-3.5 px-4 font-bold">Tanggal</th>
                    <th className="py-3.5 px-4 font-bold">Status</th>
                    <th className="py-3.5 px-5 text-right font-bold">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {transactions.map((trx) => (
                    <tr key={trx.id} className="hover:bg-canvas/40">
                      <td className="py-3.5 px-5 tabular-nums font-bold text-on-surface whitespace-nowrap">
                        {trx.paymentCode}
                      </td>
                      <td className="py-3.5 px-4 tabular-nums text-on-surface whitespace-nowrap">
                        {trx.bookingCode}
                      </td>
                      <td className="py-3.5 px-4 text-on-surface">{trx.customerName}</td>
                      <td className="py-3.5 px-4 tabular-nums font-bold text-on-surface whitespace-nowrap">
                        {formatIDR(trx.finalTotal)}
                      </td>
                      <td className="py-3.5 px-4 text-ink-soft whitespace-nowrap">
                        {trx.paymentMethod}
                      </td>
                      <td className="py-3.5 px-4 tabular-nums text-xs text-ink-soft whitespace-nowrap">
                        {formatDateID(trx.paymentDate)}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={trx.paymentStatus} compact />
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        {trx.paymentStatus === 'Menunggu Verifikasi' ? (
                          <button
                            type="button"
                            onClick={() => quickVerifyPayment(trx.id, 'Admin Rental')}
                            className="inline-flex min-h-[36px] items-center rounded-xl bg-primary px-3.5 py-1.5 text-xs font-bold text-on-primary hover:bg-on-canvas/85 cursor-pointer"
                          >
                            Verifikasi Pembayaran
                          </button>
                        ) : (
                          <span className="text-xs font-semibold text-ink-soft">
                            {trx.verifiedByRole ? `Oleh ${trx.verifiedByRole}` : 'Tercatat'}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* RIWAYAT PENYEWAAN (READ-ONLY) */}
      {activeView === 'riwayat' && (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-ink-soft">
              Arsip seluruh transaksi penyewaan (read-only tanpa tombol ubah demi
              integritas catatan historis).
            </p>
            <span className="tabular-nums text-xs font-bold text-on-surface">
              {filteredHistory.length} transaksi
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-8 relative">
              <span className="material-symbols-outlined pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[20px] text-muted">
                search
              </span>
              <input
                type="text"
                value={historyQuery}
                onChange={(e) => setHistoryQuery(e.target.value)}
                placeholder="Cari kode, nama pelanggan, atau motor..."
                className="h-11 w-full rounded-xl border border-line bg-surface pl-10 pr-4 text-sm text-on-surface placeholder:text-muted focus:border-primary focus:outline-none"
              />
            </div>
            <div className="sm:col-span-4">
              <select
                value={historyStatus}
                onChange={(e) => setHistoryStatus(e.target.value as 'Semua' | OrderStatus)}
                className="h-11 w-full rounded-xl border border-line bg-surface px-3.5 text-sm font-semibold text-on-surface focus:border-primary focus:outline-none"
              >
                <option value="Semua">Semua Status</option>
                <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
                <option value="Diverifikasi">Diverifikasi</option>
                <option value="Berjalan">Berjalan</option>
                <option value="Selesai">Selesai</option>
                <option value="Ditolak">Ditolak</option>
              </select>
            </div>
          </div>

          <div className="rounded-[22px] border border-line bg-surface overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-line bg-canvas/60 text-xs text-ink-soft">
                    <th className="py-3.5 px-5 font-bold">Kode Transaksi</th>
                    <th className="py-3.5 px-4 font-bold">Pelanggan</th>
                    <th className="py-3.5 px-4 font-bold">Motor</th>
                    <th className="py-3.5 px-4 font-bold">Periode Sewa</th>
                    <th className="py-3.5 px-4 font-bold">Total (+ Denda)</th>
                    <th className="py-3.5 px-4 font-bold">Verifikator</th>
                    <th className="py-3.5 px-5 font-bold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filteredHistory.map((trx) => (
                    <tr key={trx.id} className="hover:bg-canvas/40">
                      <td className="py-3.5 px-5 tabular-nums font-bold text-on-surface whitespace-nowrap">
                        {trx.bookingCode}
                      </td>
                      <td className="py-3.5 px-4 text-on-surface">{trx.customerName}</td>
                      <td className="py-3.5 px-4 text-on-surface">{trx.motorName}</td>
                      <td className="py-3.5 px-4 tabular-nums text-xs text-ink-soft whitespace-nowrap">
                        {formatDateRangeID(trx.startDate, trx.endDate)}
                      </td>
                      <td className="py-3.5 px-4 tabular-nums font-bold text-on-surface whitespace-nowrap">
                        {formatIDR(trx.finalTotal)}
                        {trx.penaltyAmount > 0 && (
                          <span className="block text-[11px] font-semibold text-on-danger-surface">
                            Denda {trx.lateDays}h: {formatIDR(trx.penaltyAmount)}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-ink-soft whitespace-nowrap">
                        {trx.verifiedByRole || '-'}
                      </td>
                      <td className="py-3.5 px-5">
                        <StatusBadge status={trx.status} compact />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {motorModalTarget !== undefined && (
        <MotorFormModal
          motor={motorModalTarget}
          onClose={() => setMotorModalTarget(undefined)}
        />
      )}
      {verifyTarget && (
        <VerificationModal
          transaction={verifyTarget}
          verifierRole="Admin Rental"
          onClose={() => setVerifyTarget(null)}
        />
      )}
      {handoverTarget && (
        <HandoverModal
          transaction={handoverTarget}
          officerRole="Admin Rental"
          onClose={() => setHandoverTarget(null)}
        />
      )}
      {returnTarget && (
        <ReturnModal
          transaction={returnTarget}
          officerRole="Admin Rental"
          onClose={() => setReturnTarget(null)}
        />
      )}
    </StaffShell>
  );
}
