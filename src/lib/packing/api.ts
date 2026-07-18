import { createClient } from "@/lib/supabase/client";
import type { PackingItem, QuestionnaireAnswers } from "@/lib/types";
import { generatePackingList } from "@/lib/packing/generator";

function rowToItem(row: any): PackingItem {
  return { id: row.id, category: row.category, label: row.label, isChecked: row.is_checked, isCustom: row.is_custom };
}

/**
 * Loads a trip's packing list from the database if it already exists;
 * otherwise generates it from the trip's answers and persists it as the
 * starting state. This is the one-time seed point — after this, the
 * database (not the generator) is the source of truth, so checked state
 * and custom items survive across devices and sessions.
 */
export async function getOrCreatePackingItems(tripId: string, answers: QuestionnaireAnswers): Promise<PackingItem[]> {
  const supabase = createClient();

  const { data: existing, error: readError } = await supabase
    .from("packing_items")
    .select("*")
    .eq("trip_id", tripId)
    .order("created_at", { ascending: true });

  if (!readError && existing && existing.length > 0) {
    return existing.map(rowToItem);
  }

  const generated = generatePackingList(answers);
  const rows = generated.map((item) => ({
    trip_id: tripId,
    category: item.category,
    label: item.label,
    is_checked: false,
    is_custom: false,
  }));

  const { data: inserted, error: insertError } = await supabase.from("packing_items").insert(rows).select("*");

  if (insertError || !inserted) {
    // Fall back to the in-memory generated list so the page still works;
    // it just won't persist until the next successful write.
    return generated;
  }
  return inserted.map(rowToItem);
}

export async function togglePackingItem(itemId: string, isChecked: boolean): Promise<boolean> {
  const supabase = createClient();
  const { error } = await supabase.from("packing_items").update({ is_checked: isChecked }).eq("id", itemId);
  return !error;
}

export async function addCustomPackingItem(tripId: string, label: string): Promise<PackingItem | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("packing_items")
    .insert({ trip_id: tripId, category: "Custom items", label, is_checked: false, is_custom: true })
    .select("*")
    .single();

  if (error || !data) return null;
  return rowToItem(data);
}
