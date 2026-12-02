import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Loader2, X } from 'lucide-react';
import { AppShell } from './components/AppShell.tsx';
import { apiRequest, setAuthToken } from './lib/api.ts';
import { AboutPage } from './pages/AboutPage.tsx';
import { LoginPage, SignUpPage } from './pages/AuthPages.tsx';
import { CalculatorPage } from './pages/CalculatorPage.tsx';
import { DashboardPage } from './pages/DashboardPage.tsx';
import { EcoTipsPage } from './pages/EcoTipsPage.tsx';
import { HistoryPage } from './pages/HistoryPage.tsx';
import { LandingPage } from './pages/LandingPage.tsx';
import { SettingsPage } from './pages/SettingsPage.tsx';
import type { AppPage, ThemeMode, UserProfile } from './types/climate.ts';

const PROTECTED_PAGES = new Set<AppPage>([
  'dashboard',
  'calculator',
  'tips',
  'history',
  'settings',
]);

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [page, setPage] = useState<AppPage>('landing');
  const [toast, setToast] = useState<string | null>(null);

  // Sync dark mode class on <html>
  useEffect(() => {
    const isDark = user?.theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
  }, [user?.theme]);

  // Restore session if Remember Me cookie is active
  useEffect(() => {
    let active = true;
    const restore = async () => {
      try {
        const res = await apiRequest<{ user: UserProfile }>('/api/auth/me');
        if (active && res.user) {
          setUser(res.user);
          setPage('dashboard');
        }
      } catch {
        // Not signed in
      } finally {
        if (active) setAuthChecking(false);
      }
    };
    restore();
    return () => {
      active = false;
    };
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const navigate = (target: AppPage, hash?: string) => {
    if (PROTECTED_PAGES.has(target) && !user) {
      setPage('login');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setPage(target);
    if (hash) {
      setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleAuthSuccess = (authedUser: UserProfile) => {
    setUser(authedUser);
    setPage('dashboard');
    showToast(`Welcome, ${authedUser.fullName}!`);
  };

  const handleLogout = async () => {
    try {
      await apiRequest<{ ok: boolean }>('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore network error on logout
    }
    setAuthToken(null);
    setUser(null);
    setPage('landing');
    showToast('You have been logged out.');
  };

  const handleToggleTheme = async (nextTheme: ThemeMode) => {
    if (!user) return;
    const optimistic = { ...user, theme: nextTheme };
    setUser(optimistic);
    try {
      const res = await apiRequest<{ user: UserProfile }>('/api/settings/preferences', {
        method: 'PUT',
        body: JSON.stringify({ theme: nextTheme }),
      });
      setUser(res.user);
    } catch {
      setUser(user);
    }
  };

  if (authChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f7f9f6] dark:bg-[#09130e] text-emerald-900 dark:text-emerald-100">
        <div className="flex items-center gap-3 text-sm font-medium">
          <Loader2 className="w-5 h-5 animate-spin text-emerald-700 dark:text-emerald-400" />
          <span>Loading ClimateBuddy...</span>
        </div>
      </div>
    );
  }

  const toastNode = (
    <AnimatePresence>
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.18 }}
          className="fixed bottom-5 right-5 z-50 max-w-sm rounded-xl bg-emerald-950 dark:bg-emerald-500 text-white dark:text-emerald-950 px-4 py-3 shadow-lg flex items-center gap-2.5 text-sm font-medium"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span className="flex-1">{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="p-0.5 opacity-80 hover:opacity-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );

  // Public views
  if (page === 'landing') {
    return (
      <>
        <LandingPage user={user} onNavigate={navigate} />
        {toastNode}
      </>
    );
  }

  if (page === 'login' && !user) {
    return (
      <>
        <LoginPage onAuthSuccess={handleAuthSuccess} onNavigate={navigate} />
        {toastNode}
      </>
    );
  }

  if (page === 'signup' && !user) {
    return (
      <>
        <SignUpPage onAuthSuccess={handleAuthSuccess} onNavigate={navigate} />
        {toastNode}
      </>
    );
  }

  if (page === 'about' && !user) {
    return (
      <>
        <AboutPage user={null} onNavigate={navigate} />
        {toastNode}
      </>
    );
  }

  if (!user) {
    return (
      <>
        <LandingPage user={null} onNavigate={navigate} />
        {toastNode}
      </>
    );
  }

  // Authenticated Sidebar Layout
  const activePage = page === 'login' || page === 'signup' ? 'dashboard' : page;

  return (
    <>
      <AppShell
        user={user}
        currentPage={activePage}
        onNavigate={navigate}
        onToggleTheme={handleToggleTheme}
        onLogout={handleLogout}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activePage}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {activePage === 'dashboard' && <DashboardPage user={user} onNavigate={navigate} />}
            {activePage === 'calculator' && (
              <CalculatorPage
                user={user}
                onUserUpdated={setUser}
                onNavigate={navigate}
                onNotify={showToast}
              />
            )}
            {activePage === 'tips' && (
              <EcoTipsPage user={user} onUserUpdated={setUser} onNotify={showToast} />
            )}
            {activePage === 'history' && (
              <HistoryPage onNavigate={navigate} onNotify={showToast} />
            )}
            {activePage === 'about' && (
              <AboutPage user={user} embedded onNavigate={navigate} />
            )}
            {activePage === 'settings' && (
              <SettingsPage
                user={user}
                onUserUpdated={setUser}
                onAccountDeleted={() => {
                  setAuthToken(null);
                  setUser(null);
                  setPage('landing');
                  showToast('Your account has been permanently deleted.');
                }}
                onNotify={showToast}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </AppShell>
      {toastNode}
    </>
  );
}
