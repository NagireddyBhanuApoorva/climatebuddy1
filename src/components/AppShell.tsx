import { useState, type ReactNode } from 'react';
import {
  Calculator,
  History,
  Info,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  Menu,
  Moon,
  Plus,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import { BrandMark, UserAvatar } from './BrandMark.tsx';
import { getCopy } from '../lib/i18n.ts';
import type { AppPage, ThemeMode, UserProfile } from '../types/climate.ts';

interface AppShellProps {
  user: UserProfile;
  currentPage: AppPage;
  onNavigate: (page: AppPage) => void;
  onToggleTheme: (next: ThemeMode) => void;
  onLogout: () => void;
  children: ReactNode;
}

export function AppShell({
  user,
  currentPage,
  onNavigate,
  onToggleTheme,
  onLogout,
  children,
}: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const copy = getCopy(user.language);

  const navItems: Array<{ id: AppPage; label: string; Icon: typeof LayoutDashboard }> = [
    { id: 'dashboard', label: copy.nav.dashboard, Icon: LayoutDashboard },
    { id: 'calculator', label: copy.nav.calculator, Icon: Calculator },
    { id: 'tips', label: copy.nav.tips, Icon: Lightbulb },
    { id: 'history', label: copy.nav.history, Icon: History },
    { id: 'about', label: copy.nav.about, Icon: Info },
    { id: 'settings', label: copy.nav.settings, Icon: Settings },
  ];

  const activeTitle =
    navItems.find((item) => item.id === currentPage)?.label ?? copy.nav.dashboard;

  const handleSelect = (page: AppPage) => {
    setSidebarOpen(false);
    onNavigate(page);
  };

  return (
    <div className="min-h-screen flex bg-[#f7f9f6] dark:bg-[#09130e] text-emerald-950 dark:text-emerald-50">
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/45 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-[#101f17] border-r border-emerald-200/80 dark:border-emerald-900 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 border-b border-emerald-100 dark:border-emerald-900 flex items-center justify-between">
          <BrandMark onClick={() => handleSelect('dashboard')} />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden p-1.5 rounded-lg text-emerald-800 dark:text-emerald-200 hover:bg-emerald-50 dark:hover:bg-emerald-900/50 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Profile Summary */}
        <div className="px-4 py-4 border-b border-emerald-100 dark:border-emerald-900">
          <div className="flex items-center gap-3">
            <UserAvatar avatarUrl={user.avatarUrl} fullName={user.fullName} size="md" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-emerald-950 dark:text-emerald-50 truncate">
                {user.fullName}
              </p>
              <p className="text-xs font-mono-num text-emerald-700 dark:text-emerald-400">
                {user.ecoPoints} Eco Points
              </p>
            </div>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map(({ id, label, Icon }) => {
            const active = currentPage === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelect(id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-emerald-900 dark:bg-emerald-500 text-white dark:text-emerald-950 font-semibold'
                    : 'text-emerald-900/80 dark:text-emerald-100/80 hover:bg-emerald-50 dark:hover:bg-emerald-900/40'
                }`}
              >
                <Icon className="w-4.5 h-4.5 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-3 border-t border-emerald-100 dark:border-emerald-900">
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
          >
            <LogOut className="w-4.5 h-4.5 shrink-0" />
            <span>{copy.nav.logout}</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 border-b border-emerald-200/80 dark:border-emerald-900 bg-[#f7f9f6]/90 dark:bg-[#09130e]/90 backdrop-blur-md px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation sidebar"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-emerald-700/70 dark:text-emerald-300/70">
                ClimateBuddy
              </span>
              <span className="hidden sm:inline text-emerald-400 dark:text-emerald-700">/</span>
              <span className="font-display font-bold text-base sm:text-lg text-emerald-950 dark:text-emerald-50 truncate">
                {activeTitle}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onToggleTheme(user.theme === 'dark' ? 'light' : 'dark')}
              aria-label={user.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-[#101f17] text-emerald-900 dark:text-emerald-100 hover:bg-emerald-50 dark:hover:bg-emerald-900/50 transition-colors cursor-pointer"
            >
              {user.theme === 'dark' ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
            </button>

            {currentPage !== 'calculator' && (
              <button
                type="button"
                onClick={() => onNavigate('calculator')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-900 dark:bg-emerald-500 text-white dark:text-emerald-950 text-xs sm:text-sm font-semibold hover:bg-emerald-800 dark:hover:bg-emerald-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{copy.dashboard.calcButton}</span>
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
