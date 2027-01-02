/**
 * Whether the reader is asked before analytics runs (lib/analytics/consent.ts).
 *
 * `false` (owner, 2 January 2027, "for now"): the box does not open by itself
 * and analytics runs unless the reader has said no, which they can do in
 * "Cookie settings". `true` brings the box back, and nobody is measured before
 * a yes. Change the privacy page (futurecitizen-marketing, app/privacy) with
 * it, and KEEP THE THREE COPIES IDENTICAL, like consent.ts.
 */
export const ASK_FIRST: boolean = false;
