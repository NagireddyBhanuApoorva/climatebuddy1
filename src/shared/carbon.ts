export interface EmissionFactors {
  carPerKm: number;
  bikePerKm: number;
  busPerKm: number;
  trainPerKm: number;
  electricityPerKwh: number;
  acPerHour: number;
  fanPerHour: number;
  lightPerHour: number;
  foodVegetarian: number;
  foodNonVegetarian: number;
  shoppingLow: number;
  shoppingModerate: number;
  shoppingHigh: number;
  wastePerKg: number;
}

export const DEFAULT_EMISSION_FACTORS: EmissionFactors = {
  carPerKm: 0.192,
  bikePerKm: 0.0,
  busPerKm: 0.089,
  trainPerKm: 0.035,
  electricityPerKwh: 0.41,
  acPerHour: 0.62,
  fanPerHour: 0.03,
  lightPerHour: 0.015,
  foodVegetarian: 2.4,
  foodNonVegetarian: 5.6,
  shoppingLow: 0.8,
  shoppingModerate: 2.1,
  shoppingHigh: 4.2,
  wastePerKg: 0.58,
};

export type FoodHabit = 'vegetarian' | 'non-vegetarian';
export type ShoppingFrequency = 'low' | 'moderate' | 'high';
export type ImpactLevel = 'Low' | 'Moderate' | 'High';

export interface CalculatorInputs {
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
}

export interface CalculationResult {
  transportCo2: number;
  electricityCo2: number;
  lifestyleCo2: number;
  totalCo2: number;
  impactLevel: ImpactLevel;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function classifyImpact(totalCo2: number): ImpactLevel {
  if (totalCo2 < 8) return 'Low';
  if (totalCo2 <= 16) return 'Moderate';
  return 'High';
}

export function calculateFootprint(
  inputs: CalculatorInputs,
  factors: EmissionFactors = DEFAULT_EMISSION_FACTORS
): CalculationResult {
  const transportCo2 = round2(
    Math.max(0, inputs.carKm) * factors.carPerKm +
      Math.max(0, inputs.bikeKm) * factors.bikePerKm +
      Math.max(0, inputs.busKm) * factors.busPerKm +
      Math.max(0, inputs.trainKm) * factors.trainPerKm
  );

  const electricityCo2 = round2(
    Math.max(0, inputs.electricityKwh) * factors.electricityPerKwh +
      Math.max(0, inputs.acHours) * factors.acPerHour +
      Math.max(0, inputs.fanHours) * factors.fanPerHour +
      Math.max(0, inputs.lightHours) * factors.lightPerHour
  );

  const foodEmission =
    inputs.foodHabit === 'vegetarian' ? factors.foodVegetarian : factors.foodNonVegetarian;

  const shoppingEmission =
    inputs.shoppingFrequency === 'low'
      ? factors.shoppingLow
      : inputs.shoppingFrequency === 'moderate'
        ? factors.shoppingModerate
        : factors.shoppingHigh;

  const lifestyleCo2 = round2(
    foodEmission + shoppingEmission + Math.max(0, inputs.wasteKg) * factors.wastePerKg
  );

  const totalCo2 = round2(transportCo2 + electricityCo2 + lifestyleCo2);

  return {
    transportCo2,
    electricityCo2,
    lifestyleCo2,
    totalCo2,
    impactLevel: classifyImpact(totalCo2),
  };
}
