import { ArrowRight, Compass, Globe2, Leaf, ShieldCheck, Target, TrendingDown } from 'lucide-react';
import { PublicHeader } from './LandingPage.tsx';
import type { AppPage, UserProfile } from '../types/climate.ts';

export function AboutPage({
  user,
  embedded = false,
  onNavigate,
}: {
  user: UserProfile | null;
  embedded?: boolean;
  onNavigate: (page: AppPage, hash?: string) => void;
}) {
  const content = (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Intro Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center">
          <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            About ClimateBuddy
          </p>
          <h1
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-emerald-950 dark:text-emerald-50 mt-2"
            style={{ textWrap: 'balance' }}
          >
            Empowering everyday climate action through clear measurement
          </h1>
          <p className="mt-4 text-base text-emerald-900/80 dark:text-emerald-100/80 leading-relaxed">
            ClimateBuddy is a personal carbon footprint tracker built to help individuals understand
            how daily choices in transportation, home energy, diet, and consumption contribute to
            greenhouse gas emissions—and how small adjustments compound into meaningful impact.
          </p>
          <div className="mt-6 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 p-5">
            <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              Our Mission
            </p>
            <p className="mt-1.5 text-sm sm:text-base font-medium text-emerald-950 dark:text-emerald-50 leading-relaxed">
              To encourage individuals to adopt sustainable lifestyles by tracking carbon emissions
              and providing practical eco-friendly solutions.
            </p>
          </div>
        </div>

        <div className="lg:col-span-6 min-h-[260px]">
          <div className="h-full rounded-2xl overflow-hidden border border-emerald-200 dark:border-emerald-800 bg-emerald-900">
            <img
              src="/src/assets/images/about_climate_action_1796207285268.jpg"
              alt="Sustainable timber buildings with solar panels and green garden terraces beside a river"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Why Tracking Matters + Vision */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white dark:bg-[#101f17] border border-emerald-200/80 dark:border-emerald-900 p-7">
          <div className="flex items-center gap-2.5 text-emerald-700 dark:text-emerald-400">
            <TrendingDown className="w-5 h-5" />
            <h2 className="font-display text-xl font-bold text-emerald-950 dark:text-emerald-50">
              Why Carbon Footprint Tracking Matters
            </h2>
          </div>
          <p className="mt-3 text-sm sm:text-base text-emerald-900/75 dark:text-emerald-100/75 leading-relaxed">
            You cannot reduce what you do not measure. Most household emissions come from routine
            habits: commuting alone by car, running cooling appliances inefficiently, food choices,
            and disposable packaging. Seeing your footprint broken down into clear kg CO₂e categories
            highlights where changes deliver the biggest climate benefit.
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#101f17] border border-emerald-200/80 dark:border-emerald-900 p-7">
          <div className="flex items-center gap-2.5 text-emerald-700 dark:text-emerald-400">
            <Compass className="w-5 h-5" />
            <h2 className="font-display text-xl font-bold text-emerald-950 dark:text-emerald-50">
              Our Vision
            </h2>
          </div>
          <p className="mt-3 text-sm sm:text-base text-emerald-900/75 dark:text-emerald-100/75 leading-relaxed">
            A world where climate literacy is effortless and personal sustainability is part of every
            household routine—guided by transparent science, achievable daily challenges, and honest
            progress tracking without overwhelm.
          </p>
        </div>
      </section>

      {/* SDG 13 Section */}
      <section className="rounded-2xl bg-emerald-900 dark:bg-emerald-950 text-white border border-emerald-800 p-7 sm:p-9">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-300">
              <Globe2 className="w-4 h-4" />
              <span>United Nations Sustainable Development Goal 13</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold mt-2">
              SDG 13 — Climate Action
            </h2>
            <p className="mt-3 text-sm sm:text-base text-emerald-100/85 leading-relaxed">
              SDG 13 calls for urgent action to combat climate change and its impacts. Limiting global
              warming to 1.5°C requires systemic clean-energy transitions paired with informed
              demand-side reductions from individuals and communities. ClimateBuddy translates global
              climate goals into concrete daily metrics anyone can act on.
            </p>
          </div>
          <div className="lg:col-span-4 flex flex-col gap-3">
            <div className="rounded-xl bg-white/10 border border-white/15 p-4">
              <p className="font-mono-num text-xl font-bold">Target 13.3</p>
              <p className="text-xs text-emerald-100/80 mt-1">
                Improve climate education, awareness, and human capacity on climate mitigation.
              </p>
            </div>
            <div className="rounded-xl bg-white/10 border border-white/15 p-4">
              <p className="font-mono-num text-xl font-bold">Daily Accountability</p>
              <p className="text-xs text-emerald-100/80 mt-1">
                Track trends weekly and monthly to keep personal emissions moving downward.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How ClimateBuddy Helps */}
      <section>
        <h2 className="font-display text-2xl font-bold text-emerald-950 dark:text-emerald-50">
          How ClimateBuddy Helps You Reduce Emissions
        </h2>
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="rounded-xl bg-white dark:bg-[#101f17] border border-emerald-200/80 dark:border-emerald-900 p-6">
            <Target className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
            <h3 className="font-display font-bold text-lg mt-3">1. Measure Honestly</h3>
            <p className="mt-1.5 text-sm text-emerald-900/75 dark:text-emerald-100/75 leading-relaxed">
              Use transparent, customizable CO₂e factors across travel, power, and lifestyle to get
              a realistic daily baseline.
            </p>
          </div>
          <div className="rounded-xl bg-white dark:bg-[#101f17] border border-emerald-200/80 dark:border-emerald-900 p-6">
            <Leaf className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
            <h3 className="font-display font-bold text-lg mt-3">2. Act on Eco Tips</h3>
            <p className="mt-1.5 text-sm text-emerald-900/75 dark:text-emerald-100/75 leading-relaxed">
              Focus on recommendations matched to your largest emission category and build momentum
              with daily eco challenges.
            </p>
          </div>
          <div className="rounded-xl bg-white dark:bg-[#101f17] border border-emerald-200/80 dark:border-emerald-900 p-6">
            <ShieldCheck className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
            <h3 className="font-display font-bold text-lg mt-3">3. Sustain Progress</h3>
            <p className="mt-1.5 text-sm text-emerald-900/75 dark:text-emerald-100/75 leading-relaxed">
              Review weekly and monthly charts in your private history and export your data anytime.
            </p>
          </div>
        </div>

        <div className="mt-8 rounded-2xl bg-[#edf5ee] dark:bg-[#101f17] border border-emerald-200 dark:border-emerald-900 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="font-display font-bold text-lg text-emerald-950 dark:text-emerald-50">
              Every kilogram of CO₂e avoided protects ecosystems and communities.
            </p>
            <p className="text-sm text-emerald-800/80 dark:text-emerald-200/80 mt-1">
              Ready to run your next daily estimate or review your eco actions?
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate(user ? 'calculator' : 'signup')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-900 dark:bg-emerald-500 text-white dark:text-emerald-950 text-sm font-semibold hover:bg-emerald-800 dark:hover:bg-emerald-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{user ? 'Go to Calculator' : 'Join ClimateBuddy'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );

  if (embedded) {
    return content;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f9f6] dark:bg-[#09130e] text-emerald-950 dark:text-emerald-50">
      <PublicHeader currentPage="about" user={user} onNavigate={onNavigate} />
      <main className="flex-1">{content}</main>
    </div>
  );
}
