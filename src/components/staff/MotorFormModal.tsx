import { useState } from 'react';
import { ASSET_IMAGES } from '../../data/seedData';
import { useRentalStore } from '../../store/useRentalStore';
import { MotorCategory, MotorStatus, MotorUnit } from '../../types/rental';
import { MotorVisual } from '../shared/MotorVisual';

interface MotorFormModalProps {
  motor: MotorUnit | null;
  onClose: () => void;
}

const IMAGE_PRESETS = [
  { label: 'Foto Honda Vario 160', value: ASSET_IMAGES.vario160 },
  { label: 'Foto Yamaha NMAX', value: ASSET_IMAGES.nmax },
  { label: 'Foto Honda Beat', value: ASSET_IMAGES.beat },
  { label: 'Foto Honda CB150R', value: ASSET_IMAGES.cb150r },
  { label: 'Foto Honda Supra GTR 150', value: ASSET_IMAGES.supraGtr150 },
];

export function MotorFormModal({ motor, onClose }: MotorFormModalProps) {
  const { saveMotor } = useRentalStore();
  const isEdit = Boolean(motor);

  const [name, setName] = useState(motor?.name || '');
  const [category, setCategory] = useState<MotorCategory>(motor?.category || 'Matic');
  const [plateNumber, setPlateNumber] = useState(motor?.plateNumber || '');
  const [year, setYear] = useState(String(motor?.year || 2024));
  const [cc, setCc] = useState(String(motor?.cc || 150));
  const [transmission, setTransmission] = useState(motor?.transmission || 'Automatic');
  const [seatCapacity, setSeatCapacity] = useState(String(motor?.seatCapacity || 2));
  const [dailyRate, setDailyRate] = useState(String(motor?.dailyRate || 120000));
  const [status, setStatus] = useState<MotorStatus>(motor?.status || 'Tersedia');
  const [odometerKm, setOdometerKm] = useState(String(motor?.odometerKm || 0));
  const [description, setDescription] = useState(
    motor?.description ||
      'Motor dalam kondisi terawat untuk mobilitas harian dan perjalanan dalam kota.'
  );
  const [imageUrl, setImageUrl] = useState(motor?.imageUrl || ASSET_IMAGES.vario160);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !plateNumber.trim()) return;

    saveMotor({
      id: motor?.id,
      name: name.trim(),
      category,
      plateNumber: plateNumber.trim().toUpperCase(),
      year: Number(year) || 2024,
      cc: Number(cc) || 150,
      transmission: transmission.trim() || 'Automatic',
      seatCapacity: Number(seatCapacity) || 2,
      dailyRate: Number(dailyRate) || 100000,
      status,
      odometerKm: Number(odometerKm) || 0,
      description: description.trim(),
      imageUrl,
      imageAlt: `Foto ${name.trim()}`,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-on-canvas/40 p-4 overflow-y-auto">
      <div className="w-full max-w-2xl rounded-[24px] border border-line bg-surface p-6 sm:p-8 shadow-[0_12px_40px_rgba(24,24,24,0.14)] my-auto">
        <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
          <div>
            <span className="text-xs font-bold text-ink-soft">
              Manajemen Kendaraan · Admin Rental
            </span>
            <h2 className="mt-1 text-xl font-extrabold text-on-surface">
              {isEdit ? `Edit Motor — ${motor?.name}` : 'Tambah Motor'}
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

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            <div className="sm:col-span-4 aspect-[4/3] overflow-hidden rounded-2xl border border-line bg-surface-muted">
              <MotorVisual
                imageUrl={imageUrl}
                alt={name || 'Pratinjau foto motor'}
                category={category}
              />
            </div>
            <div className="sm:col-span-8 flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="mName" className="text-xs font-bold text-on-surface">
                  Nama motor
                </label>
                <input
                  id="mName"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Honda Vario 160"
                  className="h-11 rounded-xl border border-line bg-surface px-3.5 text-sm text-on-surface focus:border-primary focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="mImage" className="text-xs font-bold text-on-surface">
                  Foto unit motor
                </label>
                <select
                  id="mImage"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="h-11 rounded-xl border border-line bg-surface px-3.5 text-sm text-on-surface focus:border-primary focus:outline-none"
                >
                  {IMAGE_PRESETS.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="mCat" className="text-xs font-bold text-on-surface">
                Kategori motor
              </label>
              <select
                id="mCat"
                value={category}
                onChange={(e) => setCategory(e.target.value as MotorCategory)}
                className="h-11 rounded-xl border border-line bg-surface px-3.5 text-sm text-on-surface focus:border-primary focus:outline-none"
              >
                <option value="Matic">Matic</option>
                <option value="Manual">Manual</option>
                <option value="Sport">Sport</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="mPlate" className="text-xs font-bold text-on-surface">
                Nomor polisi
              </label>
              <input
                id="mPlate"
                type="text"
                required
                value={plateNumber}
                onChange={(e) => setPlateNumber(e.target.value)}
                placeholder="AB 1234 CD"
                className="tabular-nums h-11 rounded-xl border border-line bg-surface px-3.5 text-sm text-on-surface focus:border-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="mStatus" className="text-xs font-bold text-on-surface">
                Status motor
              </label>
              <select
                id="mStatus"
                value={status}
                onChange={(e) => setStatus(e.target.value as MotorStatus)}
                className="h-11 rounded-xl border border-line bg-surface px-3.5 text-sm text-on-surface focus:border-primary focus:outline-none"
              >
                <option value="Tersedia">Tersedia</option>
                <option value="Disewa">Disewa</option>
                <option value="Perawatan">Perawatan</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="mCc" className="text-xs font-bold text-on-surface">
                Kapasitas mesin (cc)
              </label>
              <input
                id="mCc"
                type="number"
                required
                value={cc}
                onChange={(e) => setCc(e.target.value)}
                className="tabular-nums h-11 rounded-xl border border-line bg-surface px-3.5 text-sm text-on-surface focus:border-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="mTrans" className="text-xs font-bold text-on-surface">
                Transmisi
              </label>
              <input
                id="mTrans"
                type="text"
                required
                value={transmission}
                onChange={(e) => setTransmission(e.target.value)}
                className="h-11 rounded-xl border border-line bg-surface px-3.5 text-sm text-on-surface focus:border-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="mYear" className="text-xs font-bold text-on-surface">
                Tahun
              </label>
              <input
                id="mYear"
                type="number"
                required
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="tabular-nums h-11 rounded-xl border border-line bg-surface px-3.5 text-sm text-on-surface focus:border-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="mRate" className="text-xs font-bold text-on-surface">
                Harga sewa / hari (Rp)
              </label>
              <input
                id="mRate"
                type="number"
                required
                min={10000}
                step={5000}
                value={dailyRate}
                onChange={(e) => setDailyRate(e.target.value)}
                className="tabular-nums h-11 rounded-xl border border-line bg-surface px-3.5 text-sm text-on-surface focus:border-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="mKm" className="text-xs font-bold text-on-surface">
                Odometer saat ini (km)
              </label>
              <input
                id="mKm"
                type="number"
                required
                min={0}
                value={odometerKm}
                onChange={(e) => setOdometerKm(e.target.value)}
                className="tabular-nums h-11 rounded-xl border border-line bg-surface px-3.5 text-sm text-on-surface focus:border-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="mSeat" className="text-xs font-bold text-on-surface">
                Kapasitas jok
              </label>
              <input
                id="mSeat"
                type="number"
                required
                min={1}
                max={3}
                value={seatCapacity}
                onChange={(e) => setSeatCapacity(e.target.value)}
                className="tabular-nums h-11 rounded-xl border border-line bg-surface px-3.5 text-sm text-on-surface focus:border-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-3">
              <label htmlFor="mDesc" className="text-xs font-bold text-on-surface">
                Deskripsi & spesifikasi singkat
              </label>
              <textarea
                id="mDesc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="rounded-xl border border-line bg-surface p-3 text-sm text-on-surface focus:border-primary focus:outline-none"
              />
            </div>
          </div>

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
              Simpan Data Motor
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
