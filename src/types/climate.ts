import type { EmissionFactors, FoodHabit, ImpactLevel, ShoppingFrequency } from '../shared/carbon.ts';

export type AppPage =
  | 'landing'
  | 'login'
  | 'signup'
  | 'about'
  | 'dashboard'
  | 'calculator'
  | 'tips'
  | 'history'
  | 'settings';

export type ThemeMode = 'light' | 'dark';
export type LanguageCode = 'en' | 'es' | 'fr' | 'de';

export interface UserProfile {
  id: number;
  fullName: string;
  email: string;
  avatarUrl: string;
  ecoPoints: number;
  theme: ThemeMode;
  language: LanguageCode;
  notificationsEnabled: boolean;
  dailyReminderEnabled: boolean;
  dailyReminderTime: string;
  privacyProfilePublic: boolean;
  privacyAnalytics: boolean;
  emissionFactors: EmissionFactors;
  createdAt: string;
}

export interface CalculationRecord {
  id: number;
  recordedAt: string;
  carKm: number;
  bikeKm: number;
  busKm: number;
  trainKm: number;
  electricityKwh: number;
  acHours: number;
  fanHours: number;
  lightHours: number;
  foodHabit: FoodHabit;
  shoppingFrequency: ShoppingFrequency;
  wasteKg: number;
  transportCo2: number;
  electricityCo2: number;
  lifestyleCo2: number;
  totalCo2: number;
  impactLevel: ImpactLevel;
  factorsSnapshot: EmissionFactors;
  notes: string;
}

export interface EcoTipItem {
  id: string;
  category: 'Transportation' | 'Electricity' | 'Food' | 'Water' | 'Waste Management';
  title: string;
  explanation: string;
  impactEstimate: string;
  points: number;
  isDailyChallenge: boolean;
  completedToday?: boolean;
  timesCompleted?: number;
  isRecommended?: boolean;
}

export interface BadgeItem {
  id: string;
  title: string;
  description: string;
  criteriaText: string;
  earned: boolean;
}

export interface DashboardData {
  hasData: boolean;
  summary: {
    todayCo2: number;
    weekCo2: number;
    monthCo2: number;
    totalCo2: number;
    averageCo2: number | null;
    totalEntries: number;
    ecoScore: number | null;
    ecoPoints: number;
    dailyTargetKg: number;
    todayCompletedTips: number;
    totalCompletedTips: number;
  };
  categoryTotals: {
    transportCo2: number;
    electricityCo2: number;
    lifestyleCo2: number;
  };
  weeklyTrend: Array<{
    date: string;
    transportCo2: number;
    electricityCo2: number;
    lifestyleCo2: number;
    totalCo2: number;
  }>;
  recentCalculations: CalculationRecord[];
  dominantCategory: EcoTipItem['category'] | null;
  recommendedTips: EcoTipItem[];
  badges: BadgeItem[];
}

export interface TipsResponse {
  ecoPoints: number;
  dominantCategory: EcoTipItem['category'] | null;
  latestImpact: ImpactLevel | null;
  dailyTip: EcoTipItem & { completedToday: boolean };
  tips: EcoTipItem[];
  completedCountTotal: number;
  uniqueTipsCompleted: number;
  badges: BadgeItem[];
}
