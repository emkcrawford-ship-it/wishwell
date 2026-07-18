"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { STEPS } from "./steps";
import { numberValidationError } from "./validation";
import type { QuestionnaireAnswers } from "@/lib/types";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Button } from "@/components/ui/Button";
import { createTrip } from "@/lib/trips/api";

const STORAGE_KEY = "wishwell:draftTrip";

function loadDraft(): QuestionnaireAnswers {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function QuestionnaireFlow() {
  const router = useRouter();
  const [answers, setAnswers] = useState<QuestionnaireAnswers>({});
  const [stepIndex, setStepIndex] = useState(0);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setAnswers(loadDraft());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
  }, [answers, hydrated]);

  const visibleSteps = useMemo(() => STEPS.filter((s) => !s.showIf || s.showIf(answers)), [answers]);
  const step = visibleSteps[stepIndex];
  const isLastStep = stepIndex === visibleSteps.length - 1;

  function update<K extends keyof QuestionnaireAnswers>(key: K, value: QuestionnaireAnswers[K]) {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  }

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  async function advance(effectiveAnswers: QuestionnaireAnswers) {
    if (isLastStep) {
      setSubmitting(true);
      setSubmitError(null);
      const result = await createTrip(effectiveAnswers);
      setSubmitting(false);

      if ("error" in result) {
        setSubmitError(result.error);
        return;
      }

      window.localStorage.removeItem(STORAGE_KEY);
      router.push(`/trip/${result.id}`);
      return;
    }
    setStepIndex((i) => Math.min(i + 1, visibleSteps.length - 1));
  }

  async function goNext() {
    await advance(answers);
  }

  /**
   * "Skip" means "I don't want to answer this," not "keep whatever I
   * half-typed." Without this, a user who types an invalid value (e.g., a
   * negative target budget) and then clicks Skip would silently carry that
   * bad value into the trip instead of it being cleared — the same trust
   * bug this session's validation fix is meant to close, just reachable
   * through a different button.
   */
  async function skip() {
    const cleared = { ...answers };
    delete cleared[step.key];
    setAnswers(cleared);
    await advance(cleared);
  }

  function goBack() {
    setStepIndex((i) => Math.max(i - 1, 0));
  }

  if (!hydrated || !step) {
    return <div className="py-24 text-center text-navy/50">Loading your saved answers…</div>;
  }

  const currentValue = answers[step.key];
  const canSkip = step.skippable ?? false;
  const validationError = numberValidationError(step, currentValue);
  const hasAnswer =
    currentValue !== undefined &&
    currentValue !== null &&
    currentValue !== "" &&
    !(Array.isArray(currentValue) && currentValue.length === 0) &&
    !validationError;

  return (
    <div className="mx-auto max-w-xl px-6 py-16">
      <ProgressBar current={stepIndex + 1} total={visibleSteps.length} />

      <h1 className="mt-8 font-display text-2xl text-navy md:text-3xl">{step.question}</h1>
      {step.helper && <p className="mt-2 text-sm text-navy/60">{step.helper}</p>}

      <div className="mt-8">
        <StepInput step={step} value={currentValue} onChange={(v) => update(step.key, v as any)} />
        {validationError && <p className="mt-2 text-sm text-coral">{validationError}</p>}
      </div>

      <div className="mt-10 flex items-center justify-between">
        <Button variant="ghost" onClick={goBack} disabled={stepIndex === 0 || submitting}>
          Back
        </Button>
        <div className="flex gap-3">
          {canSkip && (
            <Button variant="outline" onClick={skip} disabled={submitting}>
              Skip
            </Button>
          )}
          <Button onClick={goNext} disabled={submitting || !!validationError || (!canSkip && !hasAnswer)}>
            {submitting ? "Saving your trip…" : isLastStep ? "Build my dashboard" : "Next"}
          </Button>
        </div>
      </div>

      {submitError && (
        <p className="mt-4 text-center text-sm text-coral">
          {submitError} Please try again — your answers are still saved on this screen.
        </p>
      )}

      <p className="mt-6 text-center text-xs text-navy/40">Your answers save automatically as you go.</p>
    </div>
  );
}

function StepInput({
  step,
  value,
  onChange,
}: {
  step: (typeof STEPS)[number];
  value: any;
  onChange: (v: unknown) => void;
}) {
  switch (step.type) {
    case "single_select":
      return (
        <div className="grid gap-3" role="radiogroup" aria-label={step.question}>
          {step.options?.map((opt) => (
            <button
              key={opt.value}
              role="radio"
              aria-checked={value === opt.value}
              onClick={() => onChange(opt.value)}
              className={`rounded-xl border-2 px-5 py-4 text-left font-medium transition ${
                value === opt.value ? "border-navy bg-navy text-cream" : "border-navy/15 text-navy hover:border-navy/40"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      );
    case "multi_select": {
      const selected: string[] = Array.isArray(value) ? value : [];
      return (
        <div className="grid grid-cols-2 gap-3" role="group" aria-label={step.question}>
          {step.options?.map((opt) => {
            const active = selected.includes(opt.value);
            return (
              <button
                key={opt.value}
                role="checkbox"
                aria-checked={active}
                onClick={() =>
                  onChange(active ? selected.filter((v) => v !== opt.value) : [...selected, opt.value])
                }
                className={`rounded-xl border-2 px-4 py-3 text-left text-sm font-medium transition ${
                  active ? "border-mint bg-mint/10 text-navy" : "border-navy/15 text-navy hover:border-navy/40"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      );
    }
    case "boolean":
      return (
        <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label={step.question}>
          {[
            { v: true, label: "Yes" },
            { v: false, label: "No" },
          ].map((opt) => (
            <button
              key={String(opt.v)}
              role="radio"
              aria-checked={value === opt.v}
              onClick={() => onChange(opt.v)}
              className={`rounded-xl border-2 px-5 py-4 font-medium transition ${
                value === opt.v ? "border-navy bg-navy text-cream" : "border-navy/15 text-navy hover:border-navy/40"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      );
    case "number":
      return (
        <input
          type="number"
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value === "" ? undefined : Number(e.target.value))}
          className="w-full rounded-xl border-2 border-navy/15 px-5 py-4 text-lg focus:border-navy focus:outline-none"
          min={step.min}
          max={step.max}
        />
      );
    case "text":
      return (
        <textarea
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          rows={3}
          className="w-full rounded-xl border-2 border-navy/15 px-5 py-4 focus:border-navy focus:outline-none"
        />
      );
    case "child_ages": {
      const ages: number[] = Array.isArray(value) ? value : [];
      return (
        <div className="space-y-3">
          {ages.map((age, idx) => (
            <input
              key={idx}
              type="number"
              value={age}
              min={0}
              max={17}
              onChange={(e) => {
                const next = [...ages];
                next[idx] = Number(e.target.value);
                onChange(next);
              }}
              className="w-full rounded-xl border-2 border-navy/15 px-5 py-3 focus:border-navy focus:outline-none"
              placeholder={`Child ${idx + 1} age`}
            />
          ))}
          <button
            onClick={() => onChange([...ages, 0])}
            className="rounded-xl border-2 border-dashed border-navy/20 px-5 py-3 text-sm font-medium text-navy/60 hover:border-navy/40"
          >
            + Add a child
          </button>
        </div>
      );
    }
    default:
      return null;
  }
}
