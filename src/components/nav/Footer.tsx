import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-navy/10 bg-navy text-cream/70">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="grid gap-8 md:grid-cols-4">
          <div>
            <p className="font-display text-lg text-cream">Wishwell</p>
            <p className="mt-2 text-sm">Independent Disney vacation planning, built to save you hours.</p>
          </div>
          <div>
            <p className="font-stub text-xs uppercase tracking-wider text-gold-light">Plan</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/trip/new" className="hover:text-cream">Start a trip</Link></li>
              <li><Link href="/upgrade" className="hover:text-cream">Trip Concierge</Link></li>
              <li><Link href="/#tools" className="hover:text-cream">Planning tools</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-stub text-xs uppercase tracking-wider text-gold-light">Company</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/privacy" className="hover:text-cream">Privacy policy</Link></li>
              <li><Link href="/terms" className="hover:text-cream">Terms of service</Link></li>
              <li><Link href="/disclaimer" className="hover:text-cream">Independence & trademark disclaimer</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-stub text-xs uppercase tracking-wider text-gold-light">Data</p>
            <p className="mt-3 text-sm">Pricing and planning data are illustrative estimates, refreshed periodically. See dates on each page.</p>
          </div>
        </div>
        <p className="mt-10 border-t border-cream/10 pt-6 text-xs leading-relaxed text-cream/50">
          This service is an independent trip-planning tool and is not affiliated with, endorsed by, or sponsored by
          The Walt Disney Company. Disney names, marks, and related intellectual property belong to their respective
          owners. All pricing shown is an estimate for planning purposes only and should be confirmed with official
          sources before booking.
        </p>
      </div>
    </footer>
  );
}
