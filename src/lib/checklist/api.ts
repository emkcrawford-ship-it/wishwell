import { createClient } from "@/lib/supabase/client";

export interface PlanningTaskRow {
  id: string;
  label: string;
  dueLabel: string;
  isComplete: boolean;
}

/**
 * Default checklist tasks, seeded once per trip on first load. The
 * `due_date` column expects a real date; this MVP checklist uses relative,
 * human-readable due labels ("60 days before arrival") rather than
 * calculated dates, since date math against a trip's actual start date is
 * itinerary/reminder work that belongs in the notification system in
 * Roadmap V2 (Product Charter, Idea Incubator), not this migration. The
 * label is stored in `notes` so it survives; `due_date` stays null for now.
 */
const DEFAULT_TASKS: { label: string; dueLabel: string }[] = [
  { label: "Select final travel dates", dueLabel: "As soon as possible" },
  { label: "Book your hotel", dueLabel: "6–9 months before" },
  { label: "Purchase park tickets", dueLabel: "3–6 months before" },
  { label: "Make dining reservations", dueLabel: "60 days before arrival" },
  { label: "Arrange airport or ground transportation", dueLabel: "30 days before" },
  { label: "Reserve a stroller or mobility equipment if needed", dueLabel: "30 days before" },
  { label: "Order groceries for delivery on arrival day", dueLabel: "1 week before" },
  { label: "Review current ride closures near your dates", dueLabel: "1–2 weeks before" },
  { label: "Download the official park app and create your account", dueLabel: "1 week before" },
  { label: "Check the weather forecast and adjust packing", dueLabel: "3–5 days before" },
  { label: "Charge all devices and pack park bags", dueLabel: "The night before" },
];

function rowToTask(row: any): PlanningTaskRow {
  return { id: row.id, label: row.label, dueLabel: row.notes ?? "", isComplete: row.is_complete };
}

export async function getOrCreateTasks(tripId: string): Promise<PlanningTaskRow[]> {
  const supabase = createClient();

  const { data: existing, error: readError } = await supabase
    .from("planning_tasks")
    .select("*")
    .eq("trip_id", tripId)
    .order("created_at", { ascending: true });

  if (!readError && existing && existing.length > 0) {
    return existing.map(rowToTask);
  }

  const rows = DEFAULT_TASKS.map((t) => ({
    trip_id: tripId,
    label: t.label,
    notes: t.dueLabel,
    is_complete: false,
  }));

  const { data: inserted, error: insertError } = await supabase.from("planning_tasks").insert(rows).select("*");

  if (insertError || !inserted) {
    return DEFAULT_TASKS.map((t, i) => ({ id: `local_${i}`, label: t.label, dueLabel: t.dueLabel, isComplete: false }));
  }
  return inserted.map(rowToTask);
}

export async function toggleTask(taskId: string, isComplete: boolean): Promise<boolean> {
  const supabase = createClient();
  const { error } = await supabase.from("planning_tasks").update({ is_complete: isComplete }).eq("id", taskId);
  return !error;
}
