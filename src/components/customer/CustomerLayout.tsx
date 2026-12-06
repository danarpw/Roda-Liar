import React from 'react';

export type CustomerPage = 'katalog' | 'detail' | 'booking' | 'pesanan' | 'login';

interface CustomerLayoutProps {
  activePage: CustomerPage;
  onNavigate: (page: CustomerPage) => void;
  focusedHeader?: boolean;
  backLabel?: string;
  onBack?: () => void;
  children: React.ReactNode;
}

export function CustomerLayout({
  activePage,
  onNavigate,
  focusedHeader = false,
  backLabel,
  onBack,
  children,
}: CustomerLayoutProps) {
  return (
    <div className="min-h-screen bg-canvas text-on-canvas flex flex-col">
      {focusedHeader ? (
        <header className="sticky top-0 z-30 border-b border-line bg-canvas/95 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-8">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-on-canvas hover:text-ink-soft transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">arrow_back</span>
              <span>{backLabel || 'Kembali'}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('katalog')}
              className="inline-flex items-center gap-2.5 text-base font-extrabold tracking-tight text-on-canvas whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[22px]">two_wheeler</span>
              <span>AGUNG MOTOR</span>
            </button>
          </div>
        </header>
      ) : (
        <header className="sticky top-0 z-30 border-b border-line bg-canvas/95 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-4 sm:px-8">
            {/* Zone 1: Brand wordmark */}
            <button
              type="button"
              onClick={() => onNavigate('katalog')}
              className="inline-flex items-center gap-2.5 text-base font-extrabold tracking-tight text-on-canvas whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[22px]">two_wheeler</span>
              <span>AGUNG MOTOR</span>
            </button>

            {/* Zone 2: Clean single-line text nav links */}
            <nav
              aria-label="Navigasi utama"
              className="hidden md:flex items-center gap-8 text-sm font-semibold"
            >
              <button
                type="button"
                onClick={() => {
                  onNavigate('katalog');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activePage === 'katalog'
                    ? 'text-on-canvas underline underline-offset-8 decoration-2'
                    : 'text-ink-soft hover:text-on-canvas'
                }`}
              >
                Beranda
              </button>
              <button
                type="button"
                onClick={() => {
                  onNavigate('katalog');
                  window.setTimeout(() => {
                    document
                      .getElementById('katalogSection')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }, 50);
                }}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activePage === 'detail'
                    ? 'text-on-canvas underline underline-offset-8 decoration-2'
                    : 'text-ink-soft hover:text-on-canvas'
                }`}
              >
                Motor
              </button>
              <button
                type="button"
                onClick={() => onNavigate('pesanan')}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activePage === 'pesanan'
                    ? 'text-on-canvas underline underline-offset-8 decoration-2'
                    : 'text-ink-soft hover:text-on-canvas'
                }`}
              >
                Pesanan Saya
              </button>
            </nav>

            {/* Zone 3: Single primary action */}
            <div className="flex items-center shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className="inline-flex min-h-[40px] items-center justify-center rounded-2xl bg-primary px-4 py-2 text-xs font-bold text-on-primary hover:bg-on-canvas/85 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Login Internal
              </button>
            </div>
          </div>
        </header>
      )}

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 sm:px-8 py-6 sm:py-10 pb-24 md:pb-12">
        {children}
      </main>

      <footer className="hidden md:block border-t border-line bg-canvas">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-8 py-6 text-xs text-ink-soft">
          <span>AGUNG MOTOR · Penyewaan Motor · Roda Rental</span>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => onNavigate('pesanan')}
              className="hover:text-on-canvas transition-colors cursor-pointer"
            >
              Pantau Pesanan
            </button>
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="hover:text-on-canvas transition-colors cursor-pointer"
            >
              Area Staf Internal
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation (4 items, compact height <= 64px) */}
      <nav
        aria-label="Navigasi bawah mobile"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-line bg-surface/95 backdrop-blur-md"
      >
        <div className="grid grid-cols-4 h-16">
          <button
            type="button"
            onClick={() => {
              onNavigate('katalog');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer ${
              activePage === 'katalog' ? 'text-on-canvas' : 'text-muted'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">home</span>
            <span>Beranda</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onNavigate('katalog');
              window.setTimeout(() => {
                document
                  .getElementById('katalogSection')
                  ?.scrollIntoView({ behavior: 'smooth' });
              }, 50);
            }}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer ${
              activePage === 'detail' || activePage === 'booking'
                ? 'text-on-canvas'
                : 'text-muted'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">two_wheeler</span>
            <span>Motor</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('pesanan')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer ${
              activePage === 'pesanan' ? 'text-on-canvas' : 'text-muted'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">receipt_long</span>
            <span>Pesanan</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer ${
              activePage === 'login' ? 'text-on-canvas' : 'text-muted'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">person</span>
            <span>Staf</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
