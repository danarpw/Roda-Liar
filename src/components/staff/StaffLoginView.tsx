import { useState } from 'react';
import { ASSET_IMAGES } from '../../data/seedData';
import { useRentalStore } from '../../store/useRentalStore';
import { StaffRole } from '../../types/rental';

interface StaffLoginViewProps {
  onBackToCatalog: () => void;
  onSuccessLogin: (role: StaffRole) => void;
}

const ROLE_OPTIONS: Array<{
  role: StaffRole;
  label: string;
  username: string;
  desc: string;
}> = [
  {
    role: 'admin',
    label: 'Admin Rental',
    username: 'admin.agung',
    desc: 'Kelola armada, verifikasi pemesanan/pembayaran, dan pantau riwayat.',
  },
  {
    role: 'petugas',
    label: 'Petugas Rental',
    username: 'petugas.agung',
    desc: 'Verifikasi pesanan, serah-terima unit, akses keuangan, dan denda otomatis.',
  },
  {
    role: 'pemilik',
    label: 'Pemilik Rental',
    username: 'pemilik.agung',
    desc: 'Laporan pendapatan terverifikasi dan performa armada (read-only).',
  },
];

export function StaffLoginView({
  onBackToCatalog,
  onSuccessLogin,
}: StaffLoginViewProps) {
  const { loginStaff, resetDemoData, showToast } = useRentalStore();
  const [selectedRole, setSelectedRole] = useState<StaffRole>('admin');
  const [username, setUsername] = useState('admin.agung');
  const [password, setPassword] = useState('agungmotor2026');
  const [errorText, setErrorText] = useState<string | null>(null);

  const handleSelectRole = (role: StaffRole) => {
    setSelectedRole(role);
    const match = ROLE_OPTIONS.find((r) => r.role === role);
    if (match) {
      setUsername(match.username);
      setPassword('agungmotor2026');
    }
    setErrorText(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setErrorText('Masukkan username dan password staf untuk melanjutkan.');
      return;
    }
    setErrorText(null);
    loginStaff(selectedRole);
    const label = ROLE_OPTIONS.find((r) => r.role === selectedRole)?.label ?? 'Staf';
    showToast(`Masuk ke panel ${label}.`);
    onSuccessLogin(selectedRole);
  };

  return (
    <div className="min-h-screen bg-canvas text-on-canvas flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-[1040px] grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-[24px] border border-line bg-surface">
        {/* Left Visual Panel */}
        <div className="lg:col-span-5 relative min-h-[220px] lg:min-h-[600px] bg-primary text-on-primary overflow-hidden flex flex-col justify-between p-6 sm:p-8">
          <img
            src={ASSET_IMAGES.loginHandlebar}
            alt="Detail stang motor monokrom"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-on-canvas via-on-canvas/55 to-on-canvas/35" />

          <div className="relative z-10 flex items-center gap-2.5 text-sm font-extrabold tracking-tight">
            <span className="material-symbols-outlined text-[20px]">two_wheeler</span>
            <span>AGUNG MOTOR</span>
          </div>

          <div className="relative z-10 flex flex-col gap-2">
            <span className="text-xs font-bold tracking-wide text-on-primary/80">
              Area khusus staf
            </span>
            <h1 className="headline-balance text-2xl sm:text-3xl font-extrabold leading-tight tracking-tight text-on-primary">
              Kelola operasional rental dengan teratur.
            </h1>
            <p className="text-xs text-on-primary/80 leading-relaxed">
              Simulasi akses internal untuk Admin Rental, Petugas Rental, dan Pemilik Rental.
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between gap-6">
          <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={onBackToCatalog}
                className="inline-flex min-h-[44px] items-center gap-2 text-xs sm:text-sm font-semibold text-on-surface hover:text-ink-soft transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">arrow_back</span>
                <span>Kembali ke Beranda</span>
              </button>

              <button
                type="button"
                onClick={resetDemoData}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-line px-3 py-1.5 text-xs font-semibold text-ink-soft hover:bg-surface-muted transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">refresh</span>
                <span>Reset Data Demo</span>
              </button>
            </div>

            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-on-surface">
                Login Internal
              </h2>
              <p className="mt-1.5 text-sm text-ink-soft leading-relaxed">
                Akses ini disediakan khusus bagi staf Agung Motor yang berwenang. Pelanggan
                tidak perlu masuk untuk melihat katalog atau mengajukan pemesanan.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="roleSelect" className="text-xs font-bold text-on-surface">
                  Role pengguna
                </label>
                <select
                  id="roleSelect"
                  value={selectedRole}
                  onChange={(e) => handleSelectRole(e.target.value as StaffRole)}
                  className="h-11 rounded-xl border border-line bg-surface px-3.5 text-sm font-semibold text-on-surface focus:border-primary focus:outline-none"
                >
                  {ROLE_OPTIONS.map((opt) => (
                    <option key={opt.role} value={opt.role}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-ink-soft">
                  {ROLE_OPTIONS.find((r) => r.role === selectedRole)?.desc}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="staffUsername" className="text-xs font-bold text-on-surface">
                    Username
                  </label>
                  <input
                    id="staffUsername"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Masukkan username"
                    className="h-11 rounded-xl border border-line bg-surface px-3.5 text-sm text-on-surface placeholder:text-muted focus:border-primary focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="staffPassword" className="text-xs font-bold text-on-surface">
                    Password
                  </label>
                  <input
                    id="staffPassword"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan password"
                    className="h-11 rounded-xl border border-line bg-surface px-3.5 text-sm text-on-surface placeholder:text-muted focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              {errorText && (
                <div
                  role="alert"
                  className="rounded-xl border border-danger/20 bg-danger-surface px-4 py-2.5 text-xs font-semibold text-on-danger-surface"
                >
                  {errorText}
                </div>
              )}

              <button
                type="submit"
                className="mt-1 inline-flex min-h-[48px] w-full items-center justify-center rounded-2xl bg-primary px-6 py-3 text-sm font-bold text-on-primary hover:bg-on-canvas/85 transition-colors cursor-pointer"
              >
                Masuk
              </button>
            </form>
          </div>

          <div className="border-t border-line pt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-soft">
            <span>Akses terbatas untuk staf rental (tanpa pendaftaran mandiri).</span>
            <span className="tabular-nums">Demo aktif: isi otomatis per role</span>
          </div>
        </div>
      </div>
    </div>
  );
}
