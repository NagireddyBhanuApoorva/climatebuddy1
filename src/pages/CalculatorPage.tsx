import { useMemo, useState, type FormEvent } from 'react';
import {
  Bike,
  Car,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Info,
  Loader2,
  RotateCcw,
  Save,
  ShoppingBag,
  SlidersHorizontal,
  Zap,
} from 'lucide-react';
import {
  calculateFootprint,
  DEFAULT_EMISSION_FACTORS,
  type CalculatorInputs,
  type EmissionFactors,
  type FoodHabit,
  type ShoppingFrequency,
} from '../shared/carbon.ts';
import {
  CategoryBreakdownBars,
  CircularFootprintGauge,
  ImpactStatusLabel,
} from '../components/CarbonCharts.tsx';
import { apiRequest } from '../lib/api.ts';
import { getCopy } from '../lib/i18n.ts';
import type { AppPage, CalculationRecord, UserProfile } from '../types/climate.ts';

interface NumberFieldProps {
  id: string;
  label: string;
  unit: string;
  value: number;
  max?: number;
  step?: number;
  onChange: (val: number) => void;
}

function NumberInput({ id, label, unit, value, max = 5000, step = 0.5, onChange }: NumberFieldProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="flex items-center justify-between text-xs font-medium text-emerald-950 dark:text-emerald-100 mb-1.5"
      >
        <span>{label}</span>
        <span className="text-emerald-700/80 dark:text-emerald-300/80 font-mono-num">{unit}</span>
      </label>
      <input
        id={id}
        type="number"
        min={0}
        max={max}
        step={step}
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => {
          const parsed = parseFloat(e.target.value);
          onChange(Number.isNaN(parsed) ? 0 : Math.max(0, Math.min(max, parsed)));
        }}
        className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-[#09130e] text-sm font-mono-num text-emerald-950 dark:text-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-600"
      />
    </div>
  );
}

