import { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Calculator,
  Globe2,
  Leaf,
  Lightbulb,
  Menu,
  X,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark.tsx';
import type { AppPage, UserProfile } from '../types/climate.ts';

interface PublicHeaderProps {
  currentPage: AppPage;
  user: UserProfile | null;
  onNavigate: (page: AppPage, hash?: string) => void;
}

export function PublicHeader({ currentPage, user, onNavigate }: PublicHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const go = (page: AppPage, hash?: string) => {
    setMobileOpen(false);
    onNavigate(page, hash);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-200/80 dark:border-emerald-900 bg-[#f7f9f6]/90 dark:bg-[#09130e]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <BrandMark onClick={() => go('landing')} />

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-emerald-900/80 dark:text-emerald-100/80">
          <button
            type="button"
            onClick={() => go('landing')}
            className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-emerald-950 dark:hover:text-white ${
              currentPage === 'landing'
                ? 'text-emerald-950 dark:text-white underline underline-offset-8 decoration-2 decoration-emerald-600'
                : ''
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => go('landing', 'features')}
            className="whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-emerald-950 dark:hover:text-white"
          >
            Features
          </button>
          <button
            type="button"
            onClick={() => go('about')}
            className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-emerald-950 dark:hover:text-white ${
              currentPage === 'about'
                ? 'text-emerald-950 dark:text-white underline underline-offset-8 decoration-2 decoration-emerald-600'
                : ''
            }`}
          >
            About
          </button>
          {!user && (
            <button
              type="button"
              onClick={() => go('login')}
              className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-emerald-950 dark:hover:text-white ${
                currentPage === 'login'
                  ? 'text-emerald-950 dark:text-white underline underline-offset-8 decoration-2 decoration-emerald-600'
                  : ''
              }`}
            >
              Login
            </button>
          )}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={() => go('dashboard')}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-emerald-900 dark:bg-emerald-500 text-white dark:text-emerald-950 hover:bg-emerald-800 dark:hover:bg-emerald-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => go('signup')}
              className="hidden sm:inline-flex items-center px-4 py-2 text-sm font-semibold rounded-lg bg-emerald-900 dark:bg-emerald-500 text-white dark:text-emerald-950 hover:bg-emerald-800 dark:hover:bg-emerald-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign Up
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-emerald-200 dark:border-emerald-900 bg-white dark:bg-[#101f17] px-4 py-4 space-y-2">
          <button
            type="button"
            onClick={() => go('landing')}
            className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-emerald-950 dark:text-emerald-50 hover:bg-emerald-50 dark:hover:bg-emerald-900/40 cursor-pointer"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => go('landing', 'features')}
            className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-emerald-950 dark:text-emerald-50 hover:bg-emerald-50 dark:hover:bg-emerald-900/40 cursor-pointer"
          >
            Features
          </button>
          <button
            type="button"
            onClick={() => go('about')}
            className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-emerald-950 dark:text-emerald-50 hover:bg-emerald-50 dark:hover:bg-emerald-900/40 cursor-pointer"
          >
            About
          </button>
          {user ? (
            <button
              type="button"
              onClick={() => go('dashboard')}
              className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold bg-emerald-900 dark:bg-emerald-500 text-white dark:text-emerald-950 cursor-pointer"
            >
              Go to Dashboard
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => go('login')}
                className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-emerald-950 dark:text-emerald-50 hover:bg-emerald-50 dark:hover:bg-emerald-900/40 cursor-pointer"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => go('signup')}
                className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold bg-emerald-900 dark:bg-emerald-500 text-white dark:text-emerald-950 cursor-pointer"
              >
                Sign Up
              </button>
            </>
          )}
        </div>
      )}
    </header>
  );
}

