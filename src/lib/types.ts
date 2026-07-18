export type DestinationSlug = "disneyland" | "walt-disney-world";

export type DateFlexibility = "fixed" | "flexible_week" | "flexible_month" | "no_dates_yet";

export type ItineraryStyle = "relaxed" | "balanced" | "maximize";

export interface TravelerProfile {
  id: string;
  name: string;
  age: number | null;
  isAdult: boolean;
  mobilityNeeds?: string;
  sensoryPreferences?: string;
  foodAllergies?: string[];
  thrillTolerance?: number; // 1-5
  needsNap?: boolean;
  walkingTolerance?: "low" | "moderate" | "high";
  mustDoAttractions?: string[];
  attractionsToAvoid?: string[];
}

export interface QuestionnaireAnswers {
  destination?: DestinationSlug;
  hasDates?: boolean;
  startDate?: string;
  endDate?: string;
  dateFlexibility?: DateFlexibility;
  numAdults?: number;
  numChildren?: number;
  childAges?: number[];
  hasAccessibilityNeeds?: boolean;
  accessibilityNotes?: string;
  travelMethod?: "flying" | "driving" | "undecided";
  homeOrigin?: string;
  numNights?: number;
  numParkDays?: number;
  targetBudget?: number;
  wantsDisneyHotel?: boolean;
  priorityExperiences?: string[]; // e.g. 'thrill_rides','character_meals','shows'
  priorityAttractions?: string;
  thrillImportance?: number; // 1-5
  diningImportance?: number; // 1-5
  wantsCharacterMeals?: boolean;
  needsMiddayBreak?: boolean;
  earlyArrivalWillingness?: "very_early" | "moderate" | "late_start";
  pacePreference?: "relaxed" | "optimized";
  wantsParkHopper?: boolean;
  wantsNighttimeShows?: boolean;
  souvenirBudget?: number;
  nonNegotiables?: string;
}

export interface BudgetLineEstimate {
  category: BudgetCategory;
  low: number;
  expected: number;
  high: number;
  override?: number;
}

export type BudgetCategory =
  | "flights"
  | "gas"
  | "rental_car"
  | "airport_transportation"
  | "parking"
  | "hotel"
  | "resort_fees"
  | "tickets"
  | "park_hopper_upgrade"
  | "lightning_lane"
  | "food"
  | "character_dining"
  | "snacks"
  | "groceries"
  | "stroller_rental"
  | "locker_rental"
  | "photo_package"
  | "souvenirs"
  | "travel_insurance"
  | "pet_care"
  | "childcare"
  | "accessibility_equipment"
  | "misc"
  | "emergency_cushion";

export interface BudgetSummary {
  lines: BudgetLineEstimate[];
  totalLow: number;
  totalExpected: number;
  totalHigh: number;
  perTraveler: number;
  perDay: number;
  targetBudget?: number;
  differenceFromTarget?: number;
}

export interface ItineraryBlock {
  id: string;
  sortOrder: number;
  blockType:
    | "wake_up"
    | "travel"
    | "arrival"
    | "attraction"
    | "meal"
    | "rest"
    | "nap"
    | "show"
    | "parade"
    | "shopping"
    | "nighttime"
    | "transportation"
    | "custom";
  label: string;
  timeWindowStart?: string;
  timeWindowEnd?: string;
  isLocked?: boolean;
  notes?: string;
}

export interface ItineraryDay {
  id: string;
  dayNumber: number;
  parkName: string;
  style: ItineraryStyle;
  blocks: ItineraryBlock[];
}

export interface PackingItem {
  id: string;
  category: string;
  label: string;
  isChecked: boolean;
  isCustom?: boolean;
}

export interface PlanningTask {
  id: string;
  label: string;
  dueDate?: string;
  isComplete: boolean;
}
