/**
 * Beta-mode commerce gate (Launch Plan Phase 1 / Technical Due Diligence
 * Report, Top 10 #3).
 *
 * Fails safe on purpose: if NEXT_PUBLIC_BETA_MODE is missing, unset, or
 * misconfigured in a deploy, beta mode defaults to ON — meaning the safe
 * failure is "nobody gets accidentally charged," not "checkout secretly
 * works." Only an explicit "false" turns real commerce on. This is checked
 * both client-side (to show the right UI) and server-side inside
 * /api/checkout (to actually block a real Stripe session even if the
 * client-side gate is ever bypassed) — never trust the frontend alone for
 * something that touches real money.
 */
export function isBetaMode(): boolean {
  return process.env.NEXT_PUBLIC_BETA_MODE !== "false";
}

/**
 * Admin UI gate (Technical Due Diligence Report, Top 10 #4 / Launch Plan
 * ticket "Gate or hide /admin route entirely for launch").
 *
 * Fails safe in the OPPOSITE direction from `isBetaMode()`, and that
 * asymmetry is deliberate, not an inconsistency: for commerce, "fail safe"
 * means default ON (never risk an accidental charge). For the admin UI,
 * "fail safe" means default OFF (never risk accidentally exposing an
 * internal surface because an env var was forgotten in a deploy). Each
 * flag's default was chosen for what's actually risky in that direction.
 *
 * Note this is a UI convenience gate only, layered on top of — never a
 * replacement for — the real security boundary: the `is_admin()` RLS
 * policy and the middleware role check (see src/middleware.ts) still fully
 * apply regardless of this flag. This flag's only job is to stop showing
 * the page at all until someone deliberately flips it on, per the Launch
 * Plan's explicit "hide, don't just protect" requirement.
 */
export function isAdminUiEnabled(): boolean {
  return process.env.NEXT_PUBLIC_ADMIN_UI_ENABLED === "true";
}
