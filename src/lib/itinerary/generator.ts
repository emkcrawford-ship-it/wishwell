import type { ItineraryBlock, ItineraryDay, ItineraryStyle, QuestionnaireAnswers } from "@/lib/types";

/**
 * Produces a flexible, time-window itinerary — never a false minute-by-minute
 * promise. This is a deterministic rule-based MVP generator; the same shape
 * can later be produced by an AI call (see /app/api/assistant) and validated
 * with the zod schema in lib/itinerary/schema.ts before saving.
 */

let blockId = 0;
function nextId() {
  blockId += 1;
  return `blk_${blockId}`;
}

function block(partial: Omit<ItineraryBlock, "id" | "sortOrder"> & { sortOrder: number }): ItineraryBlock {
  return { id: nextId(), ...partial };
}

export function generateDay(
  dayNumber: number,
  parkName: string,
  style: ItineraryStyle,
  answers: Pick<QuestionnaireAnswers, "needsMiddayBreak" | "wantsCharacterMeals" | "wantsNighttimeShows" | "earlyArrivalWillingness">
): ItineraryDay {
  const blocks: ItineraryBlock[] = [];
  let order = 0;

  const wakeTime =
    answers.earlyArrivalWillingness === "very_early" ? "6:00 AM" : answers.earlyArrivalWillingness === "late_start" ? "8:00 AM" : "7:00 AM";

  blocks.push(
    block({
      sortOrder: order++,
      blockType: "wake_up",
      label: `Wake up and get ready (${wakeTime})`,
      notes: "Build in extra time on day one for unfamiliar routines.",
    })
  );

  blocks.push(
    block({
      sortOrder: order++,
      blockType: "travel",
      label: "Travel to the park",
      timeWindowStart: answers.earlyArrivalWillingness === "very_early" ? "6:45 AM" : "7:30 AM",
      timeWindowEnd: "8:30 AM",
    })
  );

  blocks.push(
    block({
      sortOrder: order++,
      blockType: "arrival",
      label: `Arrive at ${parkName} and stage near the entrance before rope drop`,
      notes: "Arriving 30-45 minutes before opening is typically enough for most groups; true rope-drop crowds arrive earlier.",
    })
  );

  const morningLabel =
    style === "maximize"
      ? "Head straight to the highest-priority headliner attraction while the wait is typically shortest"
      : style === "relaxed"
      ? "Ease in with one or two lower-key attractions near the entrance"
      : "Prioritize your top 2 must-do attractions while waits are typically lower";

  blocks.push(
    block({
      sortOrder: order++,
      blockType: "attraction",
      label: morningLabel,
      timeWindowStart: "8:30 AM",
      timeWindowEnd: "10:30 AM",
    })
  );

  blocks.push(
    block({
      sortOrder: order++,
      blockType: "meal",
      label: "Mobile-order or table-service lunch",
      timeWindowStart: "11:30 AM",
      timeWindowEnd: "12:30 PM",
      notes: "Ordering slightly before you're hungry helps you beat the midday rush.",
    })
  );

  if (answers.needsMiddayBreak) {
    blocks.push(
      block({
        sortOrder: order++,
        blockType: "rest",
        label: "Return to the hotel (or a shaded lounge area) for a midday break",
        timeWindowStart: "1:00 PM",
        timeWindowEnd: "3:30 PM",
        notes: "A break during the hottest, most crowded hours often makes evenings noticeably more enjoyable.",
      })
    );
  } else if (style !== "maximize") {
    blocks.push(
      block({
        sortOrder: order++,
        blockType: "shopping",
        label: "Slower-paced afternoon: shows, shopping, and lighter attractions",
        timeWindowStart: "1:00 PM",
        timeWindowEnd: "3:30 PM",
      })
    );
  } else {
    blocks.push(
      block({
        sortOrder: order++,
        blockType: "attraction",
        label: "Continue working through your priority list, filling gaps with shorter-wait attractions",
        timeWindowStart: "1:00 PM",
        timeWindowEnd: "3:30 PM",
      })
    );
  }

  blocks.push(
    block({
      sortOrder: order++,
      blockType: "attraction",
      label:
        style === "maximize"
          ? "Return to the park for remaining headliners and any Lightning Lane returns"
          : "Return refreshed for a relaxed evening session",
      timeWindowStart: "4:00 PM",
      timeWindowEnd: "7:00 PM",
    })
  );

  blocks.push(
    block({
      sortOrder: order++,
      blockType: "meal",
      label: answers.wantsCharacterMeals && dayNumber === 1 ? "Character dinner reservation" : "Dinner (table-service or mobile order)",
      timeWindowStart: "7:00 PM",
      timeWindowEnd: "8:15 PM",
    })
  );

  if (answers.wantsNighttimeShows) {
    blocks.push(
      block({
        sortOrder: order++,
        blockType: "nighttime",
        label: "Nighttime fireworks or projection show — claim a viewing spot 30-45 minutes early",
        timeWindowStart: "8:30 PM",
        timeWindowEnd: "9:15 PM",
      })
    );
  }

  blocks.push(
    block({
      sortOrder: order++,
      blockType: "transportation",
      label: "Head back toward the exit ahead of the post-show crowd surge",
      timeWindowStart: "9:15 PM",
      timeWindowEnd: "10:00 PM",
    })
  );

  return { id: `day_${dayNumber}`, dayNumber, parkName, style, blocks };
}

export function generateItinerary(
  numDays: number,
  parkRotation: string[],
  style: ItineraryStyle,
  answers: QuestionnaireAnswers
): ItineraryDay[] {
  return Array.from({ length: numDays }, (_, i) => generateDay(i + 1, parkRotation[i % parkRotation.length], style, answers));
}
