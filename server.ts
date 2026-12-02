import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { db, sanitizeUser, type UserRow } from './server/db.ts';
import {
  clearSessionCookie,
  createSessionToken,
  hashPassword,
  requireAuth,
  setSessionCookie,
  verifyPassword,
  type AuthenticatedRequest,
} from './server/auth.ts';
import {
  calculateFootprint,
  DEFAULT_EMISSION_FACTORS,
  type CalculatorInputs,
  type EmissionFactors,
} from './src/shared/carbon.ts';
import { ACHIEVEMENT_BADGES, ECO_TIPS, type TipCategory } from './server/tipsData.ts';

interface CalculationRow {
  id: number;
  user_id: number;
  recorded_at: string;
  car_km: number;
  bike_km: number;
  bus_km: number;
  train_km: number;
  electricity_kwh: number;
  ac_hours: number;
  fan_hours: number;
  light_hours: number;
  food_habit: 'vegetarian' | 'non-vegetarian';
  shopping_frequency: 'low' | 'moderate' | 'high';
  waste_kg: number;
  transport_co2: number;
  electricity_co2: number;
  lifestyle_co2: number;
  total_co2: number;
  impact_level: 'Low' | 'Moderate' | 'High';
  factors_snapshot: string;
  notes: string;
}

interface TipCompletionRow {
  id: number;
  user_id: number;
  tip_id: string;
  points_awarded: number;
  completed_date: string;
  completed_at: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const ALLOWED_AVATAR_PRESETS = new Set([
  '',
  'preset:leaf',
  'preset:forest',
  'preset:sprout',
  'preset:mountain',
  'preset:river',
  'preset:sun',
]);

function isValidAvatar(val: unknown): val is string {
  if (typeof val !== 'string') return false;
  if (ALLOWED_AVATAR_PRESETS.has(val)) return true;
  if (/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(val) && val.length <= 450000) {
    return true;
  }
  return false;
}

function getTodayDate(raw?: unknown): string {
  if (typeof raw === 'string' && DATE_RE.test(raw)) return raw;
  return new Date().toISOString().slice(0, 10);
}

function toFiniteNonNegative(val: unknown, max = 100000): number | null {
  const num = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(num) || num < 0 || num > max) return null;
  return Math.round(num * 1000) / 1000;
}

function sanitizeFactors(input: unknown): EmissionFactors | null {
  if (!input || typeof input !== 'object') return null;
  const obj = input as Record<string, unknown>;
  const keys = Object.keys(DEFAULT_EMISSION_FACTORS) as Array<keyof EmissionFactors>;
  const next: EmissionFactors = { ...DEFAULT_EMISSION_FACTORS };
  for (const key of keys) {
    if (obj[key] !== undefined) {
      const n = toFiniteNonNegative(obj[key], 1000);
      if (n === null) return null;
      next[key] = n;
    }
  }
  return next;
}

function getUserFactors(user: UserRow): EmissionFactors {
  if (user.emission_factors_json) {
    try {
      const parsed = JSON.parse(user.emission_factors_json);
      return sanitizeFactors(parsed) ?? { ...DEFAULT_EMISSION_FACTORS };
    } catch {
      return { ...DEFAULT_EMISSION_FACTORS };
    }
  }
  return { ...DEFAULT_EMISSION_FACTORS };
}

function mapCalculation(row: CalculationRow) {
  let factorsSnapshot = DEFAULT_EMISSION_FACTORS;
  try {
    factorsSnapshot = JSON.parse(row.factors_snapshot);
  } catch {
    factorsSnapshot = DEFAULT_EMISSION_FACTORS;
  }
  return {
    id: row.id,
    recordedAt: row.recorded_at,
    carKm: row.car_km,
    bikeKm: row.bike_km,
    busKm: row.bus_km,
    trainKm: row.train_km,
    electricityKwh: row.electricity_kwh,
    acHours: row.ac_hours,
    fanHours: row.fan_hours,
    lightHours: row.light_hours,
    foodHabit: row.food_habit,
    shoppingFrequency: row.shopping_frequency,
    wasteKg: row.waste_kg,
    transportCo2: row.transport_co2,
    electricityCo2: row.electricity_co2,
    lifestyleCo2: row.lifestyle_co2,
    totalCo2: row.total_co2,
    impactLevel: row.impact_level,
    factorsSnapshot,
    notes: row.notes,
  };
}

