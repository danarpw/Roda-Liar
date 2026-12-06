import { useMemo, useState } from 'react';
import { useRentalStore } from '../../store/useRentalStore';
import { RentalTransaction } from '../../types/rental';
import {
  calculateLatePenalty,
  formatDateID,
  formatDateRangeID,
  formatIDR,
  formatKm,
  TODAY_ISO,
} from '../../utils/rentalCalc';
import { StatusBadge } from '../shared/StatusBadge';
import { HandoverModal } from './HandoverModal';
import { ReturnModal } from './ReturnModal';
import { StaffNavItem, StaffShell } from './StaffShell';
import { VerificationModal } from './VerificationModal';

type PetugasView = 'dashboard' | 'verifikasi' | 'penyerahan' | 'pengembalian' | 'riwayat';
type TaskFilter = 'Semua' | 'Penyerahan' | 'Pengembalian';

interface PetugasWorkspaceProps {
  onLogout: () => void;
  onSwitchPublic: () => void;
}

const PETUGAS_NAV: StaffNavItem[] = [
  { id: 'dashboard', label: 'Dashboard', mobileLabel: 'Ringkas', icon: 'dashboard' },
  { id: 'verifikasi', label: 'Verifikasi Pesanan', mobileLabel: 'Verif', icon: 'verified' },
  { id: 'penyerahan', label: 'Penyerahan Motor', mobileLabel: 'Serah', icon: 'key' },
  {
    id: 'pengembalian',
    label: 'Pengembalian Motor',
    mobileLabel: 'Kembali',
    icon: 'assignment_return',
  },
  { id: 'riwayat', label: 'Riwayat Tugas', mobileLabel: 'Riwayat', icon: 'fact_check' },
];

const VIEW_TITLES: Record<PetugasView, string> = {
  dashboard: 'Dashboard Petugas',
  verifikasi: 'Verifikasi Pemesanan & Pembayaran',
  penyerahan: 'Penyerahan Motor',
  pengembalian: 'Pengembalian Motor & Denda Otomatis',
  riwayat: 'Riwayat Tugas Petugas',
};

