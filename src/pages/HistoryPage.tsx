import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Eye,
  History as HistoryIcon,
  Loader2,
  Search,
  Trash2,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  CategoryBreakdownBars,
  ImpactStatusLabel,
  StackedBarChart,
  TrendLineChart,
} from '../components/CarbonCharts.tsx';
import { apiRequest, getLocalDateString } from '../lib/api.ts';
import type { AppPage, CalculationRecord } from '../types/climate.ts';

type PeriodFilter = 'all' | 'day' | 'week' | 'month';

export function HistoryPage({
  onNavigate,
  onNotify,
}: {
  onNavigate: (page: AppPage) => void;
  onNotify: (msg: string) => void;
}) {
  const [records, setRecords] = useState<CalculationRecord[]>([]);
  const [reductionPercent, setReductionPercent] = useState<number | null>(null);
  const [period, setPeriod] = useState<PeriodFilter>('all');
  const [searchDate, setSearchDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedRecord, setSelectedRecord] = useState<CalculationRecord | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadHistory = async (nextPeriod: PeriodFilter, nextDate: string) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        period: nextPeriod,
        localDate: getLocalDateString(),
      });
      if (nextDate.trim()) params.set('date', nextDate.trim());
      const res = await apiRequest<{
        calculations: CalculationRecord[];
        reductionPercent: number | null;
      }>(`/api/calculations?${params.toString()}`);
      setRecords(res.calculations);
      setReductionPercent(res.reductionPercent);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load calculation history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory(period, searchDate);
  }, [period, searchDate]);

  const handleDelete = async (id: number) => {
    setDeleting(true);
    try {
      await apiRequest<{ ok: boolean }>(`/api/calculations/${id}`, {
        method: 'DELETE',
      });
      setRecords((prev) => prev.filter((r) => r.id !== id));
      setConfirmDeleteId(null);
      if (selectedRecord?.id === id) setSelectedRecord(null);
      onNotify('Calculation record deleted.');
      // Refresh to recalculate reduction progress
      await loadHistory(period, searchDate);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to delete record.');
    } finally {
      setDeleting(false);
    }
  };

  const chartData = [...records]
    .sort((a, b) => a.recordedAt.localeCompare(b.recordedAt))
    .slice(-14)
    .map((r) => ({
      label: r.recordedAt.slice(5, 10),
      totalCo2: r.totalCo2,
      transportCo2: r.transportCo2,
      electricityCo2: r.electricityCo2,
      lifestyleCo2: r.lifestyleCo2,
    }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-emerald-950 dark:text-emerald-50">
            Calculation History
          </h1>
          <p className="text-sm text-emerald-800/80 dark:text-emerald-200/80 mt-1">
            Review past footprint calculations, track trends, and inspect detailed breakdowns.
          </p>
        </div>

        {/* Overall Reduction Progress Indicator */}
        <div className="rounded-xl bg-white dark:bg-[#101f17] border border-emerald-200 dark:border-emerald-800 px-4 py-3 flex items-center gap-3 shrink-0">
          {reductionPercent === null ? (
            <>
              <HistoryIcon className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
              <div>
                <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
                  Overall Reduction Progress
                </p>
                <p className="text-xs font-semibold text-emerald-950 dark:text-emerald-100">
                  Log 2+ entries to track trend
                </p>
              </div>
            </>
          ) : reductionPercent >= 0 ? (
            <>
              <TrendingDown className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
              <div>
                <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
                  Emission Reduction
                </p>
                <p className="font-mono-num text-base font-bold text-emerald-700 dark:text-emerald-400">
                  -{reductionPercent.toFixed(1)}% vs earlier logs
                </p>
              </div>
            </>
          ) : (
            <>
              <TrendingUp className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              <div>
                <p className="text-[11px] text-amber-700 dark:text-amber-400 font-medium">
                  Emission Change
                </p>
                <p className="font-mono-num text-base font-bold text-amber-700 dark:text-amber-400">
                  +{Math.abs(reductionPercent).toFixed(1)}% vs earlier logs
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Filters Bar */}
      <section className="rounded-2xl bg-white dark:bg-[#101f17] border border-emerald-200/80 dark:border-emerald-900 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-emerald-50 dark:bg-[#09130e] border border-emerald-200/80 dark:border-emerald-800 w-fit">
          {(
            [
              { id: 'all', label: 'All Time' },
              { id: 'day', label: 'Today' },
              { id: 'week', label: 'This Week' },
              { id: 'month', label: 'This Month' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setPeriod(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                period === tab.id
                  ? 'bg-emerald-900 dark:bg-emerald-500 text-white dark:text-emerald-950'
                  : 'text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100/70 dark:hover:bg-emerald-900/40'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-60">
            <Search className="w-4 h-4 text-emerald-700 dark:text-emerald-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="date"
              aria-label="Search history by date"
              value={searchDate}
              onChange={(e) => setSearchDate(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-[#09130e] text-xs sm:text-sm font-mono-num text-emerald-950 dark:text-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>
          {searchDate && (
            <button
              type="button"
              onClick={() => setSearchDate('')}
              className="px-3 py-2 rounded-xl border border-emerald-200 dark:border-emerald-800 text-xs font-semibold hover:bg-emerald-50 dark:hover:bg-emerald-900/40 cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </section>

      {error && (
        <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-sm text-rose-800 dark:text-rose-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4 animate-pulse">
          <div className="h-64 rounded-2xl bg-emerald-100/70 dark:bg-emerald-950/60" />
          <div className="h-48 rounded-2xl bg-emerald-100/70 dark:bg-emerald-950/60" />
        </div>
      ) : records.length === 0 ? (
        <section className="rounded-2xl bg-white dark:bg-[#101f17] border border-emerald-200/80 dark:border-emerald-900 p-10 text-center">
          <Calendar className="w-10 h-10 mx-auto text-emerald-700 dark:text-emerald-400" />
          <h2 className="font-display text-xl font-bold text-emerald-950 dark:text-emerald-50 mt-3">
            No history records found
          </h2>
          <p className="text-sm text-emerald-800/75 dark:text-emerald-200/75 max-w-md mx-auto mt-1.5">
            {searchDate || period !== 'all'
              ? 'Try clearing your date search or switching to All Time.'
              : 'Save your first carbon footprint calculation to visualize trends and track reductions.'}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('calculator')}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-900 dark:bg-emerald-500 text-white dark:text-emerald-950 text-sm font-semibold hover:bg-emerald-800 dark:hover:bg-emerald-400 transition-colors cursor-pointer"
          >
            <span>Calculate Footprint</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </section>
      ) : (
        <>
          {/* Historical Line & Bar Charts */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-white dark:bg-[#101f17] border border-emerald-200/80 dark:border-emerald-900 p-6">
              <h2 className="font-display text-lg font-bold text-emerald-950 dark:text-emerald-50">
                Total Emissions Trend
              </h2>
              <p className="text-xs text-emerald-800/75 dark:text-emerald-200/75 mb-4">
                Chronological footprint trajectory across saved logs (kg CO₂e)
              </p>
              <TrendLineChart data={chartData} height={220} />
            </div>

            <div className="rounded-2xl bg-white dark:bg-[#101f17] border border-emerald-200/80 dark:border-emerald-900 p-6">
              <h2 className="font-display text-lg font-bold text-emerald-950 dark:text-emerald-50">
                Category Composition by Entry
              </h2>
              <p className="text-xs text-emerald-800/75 dark:text-emerald-200/75 mb-4">
                Transportation, Electricity, and Lifestyle contributions
              </p>
              <StackedBarChart data={chartData} height={220} />
            </div>
          </section>

          {/* Calculation Records Table */}
          <section className="rounded-2xl bg-white dark:bg-[#101f17] border border-emerald-200/80 dark:border-emerald-900 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-emerald-200/80 dark:border-emerald-900 bg-emerald-50/60 dark:bg-[#0d1912] text-xs font-semibold text-emerald-800 dark:text-emerald-300 text-left">
                    <th className="py-3.5 px-4">Date &amp; Time</th>
                    <th className="py-3.5 px-4 text-right">Transport</th>
                    <th className="py-3.5 px-4 text-right">Electricity</th>
                    <th className="py-3.5 px-4 text-right">Lifestyle</th>
                    <th className="py-3.5 px-4 text-right">Total CO₂e</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-100 dark:divide-emerald-900">
                  {records.map((rec) => (
                    <tr
                      key={rec.id}
                      className="hover:bg-emerald-50/40 dark:hover:bg-emerald-950/30 transition-colors"
                    >
                      <td className="py-3 px-4 font-mono-num text-xs text-emerald-950 dark:text-emerald-100 whitespace-nowrap">
                        {new Date(rec.recordedAt).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num text-emerald-800 dark:text-emerald-200">
                        {rec.transportCo2.toFixed(2)} kg
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num text-emerald-800 dark:text-emerald-200">
                        {rec.electricityCo2.toFixed(2)} kg
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num text-emerald-800 dark:text-emerald-200">
                        {rec.lifestyleCo2.toFixed(2)} kg
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num font-bold text-emerald-950 dark:text-emerald-50">
                        {rec.totalCo2.toFixed(2)} kg
                      </td>
                      <td className="py-3 px-4">
                        <ImpactStatusLabel level={rec.impactLevel} />
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedRecord(rec)}
                            aria-label="View calculation details"
                            className="p-2 rounded-lg border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-50 dark:hover:bg-emerald-900/40 cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(rec.id)}
                            aria-label="Delete calculation record"
                            className="p-2 rounded-lg border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {/* Detailed Calculation Modal */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-xl rounded-2xl bg-white dark:bg-[#101f17] border border-emerald-200 dark:border-emerald-800 p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-mono-num text-emerald-700 dark:text-emerald-400">
                  {new Date(selectedRecord.recordedAt).toLocaleString()}
                </p>
                <h3 className="font-display text-xl font-bold text-emerald-950 dark:text-emerald-50 mt-0.5">
                  Calculation Details · {selectedRecord.totalCo2.toFixed(2)} kg CO₂e
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                aria-label="Close details"
                className="p-1.5 rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-900/50 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center justify-between py-2 border-y border-emerald-100 dark:border-emerald-900">
              <span className="text-sm font-medium">Impact Classification</span>
              <ImpactStatusLabel level={selectedRecord.impactLevel} />
            </div>

            <CategoryBreakdownBars
              transportCo2={selectedRecord.transportCo2}
              electricityCo2={selectedRecord.electricityCo2}
              lifestyleCo2={selectedRecord.lifestyleCo2}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-emerald-100 dark:border-emerald-900 text-xs">
              <div>
                <p className="font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
                  Transportation
                </p>
                <p className="font-mono-num">Car: {selectedRecord.carKm} km</p>
                <p className="font-mono-num">Bike: {selectedRecord.bikeKm} km</p>
                <p className="font-mono-num">Bus: {selectedRecord.busKm} km</p>
                <p className="font-mono-num">Train: {selectedRecord.trainKm} km</p>
              </div>
              <div>
                <p className="font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
                  Electricity
                </p>
                <p className="font-mono-num">Usage: {selectedRecord.electricityKwh} kWh</p>
                <p className="font-mono-num">AC: {selectedRecord.acHours} hrs</p>
                <p className="font-mono-num">Fans: {selectedRecord.fanHours} hrs</p>
                <p className="font-mono-num">Lights: {selectedRecord.lightHours} hrs</p>
              </div>
              <div>
                <p className="font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
                  Lifestyle
                </p>
                <p>Diet: {selectedRecord.foodHabit}</p>
                <p>Shopping: {selectedRecord.shoppingFrequency}</p>
                <p className="font-mono-num">Waste: {selectedRecord.wasteKg} kg</p>
              </div>
            </div>

            {selectedRecord.notes && (
              <div className="rounded-xl bg-[#f7f9f6] dark:bg-[#09130e] border border-emerald-100 dark:border-emerald-900 p-3 text-xs">
                <span className="font-semibold">Note:</span> {selectedRecord.notes}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDeleteId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#101f17] border border-emerald-200 dark:border-emerald-800 p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-emerald-950 dark:text-emerald-50">
              Delete Calculation Record?
            </h3>
            <p className="text-sm text-emerald-800/80 dark:text-emerald-200/80">
              This will permanently remove this entry from your personal calculation history and
              update your dashboard totals.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmDeleteId(null)}
                className="px-4 py-2 rounded-xl border border-emerald-200 dark:border-emerald-800 text-sm font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => handleDelete(confirmDeleteId)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 disabled:opacity-60 cursor-pointer"
              >
                {deleting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Delete Record</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
