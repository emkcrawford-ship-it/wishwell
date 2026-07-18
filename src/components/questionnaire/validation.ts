import type { QuestionnaireStep } from "./steps";

/**
 * A trust safeguard, not a cosmetic one: calculateBudget/generateItinerary
 * have no validation of their own and will confidently compute a
 * wrong-looking number from bad input (e.g., 0 adults, 0 nights) rather
 * than erroring. This stops that input from ever reaching them, with a
 * warm, specific message instead of a silently-disabled button.
 *
 * Deliberately has zero framework dependencies (no React, no Next.js) so it
 * can be unit tested directly, without needing a component-rendering setup.
 */
export function numberValidationError(step: QuestionnaireStep, value: unknown): string | null {
  if (step.type !== "number") return null;
  if (value === undefined || value === null || value === "") return null;

  const num = value as number;
  if (Number.isNaN(num)) return "Please enter a valid number.";
  if (step.min !== undefined && num < step.min) {
    return step.min === 1 ? "Please enter at least 1." : `Please enter ${step.min} or more.`;
  }
  if (step.max !== undefined && num > step.max) {
    return `Please enter ${step.max} or less.`;
  }
  return null;
}
