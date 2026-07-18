"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useTripAnswers } from "@/lib/hooks/useTripAnswers";
import { getOrCreatePackingItems, togglePackingItem, addCustomPackingItem } from "@/lib/packing/api";
import type { PackingItem } from "@/lib/types";

export default function PackingPage({ params }: { params: { id: string } }) {
  const { answers } = useTripAnswers(params.id);
  const [items, setItems] = useState<PackingItem[] | null>(null);
  const [customLabel, setCustomLabel] = useState("");
  const [addingCustom, setAddingCustom] = useState(false);

  useEffect(() => {
    if (!answers) return;
    let cancelled = false;
    getOrCreatePackingItems(params.id, answers).then((loaded) => {
      if (!cancelled) setItems(loaded);
    });
    return () => {
      cancelled = true;
    };
    // Only (re)load once we have answers for this trip id — regenerating on
    // every answers change would fight with the database being the source
    // of truth once items exist.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id, !!answers]);

  if (!answers || items === null) {
    return <div className="py-24 text-center text-navy/50">Loading your packing list…</div>;
  }

  const categories = Array.from(new Set(items.map((i) => i.category)));

  function toggle(id: string) {
    // Optimistic update, persisted in the background.
    setItems((prev) => prev!.map((i) => (i.id === id ? { ...i, isChecked: !i.isChecked } : i)));
    const item = items!.find((i) => i.id === id);
    if (item) togglePackingItem(id, !item.isChecked);
  }

  async function addCustom() {
    const label = customLabel.trim();
    if (!label || addingCustom) return;
    setAddingCustom(true);
    setCustomLabel("");
    const created = await addCustomPackingItem(params.id, label);
    setAddingCustom(false);
    if (created) {
      setItems((prev) => [...(prev ?? []), created]);
    }
  }

  const checkedCount = items.filter((i) => i.isChecked).length;

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
        <p className="font-stub text-xs uppercase tracking-widest text-gold-dark">Packing list</p>
        <h1 className="mt-1 font-display text-3xl text-navy">
          {checkedCount} of {items.length} packed
        </h1>

        <div className="mt-6 flex gap-2">
          <input
            value={customLabel}
            onChange={(e) => setCustomLabel(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addCustom()}
            placeholder="Add a custom item"
            className="flex-1 rounded-full border-2 border-navy/15 px-4 py-2 text-sm focus:border-navy focus:outline-none"
          />
          <Button size="sm" onClick={addCustom} disabled={addingCustom}>
            {addingCustom ? "Adding…" : "Add"}
          </Button>
        </div>

        {items.length === 0 ? (
          <Card className="mt-8 text-center text-navy/60">
            Nothing here yet — add your first item above.
          </Card>
        ) : (
          <div className="mt-8 space-y-8">
            {categories.map((cat) => (
              <div key={cat}>
                <h2 className="font-display text-lg text-navy">{cat}</h2>
                <Card className="mt-3 divide-y divide-navy/10 p-0">
                  {items
                    .filter((i) => i.category === cat)
                    .map((i) => (
                      <label key={i.id} className="flex cursor-pointer items-center gap-3 px-5 py-3 text-sm">
                        <input type="checkbox" checked={i.isChecked} onChange={() => toggle(i.id)} className="h-4 w-4 accent-mint" />
                        <span className={i.isChecked ? "text-navy/40 line-through" : "text-navy/80"}>{i.label}</span>
                      </label>
                    ))}
                </Card>
              </div>
            ))}
          </div>
        )}
      </main>
  );
}
