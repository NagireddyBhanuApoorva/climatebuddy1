import { useEffect, useState } from 'react';
import {
  Award,
  Check,
  CheckCircle2,
  Flame,
  Lightbulb,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { apiRequest, getLocalDateString } from '../lib/api.ts';
import type { TipsResponse, UserProfile } from '../types/climate.ts';

const CATEGORIES = [
  'All',
  'Transportation',
  'Electricity',
  'Food',
  'Water',
  'Waste Management',
] as const;

type CategoryFilter = (typeof CATEGORIES)[number];

export function EcoTipsPage({
  user,
  onUserUpdated,
  onNotify,
}: {
  user: UserProfile;
  onUserUpdated: (user: UserProfile) => void;
  onNotify: (msg: string) => void;
}) {
  const [data, setData] = useState<TipsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<CategoryFilter>('All');
  const [completingId, setCompletingId] = useState<string | null>(null);

  const loadTips = async () => {
    setError(null);
    try {
      const res = await apiRequest<TipsResponse>(
        `/api/tips?localDate=${encodeURIComponent(getLocalDateString())}`
      );
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load eco tips.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTips();
  }, []);

  const handleComplete = async (tipId: string) => {
    setCompletingId(tipId);
    try {
      const res = await apiRequest<{
        ecoPoints: number;
        pointsAwarded: number;
        tipId: string;
      }>(`/api/tips/${encodeURIComponent(tipId)}/complete`, {
        method: 'POST',
        body: JSON.stringify({ localDate: getLocalDateString() }),
      });

      onUserUpdated({ ...user, ecoPoints: res.ecoPoints });
      onNotify(`+${res.pointsAwarded} Eco Points earned!`);
      await loadTips();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Unable to complete tip.');
    } finally {
      setCompletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-5 animate-pulse">
        <div className="h-36 rounded-2xl bg-emerald-100/70 dark:bg-emerald-950/60" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-44 rounded-2xl bg-emerald-100/70 dark:bg-emerald-950/60" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 p-6 text-sm text-rose-800 dark:text-rose-200">
        {error ?? 'Failed to load eco tips.'}
      </div>
    );
  }

  const dailyChallenges = data.tips.filter((t) => t.isDailyChallenge);
  const completedChallengesToday = dailyChallenges.filter((t) => t.completedToday).length;

  const filteredTips = data.tips
    .filter((t) => (filter === 'All' ? true : t.category === filter))
    .sort((a, b) => Number(Boolean(b.isRecommended)) - Number(Boolean(a.isRecommended)));

  return (
    <div className="space-y-6">
      {/* Header & Eco Points */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-emerald-950 dark:text-emerald-50">
            Eco Tips &amp; Daily Challenges
          </h1>
          <p className="text-sm text-emerald-800/80 dark:text-emerald-200/80 mt-1">
            {data.dominantCategory
              ? `Personalized for your footprint — prioritizing ${data.dominantCategory} reductions.`
              : 'Complete daily sustainable actions to earn Eco Points and lower your carbon impact.'}
          </p>
        </div>

        <div className="rounded-xl bg-white dark:bg-[#101f17] border border-emerald-200 dark:border-emerald-800 px-4 py-2.5 flex items-center gap-3 shrink-0">
          <Award className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
          <div>
            <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
              Total Eco Points
            </p>
            <p className="font-mono-num text-lg font-bold text-emerald-950 dark:text-emerald-50 leading-tight">
              {data.ecoPoints} pts
            </p>
          </div>
        </div>
      </div>

      {/* Daily Eco Tip + Daily Challenges */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 rounded-2xl bg-emerald-900 dark:bg-emerald-950 text-white border border-emerald-800 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 text-xs text-emerald-300 font-semibold">
              <span className="inline-flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4" />
                <span>Daily Eco Tip · {data.dailyTip.category}</span>
              </span>
              <span className="font-mono-num">+{data.dailyTip.points} pts</span>
            </div>
            <h2 className="font-display text-2xl font-bold mt-3">{data.dailyTip.title}</h2>
            <p className="mt-2.5 text-sm text-emerald-100/85 leading-relaxed">
              {data.dailyTip.explanation}
            </p>
            <p className="mt-3 text-xs font-mono-num text-emerald-300">
              {data.dailyTip.impactEstimate}
            </p>
          </div>

          <div className="mt-6">
            <button
              type="button"
              disabled={data.dailyTip.completedToday || completingId === data.dailyTip.id}
              onClick={() => handleComplete(data.dailyTip.id)}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                data.dailyTip.completedToday
                  ? 'bg-emerald-800 text-emerald-200 cursor-default'
                  : 'bg-white text-emerald-950 hover:bg-emerald-50'
              }`}
            >
              {completingId === data.dailyTip.id ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : data.dailyTip.completedToday ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                <Check className="w-4 h-4" />
              )}
              <span>
                {data.dailyTip.completedToday ? 'Completed Today' : 'Mark as Completed'}
              </span>
            </button>
          </div>
        </div>

        {/* Daily Eco Challenges Checklist */}
        <div className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#101f17] border border-emerald-200/80 dark:border-emerald-900 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
              <h2 className="font-display text-lg font-bold text-emerald-950 dark:text-emerald-50">
                Daily Eco Challenges
              </h2>
            </div>
            <span className="font-mono-num text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              {completedChallengesToday} / {dailyChallenges.length} today
            </span>
          </div>

          <div className="divide-y divide-emerald-100 dark:divide-emerald-900">
            {dailyChallenges.map((challenge) => (
              <div
                key={challenge.id}
                className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs text-emerald-700 dark:text-emerald-400">
                    {challenge.category} · +{challenge.points} pts
                  </p>
                  <p
                    className={`text-sm font-medium mt-0.5 ${
                      challenge.completedToday
                        ? 'line-through text-emerald-800/60 dark:text-emerald-300/60'
                        : 'text-emerald-950 dark:text-emerald-50'
                    }`}
                  >
                    {challenge.title}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={challenge.completedToday || completingId === challenge.id}
                  onClick={() => handleComplete(challenge.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    challenge.completedToday
                      ? 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 cursor-default'
                      : 'bg-emerald-900 dark:bg-emerald-500 text-white dark:text-emerald-950 hover:bg-emerald-800 dark:hover:bg-emerald-400'
                  }`}
                >
                  {challenge.completedToday ? 'Done' : 'Complete'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Category Filter Tabs */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-emerald-100/70 dark:bg-[#101f17] border border-emerald-200/80 dark:border-emerald-900 w-fit">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                filter === cat
                  ? 'bg-white dark:bg-emerald-500 text-emerald-950 shadow-xs font-semibold'
                  : 'text-emerald-800 dark:text-emerald-200 hover:text-emerald-950 dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Tip Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTips.map((tip) => (
            <article
              key={tip.id}
              className="rounded-2xl bg-white dark:bg-[#101f17] border border-emerald-200/80 dark:border-emerald-900 p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-emerald-700 dark:text-emerald-400">
                  <span className="font-medium">
                    {tip.category} · <span className="font-mono-num">+{tip.points} pts</span>
                  </span>
                  {tip.isRecommended && (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-800 dark:text-emerald-300">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Priority</span>
                    </span>
                  )}
                </div>

                <h3 className="font-display text-lg font-bold text-emerald-950 dark:text-emerald-50 mt-2.5 leading-snug">
                  {tip.title}
                </h3>
                <p className="mt-2 text-sm text-emerald-900/75 dark:text-emerald-100/75 leading-relaxed">
                  {tip.explanation}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-emerald-100 dark:border-emerald-900 flex items-center justify-between gap-3">
                <span className="text-xs font-mono-num text-emerald-700 dark:text-emerald-300">
                  {tip.impactEstimate}
                </span>
                <button
                  type="button"
                  disabled={tip.completedToday || completingId === tip.id}
                  onClick={() => handleComplete(tip.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    tip.completedToday
                      ? 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 cursor-default'
                      : 'bg-emerald-900 dark:bg-emerald-500 text-white dark:text-emerald-950 hover:bg-emerald-800 dark:hover:bg-emerald-400'
                  }`}
                >
                  {completingId === tip.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : tip.completedToday ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <Check className="w-3.5 h-3.5" />
                  )}
                  <span>{tip.completedToday ? 'Completed' : 'Mark as Completed'}</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
