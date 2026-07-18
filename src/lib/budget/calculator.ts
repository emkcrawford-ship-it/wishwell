import type {
  BudgetCategory,
  BudgetLineEstimate,
  BudgetSummary,
  QuestionnaireAnswers,
} from "@/lib/types";

/**
 * Rule-of-thumb estimate ranges used for the MVP budget calculator.
 * These are clearly-labeled ESTIMATES, not official Disney pricing, and should
 * be periodically refreshed by the admin dashboard (see subscription_plans /
 * source_records tables for how date-stamped pricing assumptions are tracked).
 */
const HOTEL_NIGHTLY = {
  value: { low: 150, high: 260 },
  moderate: { low: 260, high: 420 },
  deluxe: { low: 450, high: 850 },
  off_property: { low: 110, high: 220 },
};

const TICKET_PER_DAY = { low: 115, high: 175 }; // multi-day average, per person
const PARK_HOPPER_ADDON_PER_DAY = 65;
const LIGHTNING_LANE_PER_PERSON_PER_DAY = { low: 15, high: 45 };
const FOOD_PER_ADULT_PER_DAY = { low: 65, high: 130 };
const FOOD_PER_CHILD_PER_DAY = { low: 35, high: 70 };
const CHARACTER_MEAL_PER_PERSON = { low: 55, high: 95 };
const SNACKS_PER_PERSON_PER_DAY = { low: 8, high: 20 };
const PARKING_PER_NIGHT = { low: 0, high: 30 };
const AIRPORT_TRANSPORT_PER_PARTY = { low: 60, high: 200 };
const RENTAL_CAR_PER_DAY = { low: 45, high: 90 };
const STROLLER_PER_DAY = { low: 15, high: 30 };
const LOCKER_PER_DAY = { low: 10, high: 15 };
const PHOTO_PACKAGE_FLAT = { low: 0, high: 170 };
const TRAVEL_INSURANCE_PCT_OF_TRIP = 0.06;

export interface BudgetCalculatorInput extends QuestionnaireAnswers {
  hotelCategory?: "value" | "moderate" | "deluxe" | "off_property";
  numNights: number;
  numParkDays: number;
  numAdults: number;
  numChildren: number;
}

function line(category: BudgetCategory, low: number, high: number): BudgetLineEstimate {
  return { category, low: round(low), expected: round((low + high) / 2), high: round(high) };
}

function round(n: number) {
  return Math.round(n / 5) * 5;
}

export function calculateBudget(input: BudgetCalculatorInput): BudgetSummary {
  const {
    numNights,
    numParkDays,
    numAdults,
    numChildren,
    hotelCategory = "moderate",
    wantsParkHopper,
    wantsCharacterMeals,
    travelMethod,
    souvenirBudget,
    targetBudget,
  } = input;

  const totalTravelers = numAdults + numChildren;
  const lines: BudgetLineEstimate[] = [];

  // Lodging
  const nightly = HOTEL_NIGHTLY[hotelCategory];
  lines.push(line("hotel", nightly.low * numNights, nightly.high * numNights));
  lines.push(line("resort_fees", hotelCategory === "deluxe" ? 30 * numNights : 0, hotelCategory === "deluxe" ? 45 * numNights : 0));
  lines.push(line("parking", PARKING_PER_NIGHT.low * numNights, PARKING_PER_NIGHT.high * numNights));

  // Travel
  if (travelMethod === "flying") {
    lines.push(line("flights", 280 * totalTravelers, 520 * totalTravelers));
    lines.push(line("airport_transportation", AIRPORT_TRANSPORT_PER_PARTY.low, AIRPORT_TRANSPORT_PER_PARTY.high));
    lines.push(line("rental_car", 0, 0));
    lines.push(line("gas", 0, 0));
  } else if (travelMethod === "driving") {
    lines.push(line("flights", 0, 0));
    lines.push(line("gas", 60, 220));
    lines.push(line("airport_transportation", 0, 0));
    lines.push(line("rental_car", 0, 0));
  } else {
    lines.push(line("flights", 140 * totalTravelers, 520 * totalTravelers));
    lines.push(line("gas", 0, 220));
    lines.push(line("airport_transportation", 0, AIRPORT_TRANSPORT_PER_PARTY.high));
    lines.push(line("rental_car", 0, RENTAL_CAR_PER_DAY.high * numNights));
  }

  // Tickets
  lines.push(
    line(
      "tickets",
      TICKET_PER_DAY.low * numParkDays * totalTravelers * 0.85, // multi-day discount approximation
      TICKET_PER_DAY.high * numParkDays * totalTravelers * 0.9
    )
  );
  lines.push(
    line(
      "park_hopper_upgrade",
      wantsParkHopper ? PARK_HOPPER_ADDON_PER_DAY * totalTravelers * 0.6 : 0,
      wantsParkHopper ? PARK_HOPPER_ADDON_PER_DAY * totalTravelers : 0
    )
  );
  lines.push(
    line(
      "lightning_lane",
      LIGHTNING_LANE_PER_PERSON_PER_DAY.low * totalTravelers * numParkDays * 0.5,
      LIGHTNING_LANE_PER_PERSON_PER_DAY.high * totalTravelers * numParkDays
    )
  );

  // Food
  lines.push(
    line(
      "food",
      FOOD_PER_ADULT_PER_DAY.low * numAdults * numNights + FOOD_PER_CHILD_PER_DAY.low * numChildren * numNights,
      FOOD_PER_ADULT_PER_DAY.high * numAdults * numNights + FOOD_PER_CHILD_PER_DAY.high * numChildren * numNights
    )
  );
  lines.push(
    line(
      "character_dining",
      wantsCharacterMeals ? CHARACTER_MEAL_PER_PERSON.low * totalTravelers : 0,
      wantsCharacterMeals ? CHARACTER_MEAL_PER_PERSON.high * totalTravelers * 1.5 : 0
    )
  );
  lines.push(line("snacks", SNACKS_PER_PERSON_PER_DAY.low * totalTravelers * numNights, SNACKS_PER_PERSON_PER_DAY.high * totalTravelers * numNights));
  lines.push(line("groceries", 0, hotelCategory === "off_property" ? 120 : 40));

  // Extras
  lines.push(line("stroller_rental", numChildren > 0 ? STROLLER_PER_DAY.low * numParkDays : 0, numChildren > 0 ? STROLLER_PER_DAY.high * numParkDays : 0));
  lines.push(line("locker_rental", 0, LOCKER_PER_DAY.high * Math.min(numParkDays, 2)));
  lines.push(line("photo_package", PHOTO_PACKAGE_FLAT.low, PHOTO_PACKAGE_FLAT.high));
  lines.push(line("souvenirs", souvenirBudget ? souvenirBudget * 0.8 : 40 * totalTravelers, souvenirBudget ? souvenirBudget * 1.2 : 120 * totalTravelers));
  lines.push(line("travel_insurance", 0, 0)); // computed below once subtotal known
  lines.push(line("pet_care", 0, 0));
  lines.push(line("childcare", 0, 0));
  lines.push(line("accessibility_equipment", 0, 0));
  lines.push(line("misc", 30 * numNights, 60 * numNights));

  const subtotalExpected = lines.reduce((sum, l) => sum + l.expected, 0);
  const insuranceLine = lines.find((l) => l.category === "travel_insurance")!;
  insuranceLine.low = round(subtotalExpected * TRAVEL_INSURANCE_PCT_OF_TRIP * 0.6);
  insuranceLine.expected = round(subtotalExpected * TRAVEL_INSURANCE_PCT_OF_TRIP);
  insuranceLine.high = round(subtotalExpected * TRAVEL_INSURANCE_PCT_OF_TRIP * 1.4);

  const emergencyCushion = line("emergency_cushion", subtotalExpected * 0.05, subtotalExpected * 0.08);
  lines.push(emergencyCushion);

  const totalLow = round(lines.reduce((s, l) => s + (l.override ?? l.low), 0));
  const totalExpected = round(lines.reduce((s, l) => s + (l.override ?? l.expected), 0));
  const totalHigh = round(lines.reduce((s, l) => s + (l.override ?? l.high), 0));

  return {
    lines,
    totalLow,
    totalExpected,
    totalHigh,
    perTraveler: round(totalExpected / Math.max(totalTravelers, 1)),
    perDay: round(totalExpected / Math.max(numNights, 1)),
    targetBudget,
    differenceFromTarget: targetBudget ? round(totalExpected - targetBudget) : undefined,
  };
}

