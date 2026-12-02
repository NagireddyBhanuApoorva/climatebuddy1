import { useState } from 'react';
import { motion } from 'motion/react';
import { AlertCircle, AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { ImpactLevel } from '../shared/carbon.ts';

export function ImpactStatusLabel({ level }: { level: ImpactLevel }) {
  if (level === 'Low') {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
        <CheckCircle2 className="w-4 h-4 shrink-0" />
        <span>Low Impact</span>
      </span>
    );
  }
  if (level === 'Moderate') {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700 dark:text-amber-400 whitespace-nowrap">
        <AlertTriangle className="w-4 h-4 shrink-0" />
        <span>Moderate Impact</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-700 dark:text-rose-400 whitespace-nowrap">
      <AlertCircle className="w-4 h-4 shrink-0" />
      <span>High Impact</span>
    </span>
  );
}

export function CircularFootprintGauge({
  totalCo2,
  impactLevel,
  maxScale = 24,
}: {
  totalCo2: number;
  impactLevel: ImpactLevel;
  maxScale?: number;
}) {
  const radius = 78;
  const circumference = 2 * Math.PI * radius;
  const ratio = Math.min(1, Math.max(0, totalCo2 / maxScale));
  const targetOffset = circumference * (1 - ratio);

  const strokeColor =
    impactLevel === 'Low'
      ? '#15803d'
      : impactLevel === 'Moderate'
        ? '#d97706'
        : '#dc2626';

  return (
    <div className="relative flex flex-col items-center justify-center py-2">
      <svg width="196" height="196" viewBox="0 0 196 196" className="-rotate-90">
        <circle
          cx="98"
          cy="98"
          r={radius}
          fill="none"
          stroke="currentColor"
          className="text-emerald-100 dark:text-emerald-950"
          strokeWidth="14"
        />
        <motion.circle
          cx="98"
          cy="98"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: targetOffset }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
        <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
          Daily Estimate
        </span>
        <span className="font-mono-num text-3xl font-bold text-emerald-950 dark:text-emerald-50 mt-0.5">
          {totalCo2.toFixed(2)}
        </span>
        <span className="text-xs text-emerald-800/70 dark:text-emerald-200/70">kg CO₂e</span>
      </div>
    </div>
  );
}

