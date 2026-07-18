export function ProgressBar({ current, total }: { current: number; total: number }) {
  const pct = Math.round((current / total) * 100);
  return (
    <div className="w-full">
      <div className="flex justify-between font-stub text-xs text-navy/60 mb-1.5">
        <span>Question {current} of {total}</span>
        <span>{pct}%</span>
      </div>
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-navy/10"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-gold to-coral transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function Badge({ children, tone = "gold" }: { children: React.ReactNode; tone?: "gold" | "mint" | "coral" | "sky" }) {
  const tones: Record<string, string> = {
    gold: "bg-gold/15 text-gold-dark",
    mint: "bg-mint/15 text-emerald-700",
    coral: "bg-coral/15 text-orange-700",
    sky: "bg-sky/15 text-sky-800",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 font-stub text-xs font-medium ${tones[tone]}`}>
      {children}
    </span>
  );
}
