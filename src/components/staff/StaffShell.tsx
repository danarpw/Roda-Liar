import React from 'react';
import { StaffRoleLabel } from '../../types/rental';

export interface StaffNavItem {
  id: string;
  label: string;
  mobileLabel: string;
  icon: string;
}

interface StaffShellProps {
  roleLabel: StaffRoleLabel;
  roleIcon: string;
  panelKicker: string;
  pageTitle: string;
  navItems: StaffNavItem[];
  activeNav: string;
  onSelectNav: (id: string) => void;
  onLogout: () => void;
  onSwitchPublic: () => void;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
}

export function StaffShell({
  roleLabel,
  roleIcon,
  panelKicker,
  pageTitle,
  navItems,
  activeNav,
  onSelectNav,
  onLogout,
  onSwitchPublic,
  headerAction,
  children,
}: StaffShellProps) {
  return (
    <div className="min-h-screen bg-canvas text-on-canvas flex flex-col md:flex-row">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden md:flex md:w-[260px] md:shrink-0 md:flex-col md:justify-between border-r border-line bg-surface p-5 sticky top-0 h-screen">
        <div className="flex flex-col gap-6">
          <button
            type="button"
            onClick={onSwitchPublic}
            className="flex items-center gap-3 px-2 py-1 text-left cursor-pointer"
          >
            <span className="material-symbols-outlined text-[24px] text-on-surface">
              two_wheeler
            </span>
            <div>
              <span className="block text-sm font-extrabold tracking-tight text-on-surface">
                AGUNG MOTOR
              </span>
              <span className="block text-xs text-ink-soft">{roleLabel}</span>
            </div>
          </button>

          <nav aria-label={`Menu ${roleLabel}`} className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const active = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectNav(item.id)}
                  className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-colors duration-150 cursor-pointer ${
                    active
                      ? 'bg-primary text-on-primary'
                      : 'text-ink-soft hover:bg-surface-muted hover:text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col gap-2 border-t border-line pt-4">
          <button
            type="button"
            onClick={onSwitchPublic}
            className="flex min-h-[40px] w-full items-center gap-3 rounded-xl px-3.5 py-2 text-xs font-semibold text-ink-soft hover:bg-surface-muted hover:text-on-surface transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">storefront</span>
            <span>Lihat Katalog Pelanggan</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-semibold text-on-danger-surface hover:bg-danger-surface transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">logout</span>
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-20 border-b border-line bg-canvas/95 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-8">
            <div className="min-w-0">
              <span className="block text-[11px] font-bold tracking-wide text-ink-soft truncate">
                {panelKicker}
              </span>
              <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-on-canvas truncate">
                {pageTitle}
              </h1>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {headerAction}
              <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-bold text-on-surface whitespace-nowrap">
                <span className="material-symbols-outlined text-[16px]">{roleIcon}</span>
                <span>{roleLabel}</span>
              </span>
              <button
                type="button"
                onClick={onLogout}
                aria-label="Keluar"
                className="md:hidden inline-flex h-[40px] w-[40px] items-center justify-center rounded-full border border-line bg-surface text-on-surface hover:bg-surface-muted cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">logout</span>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 sm:px-8 py-6 sm:py-8 pb-24 md:pb-12">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav
        aria-label={`Navigasi mobile ${roleLabel}`}
        className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-line bg-surface/95 backdrop-blur-md"
      >
        <div
          className={`grid h-16 ${
            navItems.length === 3
              ? 'grid-cols-3'
              : navItems.length === 5
              ? 'grid-cols-5'
              : 'grid-cols-4'
          }`}
        >
          {navItems.map((item) => {
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectNav(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 px-1 text-[10px] font-bold cursor-pointer ${
                  active ? 'text-on-canvas' : 'text-muted'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                <span className="truncate max-w-full">{item.mobileLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
