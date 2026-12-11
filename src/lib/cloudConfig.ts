// Public settings for cloud sign-in. These three values are safe to ship in the app:
// the anon key only works together with Row Level Security, which limits every user to their own row.
// Never put a service-role key or any other secret here.
//
// Expo replaces `process.env.EXPO_PUBLIC_*` with the real values when it builds the app,
// so they must be written out in full like this (no destructuring, no dynamic keys).

export const SUPABASE_URL = (process.env.EXPO_PUBLIC_SUPABASE_URL ?? '').trim();
export const SUPABASE_ANON_KEY = (process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '').trim();
export const ALLOWED_EMAIL = (process.env.EXPO_PUBLIC_ALLOWED_EMAIL ?? '').trim().toLowerCase();

/** Cloud sign-in is on only when all three values are set. Without them the app stays local-only. */
export const cloudConfigured = !!(SUPABASE_URL && SUPABASE_ANON_KEY && ALLOWED_EMAIL);

export const normalizeEmail = (email: string) => email.trim().toLowerCase();

/** The app-side check. The server enforces the same rule (see supabase/setup.sql). */
export function isAllowedEmail(email: string, allowed = ALLOWED_EMAIL) {
  return !!allowed && normalizeEmail(email) === allowed;
}

/** Codes are 6 digits by default. Some projects are set to 8, so accept 6–8 digits. */
export const cleanCode = (s: string) => s.replace(/\D/g, '').slice(0, 8);
export const codeReady = (s: string) => /^\d{6,8}$/.test(s);
