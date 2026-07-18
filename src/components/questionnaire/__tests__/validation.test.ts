import { describe, it, expect } from "vitest";
import { numberValidationError } from "../validation";
import type { QuestionnaireStep } from "../steps";

/**
 * These tests exist to pin down the exact trust bug fixed this session:
 * calculateBudget/generateItinerary have no validation of their own, so a
 * family entering 0 adults or 0 nights would previously get a confidently
 * wrong-looking recommendation with no warning. Every case below checks
 * that the bad value is caught here, before it can ever reach those
 * calculators.
 */

const numAdultsStep: QuestionnaireStep = {
  key: "numAdults",
  question: "How many adults are traveling?",
  type: "number",
  min: 1,
  max: 20,
};

const targetBudgetStep: QuestionnaireStep = {
  key: "targetBudget",
  question: "What is your total target budget?",
  type: "number",
  min: 0,
  skippable: true,
};

const textStep: QuestionnaireStep = {
  key: "homeOrigin",
  question: "Where are you traveling from?",
  type: "text",
  skippable: true,
};

describe("numberValidationError", () => {
  it("rejects 0 adults — the exact bug this fix closes", () => {
    expect(numberValidationError(numAdultsStep, 0)).toBe("Please enter at least 1.");
  });

  it("rejects a negative value even though the field is optional", () => {
    // This is the specific gap found and fixed mid-session: skippable
    // fields must still reject an actively-invalid value. Being skippable
    // means "you may leave this blank," not "any value is acceptable."
    expect(numberValidationError(targetBudgetStep, -5)).toBe("Please enter 0 or more.");
  });

  it("allows an unanswered (undefined) value through — validation only applies once something is entered", () => {
    expect(numberValidationError(numAdultsStep, undefined)).toBeNull();
    expect(numberValidationError(targetBudgetStep, undefined)).toBeNull();
  });

  it("allows a valid in-range value through", () => {
    expect(numberValidationError(numAdultsStep, 2)).toBeNull();
    expect(numberValidationError(targetBudgetStep, 5000)).toBeNull();
  });

  it("rejects a value above the max", () => {
    expect(numberValidationError(numAdultsStep, 25)).toBe("Please enter 20 or less.");
  });

  it("rejects NaN", () => {
    expect(numberValidationError(numAdultsStep, NaN)).toBe("Please enter a valid number.");
  });

  it("never applies to non-number step types, regardless of value", () => {
    expect(numberValidationError(textStep, -999)).toBeNull();
  });

  it("treats 0 as a fully valid, non-blocked value when a step's min allows it", () => {
    // e.g. numChildren, min: 0 — 0 children is a completely normal answer
    // and must not be confused with the "0 adults" case above.
    const numChildrenStep: QuestionnaireStep = { ...numAdultsStep, key: "numChildren", min: 0 };
    expect(numberValidationError(numChildrenStep, 0)).toBeNull();
  });
});
