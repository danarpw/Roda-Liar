import { MotorUnit } from '../../types/rental';
import { calculateDays, formatIDR, formatKm } from '../../utils/rentalCalc';
import { MotorVisual } from '../shared/MotorVisual';
import { StatusBadge } from '../shared/StatusBadge';

interface MotorDetailViewProps {
  motor: MotorUnit;
  startDate: string;
  endDate: string;
  onChangeDates: (start: string, end: string) => void;
  onBack: () => void;
  onBook: () => void;
}

export function MotorDetailView({
  motor,
  startDate,
  endDate,
  onChangeDates,
  onBack,
  onBook,
}: MotorDetailViewProps) {
  const days = calculateDays(startDate, endDate);
  const estimateTotal = days * motor.dailyRate;
  const isAvailable = motor.status === 'Tersedia';

  return (
    <div className="flex flex-col gap-6">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-on-canvas hover:text-ink-soft transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]">arrow_back</span>
          <span>Kembali ke Katalog Motor</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Gallery + Specs */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          <div className="aspect-[4/3] overflow-hidden rounded-[24px] border border-line bg-surface-muted">
            <MotorVisual
              imageUrl={motor.imageUrl}
              alt={motor.imageAlt}
              category={motor.category}
            />
          </div>

          <div className="rounded-[20px] border border-line bg-surface p-6">
            <h2 className="text-base font-bold text-on-surface mb-4">
              Spesifikasi singkat
            </h2>
            <dl className="divide-y divide-line text-sm">
              <div className="flex items-center justify-between py-3">
                <dt className="text-ink-soft">Transmisi</dt>
                <dd className="font-semibold text-on-surface">{motor.transmission}</dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-ink-soft">Kapasitas mesin</dt>
                <dd className="font-semibold text-on-surface tabular-nums">
                  {motor.cc} cc
                </dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-ink-soft">Kapasitas jok</dt>
                <dd className="font-semibold text-on-surface tabular-nums">
                  {motor.seatCapacity} orang
                </dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-ink-soft">Nomor polisi</dt>
                <dd className="font-semibold text-on-surface tabular-nums">
                  {motor.plateNumber}
                </dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-ink-soft">Tahun & odometer terakhir</dt>
                <dd className="font-semibold text-on-surface tabular-nums">
                  {motor.year} · {formatKm(motor.odometerKm)}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Right: Contiguous Booking Estimator */}
        <div className="lg:col-span-6 flex flex-col gap-6 rounded-[24px] border border-line bg-surface p-6 sm:p-8">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-bold tracking-wide text-ink-soft">
                Kategori {motor.category}
              </span>
              <StatusBadge status={motor.status} />
            </div>

            <h1 className="headline-balance text-[28px] leading-[32px] sm:text-[34px] sm:leading-[40px] font-extrabold tracking-tight text-on-surface">
              {motor.name}
            </h1>

            <p className="text-sm sm:text-base leading-relaxed text-ink-soft">
              {motor.description}
            </p>
          </div>

          <div className="border-y border-line py-5">
            <span className="block text-xs font-semibold text-ink-soft">
              Harga sewa / hari
            </span>
            <span className="tabular-nums text-2xl sm:text-3xl font-extrabold text-on-surface">
              {formatIDR(motor.dailyRate)} / hari
            </span>
          </div>

          <div className="flex flex-col gap-4 rounded-2xl border border-line bg-canvas p-5">
            <h2 className="text-sm font-bold text-on-surface">Cek tanggal sewa</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="detailStart" className="text-xs font-bold text-on-surface">
                  Tanggal Mulai
                </label>
                <input
                  id="detailStart"
                  type="date"
                  value={startDate}
                  onChange={(e) => onChangeDates(e.target.value, endDate)}
                  className="tabular-nums h-11 rounded-xl border border-line bg-surface px-3 text-sm text-on-surface focus:border-primary focus:outline-none"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="detailEnd" className="text-xs font-bold text-on-surface">
                  Tanggal Kembali
                </label>
                <input
                  id="detailEnd"
                  type="date"
                  value={endDate}
                  min={startDate}
                  onChange={(e) => onChangeDates(startDate, e.target.value)}
                  className="tabular-nums h-11 rounded-xl border border-line bg-surface px-3 text-sm text-on-surface focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-line">
              <span className="text-sm text-ink-soft tabular-nums">
                Estimasi sewa ({days} hari)
              </span>
              <span className="tabular-nums text-xl font-extrabold text-on-surface">
                {formatIDR(estimateTotal)}
              </span>
            </div>
            <p className="text-xs text-ink-soft">
              Keterlambatan pengembalian dikenakan denda otomatis sebesar tarif harian unit (
              <span className="tabular-nums font-semibold">
                {formatIDR(motor.dailyRate)} / hari
              </span>
              ).
            </p>
          </div>

          {!isAvailable && (
            <div className="rounded-2xl border border-line bg-surface-muted p-4 text-xs text-on-surface">
              Unit ini sedang berstatus <strong>{motor.status}</strong>. Silakan pilih unit
              lain yang berstatus Tersedia pada katalog.
            </div>
          )}

          <button
            type="button"
            disabled={!isAvailable}
            onClick={onBook}
            className={`inline-flex min-h-[48px] w-full items-center justify-center rounded-2xl px-6 py-3.5 text-sm font-bold transition-colors ${
              isAvailable
                ? 'bg-primary text-on-primary hover:bg-on-canvas/85 cursor-pointer'
                : 'bg-surface-muted text-muted cursor-not-allowed'
            }`}
          >
            {isAvailable ? 'Ajukan Pemesanan' : `Unit Sedang ${motor.status}`}
          </button>
        </div>
      </div>
    </div>
  );
}
