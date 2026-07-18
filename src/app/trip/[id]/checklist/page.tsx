"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { getOrCreateTasks, toggleTask, type PlanningTaskRow } from "@/lib/checklist/api";

export default function ChecklistPage({ params }: { params: { id: string } }) {
  const [tasks, setTasks] = useState<PlanningTaskRow[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    getOrCreateTasks(params.id).then((loaded) => {
      if (!cancelled) setTasks(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, [params.id]);

  function toggle(taskId: string) {
    const task = tasks?.find((t) => t.id === taskId);
    if (!task) return;
    // Optimistic update, persisted in the background.
    setTasks((prev) => prev!.map((t) => (t.id === taskId ? { ...t, isComplete: !t.isComplete } : t)));
    toggleTask(taskId, !task.isComplete);
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
        <p className="font-stub text-xs uppercase tracking-widest text-gold-dark">Planning checklist</p>
        <h1 className="mt-1 font-display text-3xl text-navy">Tasks between now and your trip</h1>

        {tasks === null ? (
          <div className="mt-12 text-center text-navy/50">Loading your checklist…</div>
        ) : (
          <Card className="mt-8 divide-y divide-navy/10 p-0">
            {tasks.map((t) => (
              <label key={t.id} className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4">
                <span className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={t.isComplete}
                    onChange={() => toggle(t.id)}
                    className="h-4 w-4 accent-mint"
                  />
                  <span className={`text-sm ${t.isComplete ? "text-navy/40 line-through" : "text-navy/80"}`}>{t.label}</span>
                </span>
                <span className="shrink-0 font-stub text-xs text-navy/40">{t.dueLabel}</span>
              </label>
            ))}
          </Card>
        )}
      </main>
  );
}