function computeBadges(
  user: UserRow,
  calculations: CalculationRow[],
  completionsCount: number
) {
  const orderedAsc = [...calculations].sort((a, b) => a.recorded_at.localeCompare(b.recorded_at));
  const hasReduced =
    orderedAsc.length >= 2 &&
    orderedAsc[orderedAsc.length - 1].total_co2 < orderedAsc[0].total_co2;
  const hasLowImpact = calculations.some((c) => c.total_co2 < 8.0);

  const earnedMap: Record<string, boolean> = {
    'badge-first-step': calculations.length >= 1,
    'badge-eco-starter': completionsCount >= 1,
    'badge-low-impact': hasLowImpact,
    'badge-consistent-tracker': calculations.length >= 5,
    'badge-point-collector': user.eco_points >= 100,
    'badge-reducer': hasReduced,
  };

  return ACHIEVEMENT_BADGES.map((b) => ({
    ...b,
    earned: Boolean(earnedMap[b.id]),
  }));
}

function getDominantCategory(calculations: CalculationRow[]): TipCategory | null {
  if (calculations.length === 0) return null;
  let transport = 0;
  let electricity = 0;
  let lifestyle = 0;
  for (const c of calculations) {
    transport += c.transport_co2;
    electricity += c.electricity_co2;
    lifestyle += c.lifestyle_co2;
  }
  if (transport >= electricity && transport >= lifestyle) return 'Transportation';
  if (electricity >= transport && electricity >= lifestyle) return 'Electricity';
  // Check whether food or waste dominates lifestyle
  const nonVegCount = calculations.filter((c) => c.food_habit === 'non-vegetarian').length;
  return nonVegCount >= calculations.length / 2 ? 'Food' : 'Waste Management';
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // Health endpoint
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok' });
  });

  // --- AUTH ROUTES ---
  app.post('/api/auth/signup', (req: Request, res: Response) => {
    const { fullName, email, password, confirmPassword } = req.body ?? {};
    const trimmedName = typeof fullName === 'string' ? fullName.trim() : '';
    const trimmedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

    if (trimmedName.length < 2 || trimmedName.length > 80) {
      res.status(400).json({ error: 'Full name must be between 2 and 80 characters.' });
      return;
    }
    if (!EMAIL_RE.test(trimmedEmail)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (typeof password !== 'string' || password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }
    if (password !== confirmPassword) {
      res.status(400).json({ error: 'Passwords do not match.' });
      return;
    }

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(trimmedEmail);
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const passwordHash = hashPassword(password);
    const createdAt = new Date().toISOString();
    const result = db
      .prepare(
        `INSERT INTO users (full_name, email, password_hash, avatar_url, created_at)
         VALUES (?, ?, ?, ?, ?)`
      )
      .run(trimmedName, trimmedEmail, passwordHash, 'preset:leaf', createdAt);

    const userId = Number(result.lastInsertRowid);
    const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as unknown as UserRow;
    const token = createSessionToken(userId);
    setSessionCookie(res, token);

    res.status(201).json({
      token,
      user: sanitizeUser(userRow),
    });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { email, password, rememberMe } = req.body ?? {};
    const trimmedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

    if (!EMAIL_RE.test(trimmedEmail) || typeof password !== 'string' || !password) {
      res.status(400).json({ error: 'Please enter both a valid email and password.' });
      return;
    }

    const userRow = db
      .prepare('SELECT * FROM users WHERE email = ?')
      .get(trimmedEmail) as UserRow | undefined;

    if (!userRow || !verifyPassword(password, userRow.password_hash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const ttl = rememberMe ? 1000 * 60 * 60 * 24 * 14 : 1000 * 60 * 60 * 12;
    const token = createSessionToken(userRow.id, ttl);
    if (rememberMe) {
      setSessionCookie(res, token);
    } else {
      clearSessionCookie(res);
    }

    res.json({
      token,
      user: sanitizeUser(userRow),
    });
  });

  app.post('/api/auth/forgot-password', (req: Request, res: Response) => {
    const { email } = req.body ?? {};
    const trimmedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (!EMAIL_RE.test(trimmedEmail)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    res.json({
      message:
        'If an account exists for that email, recovery instructions are available from your workspace administrator. Local SQLite mode does not dispatch external emails.',
    });
  });

  app.post('/api/auth/logout', (_req: Request, res: Response) => {
    clearSessionCookie(res);
    res.json({ ok: true });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const user = req.authUser!;
    res.json({ user: sanitizeUser(user) });
  });

  // --- DASHBOARD SUMMARY ---
  app.get('/api/dashboard', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const user = req.authUser!;
    const todayStr = getTodayDate(req.query.localDate);
    const todayDate = new Date(`${todayStr}T00:00:00Z`);
    const weekAgoDate = new Date(todayDate.getTime() - 6 * 86400000);
    const monthAgoDate = new Date(todayDate.getTime() - 29 * 86400000);

    const calculations = db
      .prepare('SELECT * FROM calculations WHERE user_id = ? ORDER BY recorded_at DESC')
      .all(user.id) as unknown as CalculationRow[];

    const completions = db
      .prepare('SELECT * FROM tip_completions WHERE user_id = ?')
      .all(user.id) as unknown as TipCompletionRow[];

    let todayCo2 = 0;
    let weekCo2 = 0;
    let monthCo2 = 0;
    let totalCo2 = 0;
    let transportTotal = 0;
    let electricityTotal = 0;
    let lifestyleTotal = 0;

    const weekAgoStr = weekAgoDate.toISOString().slice(0, 10);
    const monthAgoStr = monthAgoDate.toISOString().slice(0, 10);

    const dayBuckets = new Map<
      string,
      { date: string; transportCo2: number; electricityCo2: number; lifestyleCo2: number; totalCo2: number }
    >();

    for (let i = 6; i >= 0; i--) {
      const d = new Date(todayDate.getTime() - i * 86400000).toISOString().slice(0, 10);
      dayBuckets.set(d, {
        date: d,
        transportCo2: 0,
        electricityCo2: 0,
        lifestyleCo2: 0,
        totalCo2: 0,
      });
    }

    for (const row of calculations) {
      const dayKey = row.recorded_at.slice(0, 10);
      totalCo2 += row.total_co2;
      transportTotal += row.transport_co2;
      electricityTotal += row.electricity_co2;
      lifestyleTotal += row.lifestyle_co2;

      if (dayKey === todayStr) {
        todayCo2 += row.total_co2;
      }
      if (dayKey >= weekAgoStr && dayKey <= todayStr) {
        weekCo2 += row.total_co2;
      }
      if (dayKey >= monthAgoStr && dayKey <= todayStr) {
        monthCo2 += row.total_co2;
      }

      const bucket = dayBuckets.get(dayKey);
      if (bucket) {
        bucket.transportCo2 = Math.round((bucket.transportCo2 + row.transport_co2) * 100) / 100;
        bucket.electricityCo2 = Math.round((bucket.electricityCo2 + row.electricity_co2) * 100) / 100;
        bucket.lifestyleCo2 = Math.round((bucket.lifestyleCo2 + row.lifestyle_co2) * 100) / 100;
        bucket.totalCo2 = Math.round((bucket.totalCo2 + row.total_co2) * 100) / 100;
      }
    }

    const avgCo2 = calculations.length > 0 ? totalCo2 / calculations.length : null;
    const tipBonus = Math.min(15, Math.floor(user.eco_points / 20));
    const ecoScore =
      avgCo2 === null
        ? null
        : Math.max(0, Math.min(100, Math.round(105 - avgCo2 * 3.5 + tipBonus)));

    const dailyTargetKg = 8.0;
    const todayCompletedTips = completions.filter((c) => c.completed_date === todayStr).length;
    const dominantCategory = getDominantCategory(calculations);
    const recommendedTips = (
      dominantCategory
        ? ECO_TIPS.filter((t) => t.category === dominantCategory)
        : ECO_TIPS.filter((t) => t.isDailyChallenge)
    ).slice(0, 3);

    const badges = computeBadges(user, calculations, completions.length);

    res.json({
      hasData: calculations.length > 0,
      summary: {
        todayCo2: Math.round(todayCo2 * 100) / 100,
        weekCo2: Math.round(weekCo2 * 100) / 100,
        monthCo2: Math.round(monthCo2 * 100) / 100,
        totalCo2: Math.round(totalCo2 * 100) / 100,
        averageCo2: avgCo2 !== null ? Math.round(avgCo2 * 100) / 100 : null,
        totalEntries: calculations.length,
        ecoScore,
        ecoPoints: user.eco_points,
        dailyTargetKg,
        todayCompletedTips,
        totalCompletedTips: completions.length,
      },
      categoryTotals: {
        transportCo2: Math.round(transportTotal * 100) / 100,
        electricityCo2: Math.round(electricityTotal * 100) / 100,
        lifestyleCo2: Math.round(lifestyleTotal * 100) / 100,
      },
      weeklyTrend: Array.from(dayBuckets.values()),
      recentCalculations: calculations.slice(0, 5).map(mapCalculation),
      dominantCategory,
      recommendedTips,
      badges,
    });
  });

  // --- EMISSION FACTORS ---
  app.get('/api/factors', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    res.json({
      factors: getUserFactors(req.authUser!),
      defaults: DEFAULT_EMISSION_FACTORS,
    });
  });

  app.put('/api/factors', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const user = req.authUser!;
    if (req.body?.reset === true) {
      db.prepare('UPDATE users SET emission_factors_json = ? WHERE id = ?').run('', user.id);
      res.json({ factors: DEFAULT_EMISSION_FACTORS });
      return;
    }
    const sanitized = sanitizeFactors(req.body?.factors);
    if (!sanitized) {
      res.status(400).json({ error: 'All emission factors must be valid non-negative numbers.' });
      return;
    }
    db.prepare('UPDATE users SET emission_factors_json = ? WHERE id = ?').run(
      JSON.stringify(sanitized),
      user.id
    );
    res.json({ factors: sanitized });
  });

  // --- CALCULATIONS & HISTORY ---
  app.get('/api/calculations', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const user = req.authUser!;
    const period = typeof req.query.period === 'string' ? req.query.period : 'all';
    const searchDate = typeof req.query.date === 'string' ? req.query.date.trim() : '';
    const todayStr = getTodayDate(req.query.localDate);
    const todayDate = new Date(`${todayStr}T00:00:00Z`);

    let rows = db
      .prepare('SELECT * FROM calculations WHERE user_id = ? ORDER BY recorded_at DESC')
      .all(user.id) as unknown as CalculationRow[];

    // Compute overall reduction progress from full history before filtering
    let reductionPercent: number | null = null;
    if (rows.length >= 2) {
      const chronological = [...rows].sort((a, b) => a.recorded_at.localeCompare(b.recorded_at));
      const mid = Math.floor(chronological.length / 2);
      const firstHalf = chronological.slice(0, mid);
      const secondHalf = chronological.slice(mid);
      const firstAvg = firstHalf.reduce((s, r) => s + r.total_co2, 0) / firstHalf.length;
      const secondAvg = secondHalf.reduce((s, r) => s + r.total_co2, 0) / secondHalf.length;
      if (firstAvg > 0) {
        reductionPercent = Math.round(((firstAvg - secondAvg) / firstAvg) * 1000) / 10;
      }
    }

    if (period === 'day') {
      rows = rows.filter((r) => r.recorded_at.slice(0, 10) === todayStr);
    } else if (period === 'week') {
      const weekStart = new Date(todayDate.getTime() - 6 * 86400000).toISOString().slice(0, 10);
      rows = rows.filter((r) => r.recorded_at.slice(0, 10) >= weekStart);
    } else if (period === 'month') {
      const monthStart = new Date(todayDate.getTime() - 29 * 86400000).toISOString().slice(0, 10);
      rows = rows.filter((r) => r.recorded_at.slice(0, 10) >= monthStart);
    }

    if (searchDate) {
      rows = rows.filter((r) => r.recorded_at.slice(0, 10).includes(searchDate));
    }

    res.json({
      calculations: rows.map(mapCalculation),
      reductionPercent,
    });
  });

  app.post('/api/calculations', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const user = req.authUser!;
    const body = req.body ?? {};

    const carKm = toFiniteNonNegative(body.carKm ?? 0, 10000);
    const bikeKm = toFiniteNonNegative(body.bikeKm ?? 0, 10000);
    const busKm = toFiniteNonNegative(body.busKm ?? 0, 10000);
    const trainKm = toFiniteNonNegative(body.trainKm ?? 0, 10000);
    const electricityKwh = toFiniteNonNegative(body.electricityKwh ?? 0, 10000);
    const acHours = toFiniteNonNegative(body.acHours ?? 0, 24);
    const fanHours = toFiniteNonNegative(body.fanHours ?? 0, 240);
    const lightHours = toFiniteNonNegative(body.lightHours ?? 0, 240);
    const wasteKg = toFiniteNonNegative(body.wasteKg ?? 0, 500);

    if (
      carKm === null ||
      bikeKm === null ||
      busKm === null ||
      trainKm === null ||
      electricityKwh === null ||
      acHours === null ||
      fanHours === null ||
      lightHours === null ||
      wasteKg === null
    ) {
      res.status(400).json({ error: 'All numeric inputs must be valid non-negative values within range.' });
      return;
    }

    const foodHabit = body.foodHabit === 'vegetarian' ? 'vegetarian' : body.foodHabit === 'non-vegetarian' ? 'non-vegetarian' : null;
    const shoppingFrequency =
      body.shoppingFrequency === 'low' ||
      body.shoppingFrequency === 'moderate' ||
      body.shoppingFrequency === 'high'
        ? body.shoppingFrequency
        : null;

    if (!foodHabit || !shoppingFrequency) {
      res.status(400).json({ error: 'Invalid food habit or shopping frequency value.' });
      return;
    }

    const customFactors = body.factors ? sanitizeFactors(body.factors) : null;
    const factors = customFactors ?? getUserFactors(user);
    const inputs: CalculatorInputs = {
      carKm,
      bikeKm,
      busKm,
      trainKm,
      electricityKwh,
      acHours,
      fanHours,
      lightHours,
      foodHabit,
      shoppingFrequency,
      wasteKg,
    };

    const result = calculateFootprint(inputs, factors);
    const recordedAt =
      typeof body.recordedAt === 'string' && !Number.isNaN(Date.parse(body.recordedAt))
        ? new Date(body.recordedAt).toISOString()
        : new Date().toISOString();
    const notes = typeof body.notes === 'string' ? body.notes.trim().slice(0, 300) : '';

    const insert = db
      .prepare(
        `INSERT INTO calculations (
          user_id, recorded_at,
          car_km, bike_km, bus_km, train_km,
          electricity_kwh, ac_hours, fan_hours, light_hours,
          food_habit, shopping_frequency, waste_kg,
          transport_co2, electricity_co2, lifestyle_co2, total_co2,
          impact_level, factors_snapshot, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        user.id,
        recordedAt,
        carKm,
        bikeKm,
        busKm,
        trainKm,
        electricityKwh,
        acHours,
        fanHours,
        lightHours,
        foodHabit,
        shoppingFrequency,
        wasteKg,
        result.transportCo2,
        result.electricityCo2,
        result.lifestyleCo2,
        result.totalCo2,
        result.impactLevel,
        JSON.stringify(factors),
        notes
      );

    const saved = db
      .prepare('SELECT * FROM calculations WHERE id = ? AND user_id = ?')
      .get(Number(insert.lastInsertRowid), user.id) as unknown as CalculationRow;
    // Send carbon report notification through n8n
if (user.notifications_enabled && process.env.N8N_WEBHOOK_URL) {
  void fetch(process.env.N8N_WEBHOOK_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: user.full_name,
      email: user.email,
      totalEmission: saved.total_co2,
    }),
  }).catch((error) => {
    console.error('n8n notification failed:', error);
  });
}

    res.status(201).json({
      calculation: mapCalculation(saved),
    });
  });

  app.delete('/api/calculations/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const user = req.authUser!;
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid calculation ID.' });
      return;
    }

    const result = db
      .prepare('DELETE FROM calculations WHERE id = ? AND user_id = ?')
      .run(id, user.id);

    if (result.changes === 0) {
      res.status(404).json({ error: 'Calculation record not found.' });
      return;
    }

    res.json({ ok: true });
  });

  // --- ECO TIPS & CHALLENGES ---
  app.get('/api/tips', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const user = req.authUser!;
    const todayStr = getTodayDate(req.query.localDate);

    const calculations = db
      .prepare('SELECT * FROM calculations WHERE user_id = ? ORDER BY recorded_at DESC LIMIT 20')
      .all(user.id) as unknown as CalculationRow[];

    const completions = db
      .prepare('SELECT * FROM tip_completions WHERE user_id = ? ORDER BY completed_at DESC')
      .all(user.id) as unknown as TipCompletionRow[];

    const completedTodaySet = new Set(
      completions.filter((c) => c.completed_date === todayStr).map((c) => c.tip_id)
    );
    const totalCompletedIds = new Set(completions.map((c) => c.tip_id));

    const dominantCategory = getDominantCategory(calculations);
    const latestImpact = calculations[0]?.impact_level ?? null;

    // Deterministic Daily Eco Tip rotated by day-of-year
    const daySeed = Number(todayStr.replace(/-/g, '')) % ECO_TIPS.length;
    const dailyTip = ECO_TIPS[daySeed];

    const tipsWithStatus = ECO_TIPS.map((tip) => ({
      ...tip,
      completedToday: completedTodaySet.has(tip.id),
      timesCompleted: completions.filter((c) => c.tip_id === tip.id).length,
      isRecommended: dominantCategory ? tip.category === dominantCategory : tip.isDailyChallenge,
    }));

    const allCalculations = db
      .prepare('SELECT * FROM calculations WHERE user_id = ?')
      .all(user.id) as unknown as CalculationRow[];

    res.json({
      ecoPoints: user.eco_points,
      dominantCategory,
      latestImpact,
      dailyTip: {
        ...dailyTip,
        completedToday: completedTodaySet.has(dailyTip.id),
      },
      tips: tipsWithStatus,
      completedCountTotal: completions.length,
      uniqueTipsCompleted: totalCompletedIds.size,
      badges: computeBadges(user, allCalculations, completions.length),
    });
  });

  app.post('/api/tips/:tipId/complete', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const user = req.authUser!;
    const { tipId } = req.params;
    const todayStr = getTodayDate(req.body?.localDate);

    const tip = ECO_TIPS.find((t) => t.id === tipId);
    if (!tip) {
      res.status(404).json({ error: 'Eco tip not found.' });
      return;
    }

    const existing = db
      .prepare(
        'SELECT id FROM tip_completions WHERE user_id = ? AND tip_id = ? AND completed_date = ?'
      )
      .get(user.id, tip.id, todayStr);

    if (existing) {
      res.status(409).json({ error: 'You already completed this eco tip today.' });
      return;
    }

    const nowIso = new Date().toISOString();
    db.exec('BEGIN');
    try {
      db.prepare(
        `INSERT INTO tip_completions (user_id, tip_id, points_awarded, completed_date, completed_at)
         VALUES (?, ?, ?, ?, ?)`
      ).run(user.id, tip.id, tip.points, todayStr, nowIso);

      db.prepare('UPDATE users SET eco_points = eco_points + ? WHERE id = ?').run(
        tip.points,
        user.id
      );
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }

    const updatedUser = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id) as unknown as UserRow;
    res.json({
      ecoPoints: updatedUser.eco_points,
      pointsAwarded: tip.points,
      tipId: tip.id,
    });
  });

  // --- SETTINGS ---
  app.put('/api/settings/profile', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const user = req.authUser!;
    const { fullName, email, avatarUrl } = req.body ?? {};
    const trimmedName = typeof fullName === 'string' ? fullName.trim() : '';
    const trimmedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

    if (trimmedName.length < 2 || trimmedName.length > 80) {
      res.status(400).json({ error: 'Name must be between 2 and 80 characters.' });
      return;
    }
    if (!EMAIL_RE.test(trimmedEmail)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (!isValidAvatar(avatarUrl ?? '')) {
      res.status(400).json({ error: 'Invalid profile picture format or size exceeds 300KB.' });
      return;
    }

    const emailConflict = db
      .prepare('SELECT id FROM users WHERE email = ? AND id != ?')
      .get(trimmedEmail, user.id);
    if (emailConflict) {
      res.status(409).json({ error: 'Another account already uses this email address.' });
      return;
    }

    db.prepare('UPDATE users SET full_name = ?, email = ?, avatar_url = ? WHERE id = ?').run(
      trimmedName,
      trimmedEmail,
      avatarUrl ?? '',
      user.id
    );

    const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id) as unknown as UserRow;
    res.json({ user: sanitizeUser(updated) });
  });

  app.put('/api/settings/preferences', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const user = req.authUser!;
    const {
      theme,
      language,
      notificationsEnabled,
      dailyReminderEnabled,
      dailyReminderTime,
      privacyProfilePublic,
      privacyAnalytics,
    } = req.body ?? {};

    const nextTheme = theme === 'dark' ? 'dark' : theme === 'light' ? 'light' : user.theme;
    const nextLang =
      language === 'en' || language === 'es' || language === 'fr' || language === 'de'
        ? language
        : user.language;
    const nextNotif =
      typeof notificationsEnabled === 'boolean'
        ? notificationsEnabled
          ? 1
          : 0
        : user.notifications_enabled;
    const nextReminder =
      typeof dailyReminderEnabled === 'boolean'
        ? dailyReminderEnabled
          ? 1
          : 0
        : user.daily_reminder_enabled;
    const nextReminderTime =
      typeof dailyReminderTime === 'string' && /^\d{2}:\d{2}$/.test(dailyReminderTime)
        ? dailyReminderTime
        : user.daily_reminder_time;
    const nextPrivacyPublic =
      typeof privacyProfilePublic === 'boolean'
        ? privacyProfilePublic
          ? 1
          : 0
        : user.privacy_profile_public;
    const nextPrivacyAnalytics =
      typeof privacyAnalytics === 'boolean' ? (privacyAnalytics ? 1 : 0) : user.privacy_analytics;

    db.prepare(
      `UPDATE users SET
        theme = ?,
        language = ?,
        notifications_enabled = ?,
        daily_reminder_enabled = ?,
        daily_reminder_time = ?,
        privacy_profile_public = ?,
        privacy_analytics = ?
       WHERE id = ?`
    ).run(
      nextTheme,
      nextLang,
      nextNotif,
      nextReminder,
      nextReminderTime,
      nextPrivacyPublic,
      nextPrivacyAnalytics,
      user.id
    );

    const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id) as unknown as UserRow;
    res.json({ user: sanitizeUser(updated) });
  });

  app.put('/api/settings/password', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const user = req.authUser!;
    const { currentPassword, newPassword, confirmPassword } = req.body ?? {};

    if (typeof currentPassword !== 'string' || !verifyPassword(currentPassword, user.password_hash)) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }
    if (typeof newPassword !== 'string' || newPassword.length < 8) {
      res.status(400).json({ error: 'New password must be at least 8 characters long.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      res.status(400).json({ error: 'New passwords do not match.' });
      return;
    }

    const newHash = hashPassword(newPassword);
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(newHash, user.id);
    res.json({ ok: true });
  });

  app.get('/api/settings/export', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const user = req.authUser!;
    const calculations = db
      .prepare('SELECT * FROM calculations WHERE user_id = ? ORDER BY recorded_at DESC')
      .all(user.id) as unknown as CalculationRow[];
    const tipCompletions = db
      .prepare('SELECT * FROM tip_completions WHERE user_id = ? ORDER BY completed_at DESC')
      .all(user.id) as unknown as TipCompletionRow[];

    const payload = {
      exportedAt: new Date().toISOString(),
      profile: sanitizeUser(user),
      calculations: calculations.map(mapCalculation),
      tipCompletions,
    };

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename="climatebuddy-personal-data.json"');
    res.send(JSON.stringify(payload, null, 2));
  });

  app.delete('/api/settings/account', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const user = req.authUser!;
    const { password } = req.body ?? {};
    if (typeof password !== 'string' || !verifyPassword(password, user.password_hash)) {
      res.status(401).json({ error: 'Password verification failed. Account was not deleted.' });
      return;
    }

    db.prepare('DELETE FROM users WHERE id = ?').run(user.id);
    clearSessionCookie(res);
    res.json({ ok: true });
  });

  // --- VITE / STATIC SERVING ---
  const distDir = path.resolve(process.cwd(), 'dist');
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(distDir);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`ClimateBuddy server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start ClimateBuddy server:', err);
  process.exit(1);
});
