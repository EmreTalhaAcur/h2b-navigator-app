/**
 * Runtime mode detection. Demo mode is explicit and never silently mixed
 * with a real authenticated backend: either Supabase is fully configured
 * and used, or the app runs in a clearly labeled fictional demo mode backed
 * by LocalStorage only.
 */

const env = import.meta.env ?? {};

export const SUPABASE_URL = env.VITE_SUPABASE_URL ?? '';
export const SUPABASE_ANON_KEY = env.VITE_SUPABASE_ANON_KEY ?? '';
export const APP_URL = env.VITE_APP_URL ?? '';
export const FORCE_DEMO_MODE = String(env.VITE_FORCE_DEMO_MODE ?? '').toLowerCase() === 'true';

export const SUPABASE_CONFIGURED = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export const DEMO_MODE = FORCE_DEMO_MODE || !SUPABASE_CONFIGURED;

export function runtimeModeLabel() {
  return DEMO_MODE ? 'demo' : 'live';
}