export interface SavingsSuggestion {
  label: string;
  estimatedSavings: number;
  tradeoff: string;
}

/**
 * "Find $500 in Savings" — surfaces concrete, ranked levers rather than vague advice.
 */
export function findSavings(input: BudgetCalculatorInput, summary: BudgetSummary): SavingsSuggestion[] {
  const suggestions: SavingsSuggestion[] = [];
  const perNightHotel = summary.lines.find((l) => l.category === "hotel")!.expected / input.numNights;

  if (input.numNights > 1) {
    suggestions.push({
      label: "Stay one fewer night",
      estimatedSavings: round(perNightHotel + FOOD_PER_ADULT_PER_DAY.low * input.numAdults),
      tradeoff: "One less relaxed morning or evening, but a meaningfully smaller total.",
    });
  }
  if (input.wantsParkHopper) {
    suggestions.push({
      label: "Skip Park Hopper this trip",
      estimatedSavings: round(PARK_HOPPER_ADDON_PER_DAY * (input.numAdults + input.numChildren) * 0.8),
      tradeoff: "You'll commit to one park per day, which also simplifies planning.",
    });
  }
  if (input.hotelCategory === "deluxe") {
    suggestions.push({
      label: "Move to a moderate or off-property hotel",
      estimatedSavings: round((HOTEL_NIGHTLY.deluxe.low - HOTEL_NIGHTLY.moderate.low) * input.numNights),
      tradeoff: "Less on-site theming and no early park entry perk in some cases; transportation may take longer.",
    });
  }
  if (input.wantsCharacterMeals) {
    suggestions.push({
      label: "Reduce character meals to one per trip",
      estimatedSavings: round(CHARACTER_MEAL_PER_PERSON.low * (input.numAdults + input.numChildren) * 0.6),
      tradeoff: "Fewer guaranteed character photo moments, but meet-and-greets in the parks are free.",
    });
  }
  if (input.hotelCategory === "off_property" || input.hotelCategory === "moderate") {
    suggestions.push({
      label: "Order groceries for breakfast and snacks",
      estimatedSavings: round(FOOD_PER_ADULT_PER_DAY.low * 0.3 * (input.numAdults + input.numChildren) * input.numNights),
      tradeoff: "Requires a room with a fridge and a short grocery pickup or delivery window on arrival day.",
    });
  }
  suggestions.push({
    label: "Set a firm souvenir budget per traveler",
    estimatedSavings: round(40 * (input.numAdults + input.numChildren)),
    tradeoff: "Consider giving each child a set amount to manage themselves as part of the trip.",
  });

  return suggestions.sort((a, b) => b.estimatedSavings - a.estimatedSavings);
}
