import { HTMLAttributes } from "react";
import clsx from "clsx";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={clsx("rounded-2xl bg-white/80 p-6 shadow-card", className)} {...props} />;
}

/**
 * TicketStub — the app's signature element: a park-ticket / boarding-pass
 * card with a perforated tear line and cutout notches. Used for itinerary
 * days, budget categories, and plan comparisons so the "travel journal"
 * feel shows up structurally, not just decoratively.
 */
export function TicketStub({
  className,
  eyebrow,
  title,
  children,
}: {
  className?: string;
  eyebrow?: string;
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={clsx("relative rounded-stub bg-white shadow-stub", className)}>
      <div className="absolute -left-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-cream" aria-hidden />
      <div className="absolute -right-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-cream" aria-hidden />
      <div className="px-7 py-6">
        {eyebrow && (
          <p className="font-stub text-xs uppercase tracking-[0.2em] text-gold-dark">{eyebrow}</p>
        )}
        {title && <h3 className="mt-1 font-display text-xl text-navy">{title}</h3>}
        <div className="mt-3 border-t border-dashed border-navy/15 pt-3">{children}</div>
      </div>
    </div>
  );
}