export function LandingPage({
  user,
  onNavigate,
}: {
  user: UserProfile | null;
  onNavigate: (page: AppPage, hash?: string) => void;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#f7f9f6] dark:bg-[#09130e] text-emerald-950 dark:text-emerald-50">
      <PublicHeader currentPage="landing" user={user} onNavigate={onNavigate} />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center py-2 lg:py-6">
              <p className="text-xs font-semibold tracking-wide text-emerald-700 dark:text-emerald-400 mb-3">
                Personal Carbon Intelligence · SDG 13 Climate Action
              </p>
              <h1
                className="font-display font-bold tracking-tight text-emerald-950 dark:text-emerald-50 leading-[1.08]"
                style={{
                  fontSize: 'clamp(2.25rem, 4vw, 3.65rem)',
                  textWrap: 'balance',
                }}
              >
                Track Your Carbon. Protect Our Planet.
              </h1>
              <p className="mt-5 text-lg sm:text-xl text-emerald-900/75 dark:text-emerald-100/75 max-w-xl leading-relaxed">
                Small actions today create a greener tomorrow. Measure your daily emissions across
                travel, home electricity, and lifestyle, then turn real insights into lasting
                reductions.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate(user ? 'dashboard' : 'signup')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-900 dark:bg-emerald-500 text-white dark:text-emerald-950 text-sm font-semibold hover:bg-emerald-800 dark:hover:bg-emerald-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{user ? 'Open Dashboard' : 'Get Started'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-[#101f17] text-emerald-900 dark:text-emerald-100 text-sm font-semibold hover:bg-emerald-50 dark:hover:bg-emerald-900/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Learn More</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 min-h-[280px] sm:min-h-[360px]">
              <div className="relative h-full w-full rounded-2xl overflow-hidden border border-emerald-200 dark:border-emerald-800 bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900">
                <img
                  src="/src/assets/images/hero_forest_canopy_1796207285693.jpg"
                  alt="Sunlight filtering through a lush green forest canopy over a misty mountain valley"
                  referrerPolicy="no-referrer"
                  className="w-full h-full lg:h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent pointer-events-none" />
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <p className="text-xs font-medium text-emerald-200">
                    Measured Daily Habits
                  </p>
                  <p className="text-sm sm:text-base font-medium mt-0.5 text-white/95">
                    Transparent CO₂e factors for commuting, home power, diet, and daily waste.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4-column Climate Statistics Strip */}
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl bg-white dark:bg-[#101f17] border border-emerald-200/80 dark:border-emerald-900 p-5">
              <p className="font-mono-num text-2xl font-bold text-emerald-950 dark:text-emerald-50">
                1.5 °C
              </p>
              <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200 mt-1">
                Paris Warming Limit
              </p>
              <p className="text-xs text-emerald-800/75 dark:text-emerald-300/75 mt-1">
                IPCC benchmark requiring rapid household and energy emission cuts this decade.
              </p>
            </div>
            <div className="rounded-xl bg-white dark:bg-[#101f17] border border-emerald-200/80 dark:border-emerald-900 p-5">
              <p className="font-mono-num text-2xl font-bold text-emerald-950 dark:text-emerald-50">
                4.7 t CO₂e
              </p>
              <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200 mt-1">
                Global Annual Average
              </p>
              <p className="text-xs text-emerald-800/75 dark:text-emerald-300/75 mt-1">
                Typical per-person annual emissions (~12.8 kg CO₂e per day globally).
              </p>
            </div>
            <div className="rounded-xl bg-white dark:bg-[#101f17] border border-emerald-200/80 dark:border-emerald-900 p-5">
              <p className="font-mono-num text-2xl font-bold text-emerald-950 dark:text-emerald-50">
                25–35%
              </p>
              <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200 mt-1">
                Household Reduction Potential
              </p>
              <p className="text-xs text-emerald-800/75 dark:text-emerald-300/75 mt-1">
                Achievable via transit shifts, efficient cooling, and plant-forward meals.
              </p>
            </div>
            <div className="rounded-xl bg-white dark:bg-[#101f17] border border-emerald-200/80 dark:border-emerald-900 p-5">
              <p className="font-mono-num text-2xl font-bold text-emerald-950 dark:text-emerald-50">
                SDG 13
              </p>
              <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200 mt-1">
                UN Climate Action Goal
              </p>
              <p className="text-xs text-emerald-800/75 dark:text-emerald-300/75 mt-1">
                Urgent action to combat climate change through measurable daily awareness.
              </p>
            </div>
          </div>
        </section>

        {/* Features Asymmetric Bento Section */}
        <section
          id="features"
          className="border-t border-emerald-200/80 dark:border-emerald-900 bg-[#edf5ee]/65 dark:bg-[#0d1912] py-16"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                Platform Capabilities
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-emerald-950 dark:text-emerald-50 mt-2"
                style={{ textWrap: 'balance' }}
              >
                Built to turn daily awareness into measurable carbon reductions
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* 01 - Wide */}
              <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-[#101f17] border border-emerald-200/80 dark:border-emerald-900 p-7 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      01. Carbon Calculator
                    </span>
                    <Calculator className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                  </div>
                  <h3 className="font-display text-2xl font-bold mt-3 text-emerald-950 dark:text-emerald-50">
                    Category-by-Category Footprint Modeling
                  </h3>
                  <p className="mt-2.5 text-sm sm:text-base text-emerald-900/75 dark:text-emerald-100/75 leading-relaxed max-w-2xl">
                    Enter daily car, bike, bus, and train distances alongside electricity kWh, AC,
                    fan, lighting hours, diet, shopping, and waste. Customize emission factors at
                    any time to match your local grid.
                  </p>
                </div>

                <div className="mt-6 pt-5 border-t border-emerald-100 dark:border-emerald-900 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                      Transportation
                    </p>
                    <p className="font-mono-num font-semibold mt-0.5">
                      Car · Bike · Bus · Train
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                      Home Electricity
                    </p>
                    <p className="font-mono-num font-semibold mt-0.5">
                      kWh · AC · Fans · Lights
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                      Daily Lifestyle
                    </p>
                    <p className="font-mono-num font-semibold mt-0.5">
                      Diet · Shopping · Waste
                    </p>
                  </div>
                </div>
              </div>

              {/* 02 - Image card */}
              <div className="rounded-2xl bg-white dark:bg-[#101f17] border border-emerald-200/80 dark:border-emerald-900 overflow-hidden flex flex-col">
                <div className="h-48 bg-emerald-100 dark:bg-emerald-950 overflow-hidden">
                  <img
                    src="/src/assets/images/eco_lifestyle_still_1796207285077.jpg"
                    alt="Reusable bottle, ceramic cup, fern leaves, and bicycle helmet on wood table"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        02. Eco Tips
                      </span>
                      <Lightbulb className="w-4.5 h-4.5 text-emerald-700 dark:text-emerald-400" />
                    </div>
                    <h3 className="font-display text-xl font-bold mt-2 text-emerald-950 dark:text-emerald-50">
                      Personalized Action Plans
                    </h3>
                    <p className="mt-2 text-sm text-emerald-900/75 dark:text-emerald-100/75 leading-relaxed">
                      Receive practical tips tailored to your highest-emitting category, complete
                      daily eco challenges, and earn Eco Points.
                    </p>
                  </div>
                </div>
              </div>

              {/* 03 - Progress Tracking */}
              <div className="rounded-2xl bg-white dark:bg-[#101f17] border border-emerald-200/80 dark:border-emerald-900 p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    03. Progress Tracking
                  </span>
                  <BarChart3 className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                </div>
                <h3 className="font-display text-xl font-bold mt-3 text-emerald-950 dark:text-emerald-50">
                  Visual History & Reduction Trends
                </h3>
                <p className="mt-2 text-sm text-emerald-900/75 dark:text-emerald-100/75 leading-relaxed">
                  Inspect day, week, and month windows with interactive line and stacked bar charts.
                  Track real reductions over time in your private account history.
                </p>
              </div>

              {/* 04 - Environmental Awareness */}
              <div className="lg:col-span-2 rounded-2xl bg-emerald-900 dark:bg-emerald-950 text-white border border-emerald-800 p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                <div className="max-w-xl">
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                    <Globe2 className="w-4 h-4" />
                    <span>04. Environmental Awareness</span>
                  </div>
                  <h3 className="font-display text-2xl font-bold mt-2">
                    Start building lower-carbon habits today
                  </h3>
                  <p className="mt-2 text-sm text-emerald-100/85 leading-relaxed">
                    Every user gets a dedicated personal workspace to store calculations, monitor
                    weekly progress, and adopt high-impact sustainable routines.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate(user ? 'calculator' : 'signup')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-emerald-950 text-sm font-semibold hover:bg-emerald-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{user ? 'Open Calculator' : 'Create Free Account'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-emerald-200 dark:border-emerald-900 bg-white dark:bg-[#09130e] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-emerald-950 dark:text-emerald-100">
            <Leaf className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            <span>ClimateBuddy — Smart Carbon Footprint Tracker</span>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs text-emerald-800/80 dark:text-emerald-300/80">
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="hover:underline cursor-pointer"
            >
              About & SDG 13
            </button>
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="hover:underline cursor-pointer"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => onNavigate('signup')}
              className="hover:underline cursor-pointer"
            >
              Get Started
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
