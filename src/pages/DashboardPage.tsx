import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  Calculator,
  CalendarDays,
  CheckCircle2,
  History,
  Leaf,
  Lightbulb,
  Sparkles,
  TrendingDown,
} from 'lucide-react';
import {
  CategoryBreakdownBars,
  ImpactStatusLabel,
  StackedBarChart,
  TrendLineChart,
} from '../components/CarbonCharts.tsx';
import { apiRequest, getLocalDateString } from '../lib/api.ts';
import { getCopy } from '../lib/i18n.ts';
import type { AppPage, DashboardData, UserProfile } from '../types/climate.ts';

export function DashboardPage({
  user,
  onNavigate,
}: {
  user: UserProfile;
  onNavigate: (page: AppPage) => void;
}) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [chartType, setChartType] = useState<'stacked' | 'trend'>('stacked');
  const copy = getCopy(user.language);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await apiRequest<DashboardData>(
          `/api/dashboard?localDate=${encodeURIComponent(getLocalDateString())}`
        );
        if (active) setData(res);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load dashboard.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [user.ecoPoints]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-24 rounded-2xl bg-emerald-100/70 dark:bg-emerald-950/60" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-emerald-100/70 dark:bg-emerald-950/60" />
          ))}
        </div>
        <div className="h-72 rounded-2xl bg-emerald-100/70 dark:bg-emerald-950/60" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 p-6 text-sm text-rose-800 dark:text-rose-200">
        {error ?? 'Dashboard data could not be loaded.'}
      </div>
    );
  }

  const { summary, categoryTotals, weeklyTrend, recentCalculations, dominantCategory, recommendedTips, badges } =
    data;

  const dailyPct =
    summary.todayCo2 > 0
      ? Math.min(100, Math.round((summary.todayCo2 / summary.dailyTargetKg) * 100))
      : 0;

  const trendPoints = weeklyTrend.map((d) => ({
    label: d.date.slice(5),
    totalCo2: d.totalCo2,
    transportCo2: d.transportCo2,
    electricityCo2: d.electricityCo2,
    lifestyleCo2: d.lifestyleCo2,
  }));

  const earnedBadgesCount = badges.filter((b) => b.earned).length;

  return (
    <div className="space-y-6">
      {/* Welcome & Quick Actions */}
      <section className="rounded-2xl bg-white dark:bg-[#101f17] border border-emerald-200/80 dark:border-emerald-900 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            Personal Carbon Overview
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-emerald-950 dark:text-emerald-50 mt-1">
            {copy.dashboard.welcomePrefix}, {user.fullName}
          </h1>
          <p className="text-sm text-emerald-800/80 dark:text-emerald-200/80 mt-1">
            {data.hasData
              ? `You have logged ${summary.totalEntries} calculation${summary.totalEntries === 1 ? '' : 's'} and completed ${summary.totalCompletedTips} eco action${summary.totalCompletedTips === 1 ? '' : 's'}.`
              : 'Log your first daily carbon calculation to populate your personal metrics and charts.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('calculator')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-900 dark:bg-emerald-500 text-white dark:text-emerald-950 text-xs sm:text-sm font-semibold hover:bg-emerald-800 dark:hover:bg-emerald-400 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Calculator className="w-4 h-4" />
            <span>{copy.dashboard.calcButton}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('tips')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-100 text-xs sm:text-sm font-semibold hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Lightbulb className="w-4 h-4" />
            <span>{copy.dashboard.tipsButton}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-[#09130e] text-emerald-900 dark:text-emerald-100 text-xs sm:text-sm font-semibold hover:bg-emerald-50 dark:hover:bg-emerald-900/40 transition-colors whitespace-nowrap cursor-pointer"
          >
            <History className="w-4 h-4" />
            <span>{copy.dashboard.historyButton}</span>
          </button>
        </div>
      </section>

      {/* Empty State Banner when user has 0 calculations */}
      {!data.hasData && (
        <section className="rounded-2xl bg-[#edf5ee] dark:bg-[#101f17] border border-emerald-200 dark:border-emerald-800 p-8 text-center">
          <div className="mx-auto w-12 h-12 rounded-xl bg-emerald-900 dark:bg-emerald-500 text-white dark:text-emerald-950 flex items-center justify-center">
            <Leaf className="w-6 h-6" />
          </div>
          <h2 className="font-display text-xl font-bold text-emerald-950 dark:text-emerald-50 mt-4">
            {copy.dashboard.emptyTitle}
          </h2>
          <p className="text-sm text-emerald-900/75 dark:text-emerald-200/75 max-w-lg mx-auto mt-2 leading-relaxed">
            {copy.dashboard.emptyDesc}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('calculator')}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-900 dark:bg-emerald-500 text-white dark:text-emerald-950 text-sm font-semibold hover:bg-emerald-800 dark:hover:bg-emerald-400 transition-colors cursor-pointer"
          >
            <span>Calculate First Footprint</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </section>
      )}

      {/* Primary KPI Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white dark:bg-[#101f17] border border-emerald-200/80 dark:border-emerald-900 p-5">
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            {copy.dashboard.todayLabel}
          </p>
          <p className="font-mono-num text-2xl font-bold text-emerald-950 dark:text-emerald-50 mt-2">
            {summary.todayCo2.toFixed(2)}{' '}
            <span className="text-xs font-normal text-emerald-700 dark:text-emerald-300">
              kg CO₂e
            </span>
          </p>
          <p className="text-xs text-emerald-800/70 dark:text-emerald-300/70 mt-1.5">
            Target: &lt; {summary.dailyTargetKg.toFixed(1)} kg CO₂e / day
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#101f17] border border-emerald-200/80 dark:border-emerald-900 p-5">
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            {copy.dashboard.weekLabel}
          </p>
          <p className="font-mono-num text-2xl font-bold text-emerald-950 dark:text-emerald-50 mt-2">
            {summary.weekCo2.toFixed(2)}{' '}
            <span className="text-xs font-normal text-emerald-700 dark:text-emerald-300">
              kg CO₂e
            </span>
          </p>
          <p className="text-xs text-emerald-800/70 dark:text-emerald-300/70 mt-1.5">
            Rolling last 7 days
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#101f17] border border-emerald-200/80 dark:border-emerald-900 p-5">
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            {copy.dashboard.monthLabel}
          </p>
          <p className="font-mono-num text-2xl font-bold text-emerald-950 dark:text-emerald-50 mt-2">
            {summary.monthCo2.toFixed(2)}{' '}
            <span className="text-xs font-normal text-emerald-700 dark:text-emerald-300">
              kg CO₂e
            </span>
          </p>
          <p className="text-xs text-emerald-800/70 dark:text-emerald-300/70 mt-1.5">
            Rolling last 30 days
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#101f17] border border-emerald-200/80 dark:border-emerald-900 p-5">
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            {copy.dashboard.totalLabel}
          </p>
          <p className="font-mono-num text-2xl font-bold text-emerald-950 dark:text-emerald-50 mt-2">
            {summary.totalCo2.toFixed(2)}{' '}
            <span className="text-xs font-normal text-emerald-700 dark:text-emerald-300">
              kg CO₂e
            </span>
          </p>
          <p className="text-xs text-emerald-800/70 dark:text-emerald-300/70 mt-1.5 font-mono-num">
            {summary.totalEntries} saved {summary.totalEntries === 1 ? 'record' : 'records'}
          </p>
        </div>
      </section>

      {/* Eco Score + Daily Progress + Category Breakdown */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 rounded-2xl bg-white dark:bg-[#101f17] border border-emerald-200/80 dark:border-emerald-900 p-6 flex flex-col justify-between space-y-6">
          <div>
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              {copy.dashboard.ecoScoreLabel}
            </p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono-num text-4xl font-bold text-emerald-950 dark:text-emerald-50">
                {summary.ecoScore !== null ? summary.ecoScore : '—'}
              </span>
              {summary.ecoScore !== null && (
                <span className="text-sm text-emerald-700 dark:text-emerald-300">/ 100</span>
              )}
            </div>
            <p className="text-xs text-emerald-800/75 dark:text-emerald-200/75 mt-1.5">
              {summary.ecoScore !== null
                ? 'Calculated from your average daily emissions and completed eco tips.'
                : 'Save at least one calculation to generate your Eco Score.'}
            </p>
          </div>

          <div className="pt-5 border-t border-emerald-100 dark:border-emerald-900 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-emerald-950 dark:text-emerald-100">
                {copy.dashboard.dailyProgressLabel}
              </span>
              <span className="font-mono-num text-emerald-700 dark:text-emerald-400">
                {summary.todayCo2.toFixed(1)} / {summary.dailyTargetKg.toFixed(1)} kg
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-emerald-100 dark:bg-emerald-950 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  summary.todayCo2 > summary.dailyTargetKg
                    ? 'bg-amber-600 dark:bg-amber-400'
                    : 'bg-emerald-700 dark:bg-emerald-400'
                }`}
                style={{ width: `${dailyPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-emerald-800/80 dark:text-emerald-200/80 pt-1">
              <span>Today&apos;s Eco Tips: {summary.todayCompletedTips} done</span>
              <span className="font-mono-num font-semibold">{summary.ecoPoints} pts</span>
            </div>
          </div>

          <div className="pt-5 border-t border-emerald-100 dark:border-emerald-900">
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-3">
              Cumulative Category Share
            </p>
            <CategoryBreakdownBars
              transportCo2={categoryTotals.transportCo2}
              electricityCo2={categoryTotals.electricityCo2}
              lifestyleCo2={categoryTotals.lifestyleCo2}
            />
          </div>
        </div>

        {/* Carbon Emission Comparison Chart */}
        <div className="lg:col-span-8 rounded-2xl bg-white dark:bg-[#101f17] border border-emerald-200/80 dark:border-emerald-900 p-6 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-emerald-950 dark:text-emerald-50">
                7-Day Carbon Emission Comparison
              </h2>
              <p className="text-xs text-emerald-800/75 dark:text-emerald-200/75 mt-0.5">
                Hover bars or points to inspect daily category totals in kg CO₂e.
              </p>
            </div>
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-emerald-50 dark:bg-emerald-950 border border-emerald-200/70 dark:border-emerald-800">
              <button
                type="button"
                onClick={() => setChartType('stacked')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  chartType === 'stacked'
                    ? 'bg-white dark:bg-[#16291f] text-emerald-950 dark:text-emerald-50 shadow-xs'
                    : 'text-emerald-800/75 dark:text-emerald-300/75'
                }`}
              >
                By Category
              </button>
              <button
                type="button"
                onClick={() => setChartType('trend')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  chartType === 'trend'
                    ? 'bg-white dark:bg-[#16291f] text-emerald-950 dark:text-emerald-50 shadow-xs'
                    : 'text-emerald-800/75 dark:text-emerald-300/75'
                }`}
              >
                Total Trend
              </button>
            </div>
          </div>

          {chartType === 'stacked' ? (
            <StackedBarChart data={trendPoints} height={260} />
          ) : (
            <TrendLineChart data={trendPoints} height={260} />
          )}
        </div>
      </section>

      {/* Weekly & Monthly Report + Personalized Recommendations + Badges */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#101f17] border border-emerald-200/80 dark:border-emerald-900 p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-emerald-950 dark:text-emerald-50">
              Weekly &amp; Monthly Report
            </h2>
            <CalendarDays className="w-4.5 h-4.5 text-emerald-700 dark:text-emerald-400" />
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="p-3.5 rounded-xl bg-[#f7f9f6] dark:bg-[#09130e] border border-emerald-100 dark:border-emerald-900">
              <p className="text-xs text-emerald-800/75 dark:text-emerald-300/75">
                Daily Avg (All Logs)
              </p>
              <p className="font-mono-num text-lg font-bold mt-1">
                {summary.averageCo2 !== null ? `${summary.averageCo2.toFixed(2)} kg` : '—'}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#f7f9f6] dark:bg-[#09130e] border border-emerald-100 dark:border-emerald-900">
              <p className="text-xs text-emerald-800/75 dark:text-emerald-300/75">
                Top Emission Driver
              </p>
              <p className="font-semibold text-base mt-1 truncate">
                {dominantCategory ?? 'No logs yet'}
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-emerald-100 dark:border-emerald-900">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-emerald-950 dark:text-emerald-100 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <span>Achievement Badges ({earnedBadgesCount}/{badges.length})</span>
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {badges.map((badge) => (
                <div
                  key={badge.id}
                  className={`p-3 rounded-xl border text-xs ${
                    badge.earned
                      ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/50 text-emerald-950 dark:text-emerald-50'
                      : 'border-emerald-100 dark:border-emerald-900/70 opacity-60 text-emerald-800 dark:text-emerald-300'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-semibold">
                    <CheckCircle2
                      className={`w-3.5 h-3.5 shrink-0 ${
                        badge.earned ? 'text-emerald-700 dark:text-emerald-400' : 'opacity-40'
                      }`}
                    />
                    <span className="truncate">{badge.title}</span>
                  </div>
                  <p className="mt-1 text-[11px] opacity-80">{badge.criteriaText}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Personalized Recommendations & Recent Calculations */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl bg-white dark:bg-[#101f17] border border-emerald-200/80 dark:border-emerald-900 p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-emerald-950 dark:text-emerald-50 flex items-center gap-2">
                  <Sparkles className="w-4.5 h-4.5 text-emerald-700 dark:text-emerald-400" />
                  <span>Personalized Recommendations</span>
                </h2>
                <p className="text-xs text-emerald-800/75 dark:text-emerald-200/75 mt-0.5">
                  {dominantCategory
                    ? `Focused on reducing your ${dominantCategory} emissions.`
                    : 'Start with these high-impact daily challenges.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('tips')}
                className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap cursor-pointer"
              >
                Explore all tips
              </button>
            </div>

            <div className="mt-4 divide-y divide-emerald-100 dark:divide-emerald-900">
              {recommendedTips.map((tip) => (
                <div key={tip.id} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                      {tip.category} · +{tip.points} pts
                    </p>
                    <p className="text-sm font-semibold text-emerald-950 dark:text-emerald-50 mt-0.5">
                      {tip.title}
                    </p>
                    <p className="text-xs text-emerald-800/75 dark:text-emerald-200/75 mt-0.5">
                      {tip.impactEstimate}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('tips')}
                    className="px-3 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800 text-xs font-semibold hover:bg-emerald-50 dark:hover:bg-emerald-900/50 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    View
                  </button>
                </div>
              ))}
            </div>
          </div>

          {recentCalculations.length > 0 && (
            <div className="rounded-2xl bg-white dark:bg-[#101f17] border border-emerald-200/80 dark:border-emerald-900 p-6">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display text-lg font-bold text-emerald-950 dark:text-emerald-50 flex items-center gap-2">
                  <TrendingDown className="w-4.5 h-4.5 text-emerald-700 dark:text-emerald-400" />
                  <span>Recent Calculations</span>
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate('history')}
                  className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  Full History
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-emerald-100 dark:border-emerald-900 text-xs text-emerald-700 dark:text-emerald-400 text-left">
                      <th className="py-2 pr-3 font-medium">Date</th>
                      <th className="py-2 px-3 font-medium text-right">Total CO₂e</th>
                      <th className="py-2 pl-3 font-medium text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-emerald-100/70 dark:divide-emerald-900/70">
                    {recentCalculations.map((item) => (
                      <tr key={item.id}>
                        <td className="py-2.5 pr-3 font-mono-num text-xs text-emerald-900 dark:text-emerald-200">
                          {new Date(item.recordedAt).toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono-num font-semibold">
                          {item.totalCo2.toFixed(2)} kg
                        </td>
                        <td className="py-2.5 pl-3 text-right">
                          <div className="inline-flex justify-end">
                            <ImpactStatusLabel level={item.impactLevel} />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
