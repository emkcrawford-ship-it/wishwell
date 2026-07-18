import type { QuestionnaireAnswers } from "@/lib/types";

export type StepInputType = "single_select" | "multi_select" | "number" | "text" | "boolean" | "child_ages";

export interface QuestionnaireStep {
  key: keyof QuestionnaireAnswers;
  question: string;
  helper?: string;
  type: StepInputType;
  options?: { value: string; label: string }[];
  skippable?: boolean;
  /** For "number" steps only: enforces a sensible range so a value that
   * would silently corrupt the budget/itinerary calculations (e.g., 0
   * adults, 0 nights) can't be submitted. This is a trust safeguard, not a
   * cosmetic one — those calculators have no validation of their own and
   * will confidently compute a wrong-looking number from bad input rather
   * than erroring. */
  min?: number;
  max?: number;
  /** Only show this step if the predicate on prior answers returns true. */
  showIf?: (answers: QuestionnaireAnswers) => boolean;
}

export const STEPS: QuestionnaireStep[] = [
  {
    key: "destination",
    question: "Which resort are you visiting?",
    type: "single_select",
    options: [
      { value: "disneyland", label: "Disneyland Resort (California)" },
      { value: "walt-disney-world", label: "Walt Disney World Resort (Florida)" },
    ],
  },
  {
    key: "hasDates",
    question: "Do you already have dates in mind?",
    type: "boolean",
  },
  {
    key: "dateFlexibility",
    question: "How flexible are your dates?",
    type: "single_select",
    options: [
      { value: "fixed", label: "Not flexible, they're set" },
      { value: "flexible_week", label: "Flexible by about a week" },
      { value: "flexible_month", label: "Flexible by about a month" },
      { value: "no_dates_yet", label: "Wide open, help me choose" },
    ],
  },
  { key: "numAdults", question: "How many adults are traveling?", type: "number", min: 1, max: 20 },
  { key: "numChildren", question: "How many children are traveling?", type: "number", min: 0, max: 20 },
  {
    key: "childAges",
    question: "What are the children's ages?",
    type: "child_ages",
    showIf: (a) => (a.numChildren ?? 0) > 0,
  },
  {
    key: "hasAccessibilityNeeds",
    question: "Is anyone traveling with mobility, sensory, medical, or accessibility needs?",
    type: "boolean",
    skippable: true,
  },
  {
    key: "accessibilityNotes",
    question: "Tell us a bit more so we can plan around it.",
    type: "text",
    skippable: true,
    showIf: (a) => a.hasAccessibilityNeeds === true,
  },
  {
    key: "travelMethod",
    question: "Are you flying or driving?",
    type: "single_select",
    options: [
      { value: "flying", label: "Flying" },
      { value: "driving", label: "Driving" },
      { value: "undecided", label: "Not sure yet" },
    ],
  },
  { key: "homeOrigin", question: "Where are you traveling from?", type: "text", skippable: true },
  { key: "numNights", question: "How many nights do you want to stay?", type: "number", min: 1, max: 60 },
  { key: "numParkDays", question: "How many park days do you want?", type: "number", min: 1, max: 60 },
  { key: "targetBudget", question: "What is your total target budget?", type: "number", skippable: true, min: 0 },
  { key: "wantsDisneyHotel", question: "Are you interested in staying at a Disney-owned hotel?", type: "boolean" },
  {
    key: "priorityExperiences",
    question: "Which experiences matter most?",
    type: "multi_select",
    options: [
      { value: "thrill_rides", label: "Thrill rides" },
      { value: "character_meals", label: "Character meals" },
      { value: "shows_parades", label: "Shows and parades" },
      { value: "relaxation", label: "Relaxation and pool time" },
      { value: "shopping", label: "Shopping" },
      { value: "photos", label: "Photo opportunities" },
    ],
  },
  { key: "priorityAttractions", question: "Any specific attractions or characters that are priorities?", type: "text", skippable: true },
  { key: "thrillImportance", question: "How important are thrill rides, from 1 to 5?", type: "number", min: 1, max: 5 },
  { key: "diningImportance", question: "How important is dining, from 1 to 5?", type: "number", min: 1, max: 5 },
  { key: "wantsCharacterMeals", question: "Do you want character meals?", type: "boolean" },
  { key: "needsMiddayBreak", question: "Does anyone need a midday break or nap?", type: "boolean" },
  {
    key: "earlyArrivalWillingness",
    question: "How early is the group willing to arrive at the park?",
    type: "single_select",
    options: [
      { value: "very_early", label: "Very early, we want rope drop" },
      { value: "moderate", label: "Moderately early" },
      { value: "late_start", label: "We prefer a slower start" },
    ],
  },
  {
    key: "pacePreference",
    question: "Does the group prefer relaxed days or highly optimized days?",
    type: "single_select",
    options: [
      { value: "relaxed", label: "Relaxed" },
      { value: "optimized", label: "Highly optimized" },
    ],
  },
  { key: "wantsParkHopper", question: "Are Park Hopper tickets important to you?", type: "boolean" },
  { key: "wantsNighttimeShows", question: "Are nighttime shows or fireworks important?", type: "boolean" },
  { key: "souvenirBudget", question: "How much do you expect to spend on souvenirs, total?", type: "number", skippable: true, min: 0 },
  { key: "nonNegotiables", question: "Any non-negotiable experiences we should build the trip around?", type: "text", skippable: true },
];
