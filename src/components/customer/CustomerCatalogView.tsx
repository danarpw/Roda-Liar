import { useMemo, useState } from 'react';
import { ASSET_IMAGES } from '../../data/seedData';
import { useRentalStore } from '../../store/useRentalStore';
import { MotorCategory, MotorUnit } from '../../types/rental';
import { formatIDR } from '../../utils/rentalCalc';
import { MotorVisual } from '../shared/MotorVisual';
import { StatusBadge } from '../shared/StatusBadge';

interface CustomerCatalogViewProps {
  startDate: string;
  endDate: string;
  onChangeDates: (start: string, end: string) => void;
  onSelectDetail: (motor: MotorUnit) => void;
  onSelectBook: (motor: MotorUnit) => void;
  onOpenOrders: () => void;
}

const CATEGORIES: Array<'Semua' | MotorCategory> = ['Semua', 'Matic', 'Manual', 'Sport'];

export function CustomerCatalogView({
  startDate,
  endDate,
  onChangeDates,
  onSelectDetail,
  onSelectBook,
  onOpenOrders,
}: CustomerCatalogViewProps) {
  const { motors, showToast } = useRentalStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'Semua' | MotorCategory>('Semua');

  const filteredMotors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return motors.filter((motor) => {
      const matchesCategory =
        selectedCategory === 'Semua' || motor.category === selectedCategory;
      const matchesQuery =
        !q ||
        motor.name.toLowerCase().includes(q) ||
        motor.category.toLowerCase().includes(q) ||
        motor.transmission.toLowerCase().includes(q) ||
        motor.plateNumber.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [motors, searchQuery, selectedCategory]);

  const availableCount = useMemo(
    () => filteredMotors.filter((m) => m.status === 'Tersedia').length,
    [filteredMotors]
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    document.getElementById('katalogSection')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="flex flex-col gap-10 sm:gap-12">
      {/* Split Editorial Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between rounded-[24px] border border-line bg-surface p-6 sm:p-10">
          <div className="flex flex-col gap-4">
            <span className="text-xs font-bold tracking-wide text-ink-soft">
              Penyewaan Motor · Agung Motor
            </span>
            <h1 className="headline-balance text-[32px] leading-[36px] sm:text-[48px] sm:leading-[52px] font-extrabold tracking-[-0.03em] text-on-surface">
              Perjalanan dimulai dari sini.
            </h1>
            <p className="max-w-xl text-sm sm:text-base leading-relaxed text-ink-soft">
              Pilih motor, tentukan tanggal sewa, dan ajukan pemesanan tanpa perlu login.
              Seluruh pengajuan diperiksa terlebih dahulu oleh Admin Rental atau Petugas Rental.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() =>
                document
                  .getElementById('katalogSection')
                  ?.scrollIntoView({ behavior: 'smooth' })
              }
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-primary px-6 py-3 text-sm font-bold text-on-primary hover:bg-on-canvas/85 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Cari Motor</span>
              <span className="material-symbols-outlined text-[18px]">arrow_outward</span>
            </button>
            <button
              type="button"
              onClick={onOpenOrders}
              className="inline-flex min-h-[44px] items-center px-2 py-2 text-sm font-semibold text-on-surface underline underline-offset-4 hover:text-ink-soft transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Jelajahi & pantau pesanan tanpa login
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 relative min-h-[260px] lg:min-h-[380px] overflow-hidden rounded-[24px] border border-line bg-surface-muted">
          <img
            src={ASSET_IMAGES.heroStreet}
            alt="Foto motor monokrom di jalan perkotaan"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-on-canvas/80 via-on-canvas/35 to-transparent p-6">
            <p className="text-xs font-semibold tracking-wide text-on-primary">
              AGUNG MOTOR — Sistem Informasi Penyewaan Motor
            </p>
          </div>
        </div>
      </section>

      {/* Full-width Search & Date Strip */}
      <form
        onSubmit={handleSearchSubmit}
        className="rounded-[20px] border border-line bg-surface p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
      >
        <div className="md:col-span-5 flex flex-col gap-1.5">
          <label htmlFor="searchInput" className="text-xs font-bold text-on-surface">
            Pencarian unit
          </label>
          <div className="relative flex items-center">
            <span className="material-symbols-outlined pointer-events-none absolute left-3.5 text-[20px] text-muted">
              search
            </span>
            <input
              id="searchInput"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari motor atau tipe motor"
              className="h-11 w-full rounded-xl border border-line bg-surface pl-10 pr-4 text-sm text-on-surface placeholder:text-muted focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="md:col-span-3 flex flex-col gap-1.5">
          <label htmlFor="startDate" className="text-xs font-bold text-on-surface">
            Tanggal Mulai
          </label>
          <input
            id="startDate"
            type="date"
            value={startDate}
            onChange={(e) => onChangeDates(e.target.value, endDate)}
            className="tabular-nums h-11 w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-on-surface focus:border-primary focus:outline-none"
          />
        </div>

        <div className="md:col-span-3 flex flex-col gap-1.5">
          <label htmlFor="endDate" className="text-xs font-bold text-on-surface">
            Tanggal Kembali
          </label>
          <input
            id="endDate"
            type="date"
            value={endDate}
            min={startDate}
            onChange={(e) => onChangeDates(startDate, e.target.value)}
            className="tabular-nums h-11 w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-on-surface focus:border-primary focus:outline-none"
          />
        </div>

        <div className="md:col-span-1">
          <button
            type="submit"
            className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-primary px-4 text-sm font-bold text-on-primary hover:bg-on-canvas/85 transition-colors cursor-pointer"
          >
            Cari
          </button>
        </div>
      </form>

      {/* Catalog Section */}
      <section id="katalogSection" className="flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-[34px] sm:leading-[40px] font-extrabold tracking-tight text-on-canvas">
              Motor Tersedia
            </h2>
            <p className="mt-1 text-sm text-ink-soft tabular-nums">
              {filteredMotors.length} unit ditampilkan · {availableCount} unit siap disewa
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter kategori motor"
            className="flex flex-wrap items-center gap-2"
          >
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[44px] rounded-full px-5 py-2 text-xs font-bold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-primary text-on-primary'
                      : 'border border-line bg-surface text-on-surface hover:bg-surface-muted'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {filteredMotors.length === 0 ? (
          <div className="rounded-[24px] border border-line bg-surface p-10 text-center flex flex-col items-center gap-3">
            <span className="material-symbols-outlined text-[36px] text-muted">
              two_wheeler
            </span>
            <h3 className="text-lg font-bold text-on-surface">Motor tidak ditemukan</h3>
            <p className="text-sm text-ink-soft max-w-md">
              Coba kata kunci pencarian lain atau pilih kategori berbeda.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('Semua');
              }}
              className="mt-2 inline-flex min-h-[44px] items-center rounded-2xl bg-primary px-5 py-2.5 text-xs font-bold text-on-primary hover:bg-on-canvas/85 transition-colors cursor-pointer"
            >
              Tampilkan Semua Motor
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredMotors.map((motor) => {
              const isAvailable = motor.status === 'Tersedia';
              return (
                <article
                  key={motor.id}
                  className="group flex flex-col overflow-hidden rounded-[22px] border border-line bg-surface transition-transform duration-150 hover:-translate-y-0.5"
                >
                  <button
                    type="button"
                    onClick={() => onSelectDetail(motor)}
                    className="aspect-[4/3] w-full overflow-hidden bg-surface-muted text-left cursor-pointer"
                  >
                    <MotorVisual
                      imageUrl={motor.imageUrl}
                      alt={motor.imageAlt}
                      category={motor.category}
                      className="transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </button>

                  <div className="flex flex-1 flex-col justify-between gap-5 p-6">
                    <div className="flex flex-col gap-2">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex flex-col gap-1">
                          <span className="text-xs font-semibold text-ink-soft">
                            {motor.category} · {motor.year}
                          </span>
                          <h3 className="text-xl font-bold tracking-tight text-on-surface">
                            {motor.name}
                          </h3>
                        </div>
                        <StatusBadge status={motor.status} compact />
                      </div>

                      <p className="text-xs sm:text-sm text-ink-soft tabular-nums">
                        {motor.cc} cc · {motor.transmission} · {motor.plateNumber}
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-t border-line pt-4">
                      <div>
                        <span className="block text-xs text-ink-soft">
                          Harga sewa / hari
                        </span>
                        <span className="tabular-nums text-lg font-extrabold text-on-surface">
                          {formatIDR(motor.dailyRate)} / hari
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => onSelectDetail(motor)}
                          className="inline-flex min-h-[44px] items-center justify-center rounded-2xl border border-line bg-surface px-4 py-2 text-xs font-bold text-on-surface hover:bg-surface-muted transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Lihat Detail
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (!isAvailable) {
                              showToast(
                                `Unit ${motor.name} saat ini berstatus ${motor.status}.`
                              );
                              return;
                            }
                            onSelectBook(motor);
                          }}
                          className={`inline-flex min-h-[44px] items-center justify-center rounded-2xl px-5 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            isAvailable
                              ? 'bg-primary text-on-primary hover:bg-on-canvas/85'
                              : 'border border-line bg-surface-muted text-muted'
                          }`}
                        >
                          {isAvailable ? 'Pesan' : motor.status}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