export function CategoryBreakdownBars({
  transportCo2,
  electricityCo2,
  lifestyleCo2,
}: {
  transportCo2: number;
  electricityCo2: number;
  lifestyleCo2: number;
}) {
  const total = Math.max(0.01, transportCo2 + electricityCo2 + lifestyleCo2);
  const rows = [
    {
      label: 'Transportation',
      value: transportCo2,
      pct: Math.round((transportCo2 / total) * 100),
      barClass: 'bg-emerald-800 dark:bg-emerald-400',
    },
    {
      label: 'Electricity',
      value: electricityCo2,
      pct: Math.round((electricityCo2 / total) * 100),
      barClass: 'bg-emerald-500 dark:bg-teal-400',
    },
    {
      label: 'Lifestyle',
      value: lifestyleCo2,
      pct: Math.round((lifestyleCo2 / total) * 100),
      barClass: 'bg-lime-600 dark:bg-lime-400',
    },
  ];

  return (
    <div className="space-y-3.5">
      {rows.map((row) => (
        <div key={row.label} className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-emerald-950 dark:text-emerald-100">{row.label}</span>
            <span className="font-mono-num text-emerald-800 dark:text-emerald-200">
              {row.value.toFixed(2)} kg · {row.pct}%
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-emerald-100 dark:bg-emerald-950 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${row.barClass}`}
              style={{ width: `${Math.min(100, Math.max(row.value > 0 ? 3 : 0, row.pct))}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export interface ChartPoint {
  label: string;
  totalCo2: number;
  transportCo2: number;
  electricityCo2: number;
  lifestyleCo2: number;
}

export function TrendLineChart({
  data,
  height = 230,
}: {
  data: ChartPoint[];
  height?: number;
}) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const width = 640;
  const padLeft = 44;
  const padRight = 18;
  const padTop = 20;
  const padBottom = 34;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const maxVal = Math.max(10, ...data.map((d) => d.totalCo2)) * 1.15;

  const getX = (idx: number) =>
    data.length <= 1 ? padLeft + plotW / 2 : padLeft + (idx / (data.length - 1)) * plotW;
  const getY = (val: number) => padTop + plotH - (val / maxVal) * plotH;

  const linePath = data
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(d.totalCo2).toFixed(1)}`)
    .join(' ');

  const areaPath =
    data.length > 0
      ? `${linePath} L ${getX(data.length - 1).toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${getX(0).toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
      : '';

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(maxVal * t * 10) / 10);

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Carbon emission trend line chart"
      >
        <defs>
          <linearGradient id="cbAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {yTicks.map((tick) => {
          const y = getY(tick);
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                x2={width - padRight}
                y1={y}
                y2={y}
                stroke="currentColor"
                className="text-emerald-200/70 dark:text-emerald-900/80"
                strokeDasharray="3 3"
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-emerald-800/70 dark:fill-emerald-300/70 text-[10px] font-mono-num"
              >
                {tick.toFixed(0)}
              </text>
            </g>
          );
        })}

        {data.length > 1 && <path d={areaPath} fill="url(#cbAreaGrad)" />}
        {data.length > 1 && (
          <path
            d={linePath}
            fill="none"
            stroke="#059669"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        )}

        {data.map((d, i) => {
          const cx = getX(i);
          const cy = getY(d.totalCo2);
          const showLabel = data.length <= 8 || i % Math.ceil(data.length / 6) === 0 || i === data.length - 1;
          return (
            <g
              key={`${d.label}-${i}`}
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
              className="cursor-pointer"
            >
              <rect
                x={cx - 16}
                y={padTop}
                width="32"
                height={plotH}
                fill="transparent"
              />
              <circle
                cx={cx}
                cy={cy}
                r={hoverIdx === i ? 6 : 4}
                className="fill-emerald-700 dark:fill-emerald-400 stroke-white dark:stroke-emerald-950"
                strokeWidth="2"
              />
              {showLabel && (
                <text
                  x={cx}
                  y={height - 10}
                  textAnchor="middle"
                  className="fill-emerald-800/75 dark:fill-emerald-300/75 text-[10px] font-mono-num"
                >
                  {d.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {hoverIdx !== null && data[hoverIdx] && (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/90 border border-emerald-200 dark:border-emerald-800 text-xs">
          <span className="font-semibold text-emerald-950 dark:text-emerald-100">
            {data[hoverIdx].label}
          </span>
          <div className="flex flex-wrap items-center gap-3 font-mono-num text-emerald-800 dark:text-emerald-200">
            <span>Total: {data[hoverIdx].totalCo2.toFixed(2)} kg</span>
            <span>Transport: {data[hoverIdx].transportCo2.toFixed(2)}</span>
            <span>Electricity: {data[hoverIdx].electricityCo2.toFixed(2)}</span>
            <span>Lifestyle: {data[hoverIdx].lifestyleCo2.toFixed(2)}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export function StackedBarChart({
  data,
  height = 230,
}: {
  data: ChartPoint[];
  height?: number;
}) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const width = 640;
  const padLeft = 44;
  const padRight = 18;
  const padTop = 20;
  const padBottom = 34;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const maxVal = Math.max(10, ...data.map((d) => d.totalCo2)) * 1.15;
  const slotW = data.length > 0 ? plotW / data.length : plotW;
  const barW = Math.min(34, Math.max(10, slotW * 0.56));

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(maxVal * t * 10) / 10);

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Carbon emission stacked category bar chart"
      >
        {yTicks.map((tick) => {
          const y = padTop + plotH - (tick / maxVal) * plotH;
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                x2={width - padRight}
                y1={y}
                y2={y}
                stroke="currentColor"
                className="text-emerald-200/70 dark:text-emerald-900/80"
                strokeDasharray="3 3"
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-emerald-800/70 dark:fill-emerald-300/70 text-[10px] font-mono-num"
              >
                {tick.toFixed(0)}
              </text>
            </g>
          );
        })}

        {data.map((d, i) => {
          const x = padLeft + i * slotW + (slotW - barW) / 2;
          const hTrans = (d.transportCo2 / maxVal) * plotH;
          const hElec = (d.electricityCo2 / maxVal) * plotH;
          const hLife = (d.lifestyleCo2 / maxVal) * plotH;

          const yBase = padTop + plotH;
          const yTrans = yBase - hTrans;
          const yElec = yTrans - hElec;
          const yLife = yElec - hLife;

          const showLabel = data.length <= 10 || i % Math.ceil(data.length / 7) === 0;

          return (
            <g
              key={`${d.label}-${i}`}
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
              className="cursor-pointer"
            >
              <rect
                x={x}
                y={yTrans}
                width={barW}
                height={Math.max(0, hTrans)}
                rx="2"
                fill="#14532d"
                opacity={hoverIdx === i ? 1 : 0.9}
              />
              <rect
                x={x}
                y={yElec}
                width={barW}
                height={Math.max(0, hElec)}
                rx="2"
                fill="#10b981"
                opacity={hoverIdx === i ? 1 : 0.9}
              />
              <rect
                x={x}
                y={yLife}
                width={barW}
                height={Math.max(0, hLife)}
                rx="2"
                fill="#65a30d"
                opacity={hoverIdx === i ? 1 : 0.9}
              />
              {showLabel && (
                <text
                  x={x + barW / 2}
                  y={height - 10}
                  textAnchor="middle"
                  className="fill-emerald-800/75 dark:fill-emerald-300/75 text-[10px] font-mono-num"
                >
                  {d.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-3 text-xs text-emerald-800 dark:text-emerald-200">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#14532d]" /> Transportation
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#10b981]" /> Electricity
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#65a30d]" /> Lifestyle
          </span>
        </div>
        {hoverIdx !== null && data[hoverIdx] && (
          <span className="font-mono-num font-semibold text-emerald-950 dark:text-emerald-50">
            {data[hoverIdx].label}: {data[hoverIdx].totalCo2.toFixed(2)} kg CO₂e
          </span>
        )}
      </div>
    </div>
  );
}