export function PetugasWorkspace({ onLogout, onSwitchPublic }: PetugasWorkspaceProps) {
  const { transactions, quickVerifyPayment } = useRentalStore();
  const [activeView, setActiveView] = useState<PetugasView>('dashboard');
  const [taskFilter, setTaskFilter] = useState<TaskFilter>('Semua');

  const [verifyTarget, setVerifyTarget] = useState<RentalTransaction | null>(null);
  const [handoverTarget, setHandoverTarget] = useState<RentalTransaction | null>(null);
  const [returnTarget, setReturnTarget] = useState<RentalTransaction | null>(null);

  const queues = useMemo(() => {
    const pendingVerify = transactions.filter(
      (t) => t.status === 'Menunggu Verifikasi'
    );
    const readyHandover = transactions.filter((t) => t.status === 'Diverifikasi');
    const activeRentals = transactions.filter((t) => t.status === 'Berjalan');
    const completed = transactions.filter((t) => t.status === 'Selesai');
    const verifiedRevenue = transactions
      .filter((t) => t.paymentStatus === 'Diverifikasi' && t.status !== 'Ditolak')
      .reduce((sum, t) => sum + t.finalTotal, 0);

    return {
      pendingVerify,
      readyHandover,
      activeRentals,
      completed,
      verifiedRevenue,
    };
  }, [transactions]);

  const taskHistoryRows = useMemo(() => {
    const rows: Array<{
      id: string;
      bookingCode: string;
      kind: 'Penyerahan' | 'Pengembalian';
      customerName: string;
      motorName: string;
      dateTime: string;
      odometerKm: number;
      notes: string;
      finalTotal: number;
      penaltyAmount: number;
      lateDays: number;
      officerRole: string;
    }> = [];

    for (const trx of transactions) {
      if (trx.returnData) {
        rows.push({
          id: `${trx.id}-ret`,
          bookingCode: trx.bookingCode,
          kind: 'Pengembalian',
          customerName: trx.customerName,
          motorName: trx.motorName,
          dateTime: `${formatDateID(trx.returnData.actualReturnDate)} · ${trx.returnData.time}`,
          odometerKm: trx.returnData.odometerKm,
          notes: trx.returnData.notes,
          finalTotal: trx.finalTotal,
          penaltyAmount: trx.returnData.penaltyAmount,
          lateDays: trx.returnData.lateDays,
          officerRole: trx.returnData.officerRole,
        });
      }
      if (trx.handover) {
        rows.push({
          id: `${trx.id}-hand`,
          bookingCode: trx.bookingCode,
          kind: 'Penyerahan',
          customerName: trx.customerName,
          motorName: trx.motorName,
          dateTime: `${formatDateID(trx.handover.date)} · ${trx.handover.time}`,
          odometerKm: trx.handover.odometerKm,
          notes: trx.handover.notes,
          finalTotal: trx.baseTotal,
          penaltyAmount: 0,
          lateDays: 0,
          officerRole: trx.handover.officerRole,
        });
      }
    }

    return rows.filter((r) => taskFilter === 'Semua' || r.kind === taskFilter);
  }, [transactions, taskFilter]);

  return (
    <StaffShell
      roleLabel="Petugas Rental"
      roleIcon="engineering"
      panelKicker="Panel Lapangan & Keuangan · Petugas Rental"
      pageTitle={VIEW_TITLES[activeView]}
      navItems={PETUGAS_NAV}
      activeNav={activeView}
      onSelectNav={(id) => setActiveView(id as PetugasView)}
      onLogout={onLogout}
      onSwitchPublic={onSwitchPublic}
    >
      {/* DASHBOARD */}
      {activeView === 'dashboard' && (
        <div className="flex flex-col gap-8">
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-[20px] border border-line bg-surface p-5">
              <span className="text-xs font-semibold text-ink-soft">
                Menunggu verifikasi
              </span>
              <p className="mt-2 tabular-nums text-3xl font-extrabold text-on-surface">
                {queues.pendingVerify.length}
              </p>
              <span className="mt-1 block text-xs text-ink-soft">
                Dapat diverifikasi Petugas
              </span>
            </div>
            <div className="rounded-[20px] border border-line bg-surface p-5">
              <span className="text-xs font-semibold text-ink-soft">
                Motor siap diserahkan
              </span>
              <p className="mt-2 tabular-nums text-3xl font-extrabold text-on-surface">
                {queues.readyHandover.length}
              </p>
              <span className="mt-1 block text-xs text-ink-soft">Sudah terverifikasi</span>
            </div>
            <div className="rounded-[20px] border border-line bg-surface p-5">
              <span className="text-xs font-semibold text-ink-soft">
                Motor sedang disewa
              </span>
              <p className="mt-2 tabular-nums text-3xl font-extrabold text-on-surface">
                {queues.activeRentals.length}
              </p>
              <span className="mt-1 block text-xs text-ink-soft">
                Perlu cek batas pengembalian
              </span>
            </div>
            <div className="rounded-[20px] border border-line bg-surface p-5">
              <span className="text-xs font-semibold text-ink-soft">
                Nominal terverifikasi
              </span>
              <p className="mt-2 tabular-nums text-2xl sm:text-3xl font-extrabold text-on-surface">
                {formatIDR(queues.verifiedRevenue)}
              </p>
              <span className="mt-1 block text-xs text-ink-soft tabular-nums">
                {queues.completed.length} transaksi selesai
              </span>
            </div>
          </section>

          {/* Pending Verifications Strip */}
          {queues.pendingVerify.length > 0 && (
            <section className="rounded-[22px] border border-line bg-surface p-6">
              <div className="flex items-center justify-between gap-4 mb-4">
                <div>
                  <h2 className="text-base font-bold text-on-surface">
                    Antrean verifikasi pemesanan & pembayaran
                  </h2>
                  <p className="text-xs text-ink-soft">
                    Periksa identitas, metode pembayaran, dan nominal sebelum menyetujui.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveView('verifikasi')}
                  className="text-xs font-bold text-on-surface underline underline-offset-4 cursor-pointer"
                >
                  Buka halaman
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {queues.pendingVerify.map((trx) => (
                  <div
                    key={trx.id}
                    className="rounded-2xl border border-line bg-canvas p-4 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="tabular-nums text-xs font-extrabold text-on-surface">
                          {trx.bookingCode}
                        </span>
                        <StatusBadge status={trx.status} compact />
                      </div>
                      <p className="mt-1 text-sm font-bold text-on-surface truncate">
                        {trx.customerName} · {trx.motorName}
                      </p>
                      <p className="text-xs text-ink-soft tabular-nums">
                        {formatIDR(trx.baseTotal)} ({trx.paymentMethod})
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setVerifyTarget(trx)}
                      className="inline-flex min-h-[40px] items-center rounded-xl bg-primary px-4 py-2 text-xs font-bold text-on-primary hover:bg-on-canvas/85 shrink-0 cursor-pointer"
                    >
                      Tinjau
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Handover & Return Queues */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-[22px] border border-line bg-surface p-6">
              <div className="flex items-center justify-between gap-4 mb-4">
                <h2 className="text-base font-bold text-on-surface">
                  Antrean penyerahan motor
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveView('penyerahan')}
                  className="text-xs font-bold text-on-surface underline underline-offset-4 cursor-pointer"
                >
                  Buka halaman
                </button>
              </div>

              {queues.readyHandover.length === 0 ? (
                <p className="text-sm text-ink-soft py-6 text-center">
                  Tidak ada unit menunggu penyerahan saat ini.
                </p>
              ) : (
                <div className="flex flex-col gap-3">
                  {queues.readyHandover.map((trx) => (
                    <div
                      key={trx.id}
                      className="rounded-2xl border border-line bg-canvas p-4 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <span className="block tabular-nums text-xs font-bold text-on-surface">
                          {trx.bookingCode} · {trx.customerName}
                        </span>
                        <span className="block text-sm font-bold text-on-surface truncate">
                          {trx.motorName} ({trx.motorPlate})
                        </span>
                        <span className="block text-xs text-ink-soft tabular-nums">
                          {formatDateRangeID(trx.startDate, trx.endDate)} ·{' '}
                          {formatIDR(trx.baseTotal)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setHandoverTarget(trx)}
                        className="inline-flex min-h-[40px] items-center rounded-xl bg-primary px-4 py-2 text-xs font-bold text-on-primary hover:bg-on-canvas/85 shrink-0 cursor-pointer"
                      >
                        Proses
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-[22px] border border-line bg-surface p-6">
              <div className="flex items-center justify-between gap-4 mb-4">
                <h2 className="text-base font-bold text-on-surface">
                  Antrean pengembalian motor
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveView('pengembalian')}
                  className="text-xs font-bold text-on-surface underline underline-offset-4 cursor-pointer"
                >
                  Buka halaman
                </button>
              </div>

              {queues.activeRentals.length === 0 ? (
                <p className="text-sm text-ink-soft py-6 text-center">
                  Tidak ada penyewaan aktif menunggu pengembalian.
                </p>
              ) : (
                <div className="flex flex-col gap-3">
                  {queues.activeRentals.map((trx) => {
                    const est = calculateLatePenalty(
                      trx.endDate,
                      TODAY_ISO,
                      trx.dailyRate
                    );
                    return (
                      <div
                        key={trx.id}
                        className="rounded-2xl border border-line bg-canvas p-4 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="tabular-nums text-xs font-bold text-on-surface">
                              {trx.bookingCode} · {trx.customerName}
                            </span>
                            {est.isLate && <StatusBadge status="Terlambat" compact />}
                          </div>
                          <span className="block text-sm font-bold text-on-surface truncate">
                            {trx.motorName} ({trx.motorPlate})
                          </span>
                          <span className="block text-xs text-ink-soft tabular-nums">
                            Batas: {formatDateID(trx.endDate)} · Sewa:{' '}
                            {formatIDR(trx.baseTotal)}
                            {est.isLate
                              ? ` · Est. Denda: ${formatIDR(est.penaltyAmount)}`
                              : ''}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setReturnTarget(trx)}
                          className="inline-flex min-h-[40px] items-center rounded-xl bg-primary px-4 py-2 text-xs font-bold text-on-primary hover:bg-on-canvas/85 shrink-0 cursor-pointer"
                        >
                          Proses
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        </div>
      )}

      {/* VERIFIKASI VIEW */}
      {activeView === 'verifikasi' && (
        <div className="flex flex-col gap-6">
          <p className="text-sm text-ink-soft">
            Petugas Rental memiliki akses penuh memeriksa identitas penyewa, nominal biaya,
            serta memverifikasi pemesanan dan pembayaran dari status awal Menunggu
            Verifikasi.
          </p>

          <div className="rounded-[22px] border border-line bg-surface overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-line bg-canvas/60 text-xs text-ink-soft">
                    <th className="py-3.5 px-5 font-bold">Kode</th>
                    <th className="py-3.5 px-4 font-bold">Pelanggan</th>
                    <th className="py-3.5 px-4 font-bold">Motor</th>
                    <th className="py-3.5 px-4 font-bold">Nominal & Metode</th>
                    <th className="py-3.5 px-4 font-bold">Status Bayar</th>
                    <th className="py-3.5 px-4 font-bold">Status Order</th>
                    <th className="py-3.5 px-5 text-right font-bold">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {transactions
                    .filter(
                      (t) =>
                        t.status === 'Menunggu Verifikasi' ||
                        t.status === 'Diverifikasi' ||
                        t.status === 'Ditolak'
                    )
                    .map((trx) => (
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
                        <td className="py-3.5 px-4 tabular-nums">
                          <span className="block font-bold text-on-surface">
                            {formatIDR(trx.baseTotal)}
                          </span>
                          <span className="block text-xs text-ink-soft">
                            {trx.paymentMethod}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusBadge status={trx.paymentStatus} compact />
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusBadge status={trx.status} compact />
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <div className="inline-flex items-center gap-2">
                            {trx.paymentStatus === 'Menunggu Verifikasi' && (
                              <button
                                type="button"
                                onClick={() =>
                                  quickVerifyPayment(trx.id, 'Petugas Rental')
                                }
                                className="inline-flex min-h-[36px] items-center rounded-xl bg-primary px-3 py-1.5 text-xs font-bold text-on-primary hover:bg-on-canvas/85 cursor-pointer"
                              >
                                Verifikasi Cepat
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setVerifyTarget(trx)}
                              className="inline-flex min-h-[36px] items-center rounded-xl border border-line bg-surface px-3 py-1.5 text-xs font-bold text-on-surface hover:bg-surface-muted cursor-pointer"
                            >
                              Tinjau Form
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

      {/* PENYERAHAN MOTOR */}
      {activeView === 'penyerahan' && (
        <div className="flex flex-col gap-6">
          <p className="text-sm text-ink-soft">
            Pemesanan yang telah berstatus Diverifikasi dan siap diserahkan kepada
            pelanggan beserta rincian biaya sewa dan status pembayaran.
          </p>

          <div className="rounded-[22px] border border-line bg-surface overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-line bg-canvas/60 text-xs text-ink-soft">
                    <th className="py-3.5 px-5 font-bold">Kode Pemesanan</th>
                    <th className="py-3.5 px-4 font-bold">Pelanggan & Telepon</th>
                    <th className="py-3.5 px-4 font-bold">Motor</th>
                    <th className="py-3.5 px-4 font-bold">Periode</th>
                    <th className="py-3.5 px-4 font-bold">Total Biaya</th>
                    <th className="py-3.5 px-5 text-right font-bold">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {queues.readyHandover.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-sm text-ink-soft">
                        Belum ada pemesanan siap serah.
                      </td>
                    </tr>
                  ) : (
                    queues.readyHandover.map((trx) => (
                      <tr key={trx.id} className="hover:bg-canvas/40">
                        <td className="py-3.5 px-5 tabular-nums font-bold text-on-surface whitespace-nowrap">
                          {trx.bookingCode}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="block font-semibold text-on-surface">
                            {trx.customerName}
                          </span>
                          <span className="block text-xs text-ink-soft tabular-nums">
                            {trx.customerPhone}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="block font-semibold text-on-surface">
                            {trx.motorName}
                          </span>
                          <span className="block text-xs text-ink-soft tabular-nums">
                            {trx.motorPlate}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 tabular-nums text-xs text-ink-soft whitespace-nowrap">
                          {formatDateRangeID(trx.startDate, trx.endDate)}
                        </td>
                        <td className="py-3.5 px-4 tabular-nums font-bold text-on-surface whitespace-nowrap">
                          {formatIDR(trx.baseTotal)}
                          <span className="block text-[11px] font-medium text-ink-soft">
                            {trx.paymentMethod} · {trx.paymentStatus}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <button
                            type="button"
                            onClick={() => setHandoverTarget(trx)}
                            className="inline-flex min-h-[38px] items-center rounded-xl bg-primary px-4 py-2 text-xs font-bold text-on-primary hover:bg-on-canvas/85 cursor-pointer"
                          >
                            Proses Penyerahan
                          </button>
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

      {/* PENGEMBALIAN MOTOR */}
      {activeView === 'pengembalian' && (
        <div className="flex flex-col gap-6">
          <p className="text-sm text-ink-soft">
            Catat kondisi akhir motor saat dikembalikan. Sistem menghitung denda
            keterlambatan otomatis sebesar tarif harian motor apabila tanggal kembali aktual
            melewati batas pengembalian.
          </p>

          <div className="rounded-[22px] border border-line bg-surface overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-line bg-canvas/60 text-xs text-ink-soft">
                    <th className="py-3.5 px-5 font-bold">Kode Pemesanan</th>
                    <th className="py-3.5 px-4 font-bold">Pelanggan</th>
                    <th className="py-3.5 px-4 font-bold">Motor & KM Awal</th>
                    <th className="py-3.5 px-4 font-bold">Batas Pengembalian</th>
                    <th className="py-3.5 px-4 font-bold">Estimasi Tagihan & Denda</th>
                    <th className="py-3.5 px-5 text-right font-bold">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {queues.activeRentals.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-sm text-ink-soft">
                        Tidak ada unit yang sedang disewa saat ini.
                      </td>
                    </tr>
                  ) : (
                    queues.activeRentals.map((trx) => {
                      const est = calculateLatePenalty(
                        trx.endDate,
                        TODAY_ISO,
                        trx.dailyRate
                      );
                      return (
                        <tr key={trx.id} className="hover:bg-canvas/40">
                          <td className="py-3.5 px-5 tabular-nums font-bold text-on-surface whitespace-nowrap">
                            {trx.bookingCode}
                          </td>
                          <td className="py-3.5 px-4 text-on-surface">
                            {trx.customerName}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="block font-semibold text-on-surface">
                              {trx.motorName}
                            </span>
                            <span className="block text-xs text-ink-soft tabular-nums">
                              {trx.motorPlate} · Awal:{' '}
                              {formatKm(trx.handover?.odometerKm ?? 0)}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 tabular-nums whitespace-nowrap">
                            <span className="block font-semibold text-on-surface">
                              {formatDateID(trx.endDate)}
                            </span>
                            <div className="mt-1">
                              <StatusBadge
                                status={est.isLate ? 'Terlambat' : 'Tepat Waktu'}
                                compact
                              />
                            </div>
                          </td>
                          <td className="py-3.5 px-4 tabular-nums whitespace-nowrap">
                            <span className="block font-bold text-on-surface">
                              {formatIDR(trx.baseTotal + est.penaltyAmount)}
                            </span>
                            <span className="block text-xs text-ink-soft">
                              {est.isLate
                                ? `Sewa ${formatIDR(trx.baseTotal)} + Denda ${est.lateDays}h (${formatIDR(est.penaltyAmount)})`
                                : `Sewa dasar ${formatIDR(trx.baseTotal)}`}
                            </span>
                          </td>
                          <td className="py-3.5 px-5 text-right">
                            <button
                              type="button"
                              onClick={() => setReturnTarget(trx)}
                              className="inline-flex min-h-[38px] items-center rounded-xl bg-primary px-4 py-2 text-xs font-bold text-on-primary hover:bg-on-canvas/85 cursor-pointer"
                            >
                              Proses Pengembalian
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* RIWAYAT TUGAS */}
      {activeView === 'riwayat' && (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'Semua', label: 'Semua Aktivitas' },
                  { id: 'Penyerahan', label: 'Penyerahan Motor' },
                  { id: 'Pengembalian', label: 'Pengembalian Motor' },
                ] as const
              ).map((chip) => {
                const active = taskFilter === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setTaskFilter(chip.id)}
                    className={`min-h-[40px] rounded-full px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                      active
                        ? 'bg-primary text-on-primary'
                        : 'border border-line bg-surface text-on-surface hover:bg-surface-muted'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
            <span className="tabular-nums text-xs font-bold text-on-surface">
              {taskHistoryRows.length} catatan tugas
            </span>
          </div>

          <div className="rounded-[22px] border border-line bg-surface overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-line bg-canvas/60 text-xs text-ink-soft">
                    <th className="py-3.5 px-5 font-bold">Kode</th>
                    <th className="py-3.5 px-4 font-bold">Aktivitas</th>
                    <th className="py-3.5 px-4 font-bold">Pelanggan & Motor</th>
                    <th className="py-3.5 px-4 font-bold">Tanggal & Jam</th>
                    <th className="py-3.5 px-4 font-bold">Kilometer</th>
                    <th className="py-3.5 px-4 font-bold">Total & Denda</th>
                    <th className="py-3.5 px-5 font-bold">Catatan Kondisi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {taskHistoryRows.map((row) => (
                    <tr key={row.id} className="hover:bg-canvas/40">
                      <td className="py-3.5 px-5 tabular-nums font-bold text-on-surface whitespace-nowrap">
                        {row.bookingCode}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StatusBadge
                          status={row.kind === 'Pengembalian' ? 'Selesai' : 'Berjalan'}
                          compact
                        />
                        <span className="block mt-1 text-xs font-semibold text-on-surface">
                          {row.kind}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="block font-semibold text-on-surface">
                          {row.customerName}
                        </span>
                        <span className="block text-xs text-ink-soft">{row.motorName}</span>
                      </td>
                      <td className="py-3.5 px-4 tabular-nums text-xs text-ink-soft whitespace-nowrap">
                        {row.dateTime}
                      </td>
                      <td className="py-3.5 px-4 tabular-nums font-semibold text-on-surface whitespace-nowrap">
                        {formatKm(row.odometerKm)}
                      </td>
                      <td className="py-3.5 px-4 tabular-nums whitespace-nowrap">
                        <span className="block font-bold text-on-surface">
                          {formatIDR(row.finalTotal)}
                        </span>
                        {row.penaltyAmount > 0 && (
                          <span className="block text-[11px] font-semibold text-on-danger-surface">
                            Denda {row.lateDays}h: {formatIDR(row.penaltyAmount)}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-xs text-ink-soft max-w-xs">
                        {row.notes || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {verifyTarget && (
        <VerificationModal
          transaction={verifyTarget}
          verifierRole="Petugas Rental"
          onClose={() => setVerifyTarget(null)}
        />
      )}
      {handoverTarget && (
        <HandoverModal
          transaction={handoverTarget}
          officerRole="Petugas Rental"
          onClose={() => setHandoverTarget(null)}
        />
      )}
      {returnTarget && (
        <ReturnModal
          transaction={returnTarget}
          officerRole="Petugas Rental"
          onClose={() => setReturnTarget(null)}
        />
      )}
    </StaffShell>
  );
}
