import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import { DEFAULT_EMISSION_FACTORS } from '../src/shared/carbon.ts';

const dbPath = path.resolve(process.cwd(), 'climatebuddy.db');
export const db = new DatabaseSync(dbPath);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    avatar_url TEXT NOT NULL DEFAULT '',
    eco_points INTEGER NOT NULL DEFAULT 0,
    theme TEXT NOT NULL DEFAULT 'light',
    language TEXT NOT NULL DEFAULT 'en',
    notifications_enabled INTEGER NOT NULL DEFAULT 1,
    daily_reminder_enabled INTEGER NOT NULL DEFAULT 1,
    daily_reminder_time TEXT NOT NULL DEFAULT '09:00',
    privacy_profile_public INTEGER NOT NULL DEFAULT 0,
    privacy_analytics INTEGER NOT NULL DEFAULT 1,
    emission_factors_json TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS calculations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    recorded_at TEXT NOT NULL,
    car_km REAL NOT NULL,
    bike_km REAL NOT NULL,
    bus_km REAL NOT NULL,
    train_km REAL NOT NULL,
    electricity_kwh REAL NOT NULL,
    ac_hours REAL NOT NULL,
    fan_hours REAL NOT NULL,
    light_hours REAL NOT NULL,
    food_habit TEXT NOT NULL,
    shopping_frequency TEXT NOT NULL,
    waste_kg REAL NOT NULL,
    transport_co2 REAL NOT NULL,
    electricity_co2 REAL NOT NULL,
    lifestyle_co2 REAL NOT NULL,
    total_co2 REAL NOT NULL,
    impact_level TEXT NOT NULL,
    factors_snapshot TEXT NOT NULL,
    notes TEXT NOT NULL DEFAULT ''
  );

  CREATE INDEX IF NOT EXISTS idx_calculations_user_date
    ON calculations(user_id, recorded_at DESC);

  CREATE TABLE IF NOT EXISTS tip_completions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    tip_id TEXT NOT NULL,
    points_awarded INTEGER NOT NULL,
    completed_date TEXT NOT NULL,
    completed_at TEXT NOT NULL,
    UNIQUE(user_id, tip_id, completed_date)
  );

  CREATE INDEX IF NOT EXISTS idx_tip_completions_user_date
    ON tip_completions(user_id, completed_date DESC);
`);

export interface UserRow {
  id: number;
  full_name: string;
  email: string;
  password_hash: string;
  avatar_url: string;
  eco_points: number;
  theme: 'light' | 'dark';
  language: 'en' | 'es' | 'fr' | 'de';
  notifications_enabled: number;
  daily_reminder_enabled: number;
  daily_reminder_time: string;
  privacy_profile_public: number;
  privacy_analytics: number;
  emission_factors_json: string;
  created_at: string;
}

export function sanitizeUser(row: UserRow) {
  let emissionFactors = { ...DEFAULT_EMISSION_FACTORS };
  if (row.emission_factors_json) {
    try {
      const parsed = JSON.parse(row.emission_factors_json);
      emissionFactors = { ...DEFAULT_EMISSION_FACTORS, ...parsed };
    } catch {
      emissionFactors = { ...DEFAULT_EMISSION_FACTORS };
    }
  }
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    avatarUrl: row.avatar_url,
    ecoPoints: row.eco_points,
    theme: row.theme,
    language: row.language,
    notificationsEnabled: Boolean(row.notifications_enabled),
    dailyReminderEnabled: Boolean(row.daily_reminder_enabled),
    dailyReminderTime: row.daily_reminder_time,
    privacyProfilePublic: Boolean(row.privacy_profile_public),
    privacyAnalytics: Boolean(row.privacy_analytics),
    emissionFactors,
    createdAt: row.created_at,
  };
}
