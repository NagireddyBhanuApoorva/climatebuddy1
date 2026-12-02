export type TipCategory =
  | 'Transportation'
  | 'Electricity'
  | 'Food'
  | 'Water'
  | 'Waste Management';

export interface EcoTip {
  id: string;
  category: TipCategory;
  title: string;
  explanation: string;
  impactEstimate: string;
  points: number;
  isDailyChallenge: boolean;
}

export const ECO_TIPS: EcoTip[] = [
  {
    id: 'tip-public-transit',
    category: 'Transportation',
    title: 'Use public transportation instead of private vehicles',
    explanation:
      'Replacing a 15 km solo car commute with a bus or train cuts daily travel emissions by 55% to 80% while reducing urban congestion.',
    impactEstimate: 'Saves ~1.5 to 2.4 kg CO2e per trip',
    points: 25,
    isDailyChallenge: true,
  },
  {
    id: 'tip-bike-short-trips',
    category: 'Transportation',
    title: 'Cycle or walk for errands under 5 km',
    explanation:
      'Short cold-start car trips burn fuel inefficiently and release higher pollutants per kilometer. Cycling produces zero tailpipe emissions.',
    impactEstimate: 'Saves ~0.96 kg CO2e per 5 km round trip',
    points: 20,
    isDailyChallenge: false,
  },
  {
    id: 'tip-carpool-commute',
    category: 'Transportation',
    title: 'Carpool with coworkers or neighbors',
    explanation:
      'Sharing a single vehicle with two passengers immediately divides per-person commuting emissions by three.',
    impactEstimate: 'Reduces commute footprint by 66%',
    points: 20,
    isDailyChallenge: false,
  },
  {
    id: 'tip-switch-off-lights',
    category: 'Electricity',
    title: 'Switch off lights when not in use',
    explanation:
      'Turning off idle room lighting and opening blinds for natural daylight lowers unnecessary grid demand every day.',
    impactEstimate: 'Saves ~0.15 to 0.4 kg CO2e daily',
    points: 15,
    isDailyChallenge: true,
  },
  {
    id: 'tip-efficient-appliances',
    category: 'Electricity',
    title: 'Use energy-efficient appliances and set AC to 24°C–25°C',
    explanation:
      'Raising your air conditioner thermostat by just 2°C and using ceiling fans reduces cooling power draw by up to 18%.',
    impactEstimate: 'Saves ~0.9 kg CO2e per 4 hours of cooling',
    points: 25,
    isDailyChallenge: false,
  },
  {
    id: 'tip-unplug-standby',
    category: 'Electricity',
    title: 'Unplug phantom standby electronics overnight',
    explanation:
      'Chargers, monitors, and entertainment consoles draw standby wattage 24/7. Smart power strips eliminate vampire loads automatically.',
    impactEstimate: 'Saves ~0.35 kg CO2e daily',
    points: 15,
    isDailyChallenge: false,
  },
  {
    id: 'tip-plant-forward-meal',
    category: 'Food',
    title: 'Choose one plant-based meal today',
    explanation:
      'Legumes, grains, and seasonal vegetables require far less land and water than livestock production, cutting meal emissions dramatically.',
    impactEstimate: 'Saves ~1.8 to 3.2 kg CO2e per day',
    points: 25,
    isDailyChallenge: true,
  },
  {
    id: 'tip-reduce-food-waste',
    category: 'Food',
    title: 'Plan portions to reduce food waste',
    explanation:
      'Food discarded in landfills decomposes anaerobically into methane, a potent greenhouse gas. Freezing leftovers preserves both food and energy.',
    impactEstimate: 'Saves ~0.6 kg CO2e per kg food saved',
    points: 20,
    isDailyChallenge: false,
  },
  {
    id: 'tip-local-seasonal-produce',
    category: 'Food',
    title: 'Buy local, seasonal produce',
    explanation:
      'Seasonal regional produce avoids air-freight cold chains and heated greenhouse cultivation.',
    impactEstimate: 'Cuts food transport emissions by ~40%',
    points: 15,
    isDailyChallenge: false,
  },
  {
    id: 'tip-save-water-shower',
    category: 'Water',
    title: 'Shorten showers by 2 minutes and fix dripping taps',
    explanation:
      'Heating and pumping domestic water consumes significant energy. Lowering hot water volume directly reduces household gas or electric load.',
    impactEstimate: 'Saves ~0.4 kg CO2e and 20L water daily',
    points: 15,
    isDailyChallenge: true,
  },
  {
    id: 'tip-cold-water-laundry',
    category: 'Water',
    title: 'Wash laundry in cold water with full loads',
    explanation:
      'Nearly 85% of a washing machine’s energy goes toward heating water. Modern detergents clean effectively in cold cycles.',
    impactEstimate: 'Saves ~0.55 kg CO2e per wash cycle',
    points: 20,
    isDailyChallenge: false,
  },
  {
    id: 'tip-reduce-plastic-usage',
    category: 'Waste Management',
    title: 'Reduce single-use plastic usage',
    explanation:
      'Bring a reusable bottle, coffee cup, and cloth tote bag. Avoiding disposable plastics cuts petrochemical manufacturing and landfill waste.',
    impactEstimate: 'Eliminates ~0.3 kg CO2e of packaging waste',
    points: 20,
    isDailyChallenge: true,
  },
  {
    id: 'tip-prefer-reusable-products',
    category: 'Waste Management',
    title: 'Prefer reusable containers and refillable goods',
    explanation:
      'Repairing items, buying concentrated refills, and storing lunches in glass containers drastically reduces daily municipal waste.',
    impactEstimate: 'Cuts daily waste output by up to 50%',
    points: 15,
    isDailyChallenge: false,
  },
  {
    id: 'tip-plant-trees-compost',
    category: 'Waste Management',
    title: 'Compost organic scraps and support tree planting',
    explanation:
      'Composting returns nutrients to soil without methane emissions, while native trees absorb CO2 and cool urban neighborhoods.',
    impactEstimate: 'Captures & prevents ~0.8 kg CO2e weekly',
    points: 30,
    isDailyChallenge: false,
  },
];

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  criteriaText: string;
}

export const ACHIEVEMENT_BADGES: AchievementBadge[] = [
  {
    id: 'badge-first-step',
    title: 'First Footprint Logged',
    description: 'Recorded your very first daily carbon calculation.',
    criteriaText: '1+ calculation saved',
  },
  {
    id: 'badge-eco-starter',
    title: 'Eco Action Starter',
    description: 'Completed your first eco-friendly action tip.',
    criteriaText: '1+ eco tip completed',
  },
  {
    id: 'badge-low-impact',
    title: 'Low-Impact Day',
    description: 'Achieved a daily footprint below 8.0 kg CO2e.',
    criteriaText: 'Any entry < 8.0 kg CO2e',
  },
  {
    id: 'badge-consistent-tracker',
    title: 'Consistent Tracker',
    description: 'Logged at least 5 carbon footprint calculations.',
    criteriaText: '5+ calculations saved',
  },
  {
    id: 'badge-point-collector',
    title: 'Green Guardian',
    description: 'Earned 100 or more Eco Points through completed actions.',
    criteriaText: '100+ Eco Points',
  },
  {
    id: 'badge-reducer',
    title: 'Emission Reducer',
    description: 'Lowered your latest footprint compared to your first recorded entry.',
    criteriaText: 'Latest CO2e < First CO2e',
  },
];