export function CalculatorPage({
  user,
  onUserUpdated,
  onNavigate,
  onNotify,
}: {
  user: UserProfile;
  onUserUpdated: (user: UserProfile) => void;
  onNavigate: (page: AppPage) => void;
  onNotify: (msg: string) => void;
}) {
  const copy = getCopy(user.language);

  const [inputs, setInputs] = useState<CalculatorInputs>({
    carKm: 10,
    bikeKm: 2,
    busKm: 0,
    trainKm: 0,
    electricityKwh: 6,
    acHours: 2,
    fanHours: 6,
    lightHours: 6,
    foodHabit: 'vegetarian',
    shoppingFrequency: 'low',
    wasteKg: 1.2,
  });

  const [notes, setNotes] = useState('');
  const [factors, setFactors] = useState<EmissionFactors>(() => ({
    ...DEFAULT_EMISSION_FACTORS,
    ...user.emissionFactors,
  }));
  const [showFactors, setShowFactors] = useState(false);
  const [savingFactors, setSavingFactors] = useState(false);
  const [savingResult, setSavingResult] = useState(false);
  const [savedRecord, setSavedRecord] = useState<CalculationRecord | null>(null);
  const [error, setError] = useState<string | null>(null);

  const liveResult = useMemo(() => calculateFootprint(inputs, factors), [inputs, factors]);

  const updateInput = <K extends keyof CalculatorInputs>(key: K, val: CalculatorInputs[K]) => {
    setSavedRecord(null);
    setInputs((prev) => ({ ...prev, [key]: val }));
  };

  const updateFactor = (key: keyof EmissionFactors, val: number) => {
    setSavedRecord(null);
    setFactors((prev) => ({ ...prev, [key]: Math.max(0, val) }));
  };

  const handleSaveFactors = async () => {
    setSavingFactors(true);
    setError(null);
    try {
      const res = await apiRequest<{ factors: EmissionFactors }>('/api/factors', {
        method: 'PUT',
        body: JSON.stringify({ factors }),
      });
      setFactors(res.factors);
      onUserUpdated({ ...user, emissionFactors: res.factors });
      onNotify('Custom emission factors saved to your profile.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save emission factors.');
    } finally {
      setSavingFactors(false);
    }
  };

  const handleResetFactors = async () => {
    setSavingFactors(true);
    setError(null);
    try {
      const res = await apiRequest<{ factors: EmissionFactors }>('/api/factors', {
        method: 'PUT',
        body: JSON.stringify({ reset: true }),
      });
      setFactors(res.factors);
      onUserUpdated({ ...user, emissionFactors: res.factors });
      onNotify('Emission factors reset to scientific defaults.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not reset emission factors.');
    } finally {
      setSavingFactors(false);
    }
  };

  const handleSaveResult = async (e: FormEvent) => {
    e.preventDefault();
    setSavingResult(true);
    setError(null);
    try {
      const res = await apiRequest<{ calculation: CalculationRecord }>('/api/calculations', {
        method: 'POST',
        body: JSON.stringify({
          ...inputs,
          factors,
          notes,
          recordedAt: new Date().toISOString(),
        }),
      });
      setSavedRecord(res.calculation);
      onNotify(`Saved ${res.calculation.totalCo2.toFixed(2)} kg CO₂e calculation to History.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save calculation.');
    } finally {
      setSavingResult(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-emerald-950 dark:text-emerald-50">
            {copy.calculator.title}
          </h1>
          <p className="text-sm text-emerald-800/80 dark:text-emerald-200/80 mt-1">
            {copy.calculator.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowFactors((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-[#101f17] text-xs sm:text-sm font-semibold text-emerald-900 dark:text-emerald-100 hover:bg-emerald-50 dark:hover:bg-emerald-900/40 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>Configure Emission Factors</span>
          {showFactors ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {/* Configurable Emission Factors Drawer */}
      {showFactors && (
        <section className="rounded-2xl bg-white dark:bg-[#101f17] border border-emerald-200 dark:border-emerald-800 p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-emerald-950 dark:text-emerald-50">
                Configurable CO₂e Emission Factors
              </h2>
              <p className="text-xs text-emerald-800/75 dark:text-emerald-200/75 mt-0.5">
                Adjust these regional coefficients to match your vehicle efficiency or local electric
                grid intensity.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleResetFactors}
                disabled={savingFactors}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-200 dark:border-emerald-800 text-xs font-semibold hover:bg-emerald-50 dark:hover:bg-emerald-900/40 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Defaults</span>
              </button>
              <button
                type="button"
                onClick={handleSaveFactors}
                disabled={savingFactors}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-900 dark:bg-emerald-500 text-white dark:text-emerald-950 text-xs font-semibold hover:bg-emerald-800 dark:hover:bg-emerald-400 cursor-pointer"
              >
                {savingFactors ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                <span>Save Factors</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
            <NumberInput
              id="f-car"
              label="Car"
              unit="kg/km"
              step={0.001}
              max={5}
              value={factors.carPerKm}
              onChange={(v) => updateFactor('carPerKm', v)}
            />
            <NumberInput
              id="f-bike"
              label="Bike"
              unit="kg/km"
              step={0.001}
              max={1}
              value={factors.bikePerKm}
              onChange={(v) => updateFactor('bikePerKm', v)}
            />
            <NumberInput
              id="f-bus"
              label="Bus"
              unit="kg/km"
              step={0.001}
              max={2}
              value={factors.busPerKm}
              onChange={(v) => updateFactor('busPerKm', v)}
            />
            <NumberInput
              id="f-train"
              label="Train"
              unit="kg/km"
              step={0.001}
              max={2}
              value={factors.trainPerKm}
              onChange={(v) => updateFactor('trainPerKm', v)}
            />
            <NumberInput
              id="f-kwh"
              label="Electricity"
              unit="kg/kWh"
              step={0.01}
              max={3}
              value={factors.electricityPerKwh}
              onChange={(v) => updateFactor('electricityPerKwh', v)}
            />
            <NumberInput
              id="f-ac"
              label="AC Unit"
              unit="kg/hr"
              step={0.01}
              max={5}
              value={factors.acPerHour}
              onChange={(v) => updateFactor('acPerHour', v)}
            />
            <NumberInput
              id="f-fan"
              label="Fan"
              unit="kg/hr"
              step={0.005}
              max={1}
              value={factors.fanPerHour}
              onChange={(v) => updateFactor('fanPerHour', v)}
            />
            <NumberInput
              id="f-light"
              label="Lighting"
              unit="kg/hr"
              step={0.005}
              max={1}
              value={factors.lightPerHour}
              onChange={(v) => updateFactor('lightPerHour', v)}
            />
            <NumberInput
              id="f-veg"
              label="Veg Diet"
              unit="kg/day"
              step={0.1}
              max={20}
              value={factors.foodVegetarian}
              onChange={(v) => updateFactor('foodVegetarian', v)}
            />
            <NumberInput
              id="f-nonveg"
              label="Non-Veg Diet"
              unit="kg/day"
              step={0.1}
              max={30}
              value={factors.foodNonVegetarian}
              onChange={(v) => updateFactor('foodNonVegetarian', v)}
            />
            <NumberInput
              id="f-waste"
              label="Waste"
              unit="kg CO₂/kg"
              step={0.01}
              max={10}
              value={factors.wastePerKg}
              onChange={(v) => updateFactor('wastePerKg', v)}
            />
          </div>
        </section>
      )}

      {error && (
        <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-sm text-rose-800 dark:text-rose-200">
          {error}
        </div>
      )}

      <form onSubmit={handleSaveResult} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Inputs */}
        <div className="lg:col-span-7 space-y-6">
          {/* A. Transportation */}
          <section className="rounded-2xl bg-white dark:bg-[#101f17] border border-emerald-200/80 dark:border-emerald-900 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <Car className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                <h2 className="font-display text-lg font-bold text-emerald-950 dark:text-emerald-50">
                  A. {copy.calculator.transportation}
                </h2>
              </div>
              <span className="font-mono-num text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                {liveResult.transportCo2.toFixed(2)} kg CO₂e
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <NumberInput
                id="car-km"
                label="Car distance"
                unit="km"
                value={inputs.carKm}
                onChange={(v) => updateInput('carKm', v)}
              />
              <NumberInput
                id="bike-km"
                label="Bike distance"
                unit="km"
                value={inputs.bikeKm}
                onChange={(v) => updateInput('bikeKm', v)}
              />
              <NumberInput
                id="bus-km"
                label="Bus distance"
                unit="km"
                value={inputs.busKm}
                onChange={(v) => updateInput('busKm', v)}
              />
              <NumberInput
                id="train-km"
                label="Train distance"
                unit="km"
                value={inputs.trainKm}
                onChange={(v) => updateInput('trainKm', v)}
              />
            </div>
            <p className="mt-3 text-xs text-emerald-800/70 dark:text-emerald-300/70 flex items-center gap-1.5">
              <Bike className="w-3.5 h-3.5 shrink-0" />
              <span>
                Human-powered cycling defaults to {factors.bikePerKm.toFixed(2)} kg CO₂e/km; adjust in
                factor settings if using an e-bike.
              </span>
            </p>
          </section>

          {/* B. Electricity Usage */}
          <section className="rounded-2xl bg-white dark:bg-[#101f17] border border-emerald-200/80 dark:border-emerald-900 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <Zap className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                <h2 className="font-display text-lg font-bold text-emerald-950 dark:text-emerald-50">
                  B. {copy.calculator.electricity}
                </h2>
              </div>
              <span className="font-mono-num text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                {liveResult.electricityCo2.toFixed(2)} kg CO₂e
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <NumberInput
                id="elec-kwh"
                label="Electricity consumption"
                unit="kWh"
                value={inputs.electricityKwh}
                onChange={(v) => updateInput('electricityKwh', v)}
              />
              <NumberInput
                id="ac-hours"
                label="Hours using AC"
                unit="hours"
                max={24}
                value={inputs.acHours}
                onChange={(v) => updateInput('acHours', v)}
              />
              <NumberInput
                id="fan-hours"
                label="Hours using fans"
                unit="hours"
                max={240}
                value={inputs.fanHours}
                onChange={(v) => updateInput('fanHours', v)}
              />
              <NumberInput
                id="light-hours"
                label="Hours using lights"
                unit="hours"
                max={240}
                value={inputs.lightHours}
                onChange={(v) => updateInput('lightHours', v)}
              />
            </div>
          </section>

          {/* C. Lifestyle */}
          <section className="rounded-2xl bg-white dark:bg-[#101f17] border border-emerald-200/80 dark:border-emerald-900 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                <h2 className="font-display text-lg font-bold text-emerald-950 dark:text-emerald-50">
                  C. {copy.calculator.lifestyle}
                </h2>
              </div>
              <span className="font-mono-num text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                {liveResult.lifestyleCo2.toFixed(2)} kg CO₂e
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-emerald-950 dark:text-emerald-100 mb-1.5">
                  Food habits
                </label>
                <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-emerald-50 dark:bg-[#09130e] border border-emerald-200/80 dark:border-emerald-800">
                  {(['vegetarian', 'non-vegetarian'] as FoodHabit[]).map((habit) => (
                    <button
                      key={habit}
                      type="button"
                      onClick={() => updateInput('foodHabit', habit)}
                      className={`py-2 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        inputs.foodHabit === habit
                          ? 'bg-emerald-900 dark:bg-emerald-500 text-white dark:text-emerald-950'
                          : 'text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100/70 dark:hover:bg-emerald-900/40'
                      }`}
                    >
                      {habit === 'vegetarian' ? 'Vegetarian' : 'Non-Veg'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="shopping-freq"
                  className="block text-xs font-medium text-emerald-950 dark:text-emerald-100 mb-1.5"
                >
                  Shopping frequency
                </label>
                <select
                  id="shopping-freq"
                  value={inputs.shoppingFrequency}
                  onChange={(e) =>
                    updateInput('shoppingFrequency', e.target.value as ShoppingFrequency)
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-[#09130e] text-sm text-emerald-950 dark:text-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                >
                  <option value="low">Minimal / Essentials only</option>
                  <option value="moderate">Moderate weekly shopping</option>
                  <option value="high">Frequent retail / deliveries</option>
                </select>
              </div>

              <NumberInput
                id="waste-kg"
                label="Waste generated / day"
                unit="kg"
                step={0.1}
                max={100}
                value={inputs.wasteKg}
                onChange={(v) => updateInput('wasteKg', v)}
              />
            </div>

            <div>
              <label
                htmlFor="calc-notes"
                className="block text-xs font-medium text-emerald-950 dark:text-emerald-100 mb-1.5"
              >
                Optional Daily Note
              </label>
              <input
                id="calc-notes"
                type="text"
                maxLength={250}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Commuted by train, ran AC in afternoon"
                className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-[#09130e] text-sm text-emerald-950 dark:text-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </section>
        </div>

        {/* Right Live Results Panel */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 rounded-2xl bg-white dark:bg-[#101f17] border border-emerald-200/80 dark:border-emerald-900 p-6 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-emerald-950 dark:text-emerald-50">
              Live Footprint Result
            </h2>
            <ImpactStatusLabel level={liveResult.impactLevel} />
          </div>

          <CircularFootprintGauge
            totalCo2={liveResult.totalCo2}
            impactLevel={liveResult.impactLevel}
          />

          <div className="text-center text-xs text-emerald-800/75 dark:text-emerald-200/75">
            {liveResult.impactLevel === 'Low' &&
              'Below 8.0 kg CO₂e/day — well within sustainable daily targets.'}
            {liveResult.impactLevel === 'Moderate' &&
              'Between 8.0 and 16.0 kg CO₂e/day — small transit or power adjustments can lower this.'}
            {liveResult.impactLevel === 'High' &&
              'Above 16.0 kg CO₂e/day — review your highest category below for reduction ideas.'}
          </div>

          <div className="pt-4 border-t border-emerald-100 dark:border-emerald-900">
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-3">
              Category Breakdown
            </p>
            <CategoryBreakdownBars
              transportCo2={liveResult.transportCo2}
              electricityCo2={liveResult.electricityCo2}
              lifestyleCo2={liveResult.lifestyleCo2}
            />
          </div>

          <div className="pt-4 border-t border-emerald-100 dark:border-emerald-900 space-y-3">
            <button
              type="submit"
              disabled={savingResult}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-900 dark:bg-emerald-500 text-white dark:text-emerald-950 text-sm font-semibold hover:bg-emerald-800 dark:hover:bg-emerald-400 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {savingResult ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving Result...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>{copy.calculator.saveResult}</span>
                </>
              )}
            </button>

            {savedRecord && (
              <div className="rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 p-3.5 text-xs text-emerald-900 dark:text-emerald-100 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  <span>Saved at {new Date(savedRecord.recordedAt).toLocaleTimeString()}</span>
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('history')}
                  className="font-semibold underline whitespace-nowrap cursor-pointer"
                >
                  View History
                </button>
              </div>
            )}
          </div>

          <div className="rounded-xl bg-[#f7f9f6] dark:bg-[#09130e] border border-emerald-100 dark:border-emerald-900 p-3.5 flex items-start gap-2.5 text-xs text-emerald-800/80 dark:text-emerald-200/80 leading-relaxed">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700 dark:text-emerald-400" />
            <span>
              <strong>Estimate Notice:</strong> Results are estimates derived from standard
              lifecycle emission factors (DEFRA/EPA averages). Actual emissions vary by regional
              electricity mix, vehicle fuel economy, and supply chains.
            </span>
          </div>
        </aside>
      </form>
    </div>
  );
}
