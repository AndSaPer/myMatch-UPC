/**
 * Configuración pública leída desde variables de entorno de Vite.
 * Solo se exponen valores públicos: la anon key de Supabase está diseñada
 * para vivir en el navegador y depende de las políticas RLS.
 * NUNCA agregues aquí la service_role key.
 */

const rawUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? ''
const rawKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? ''

export const SUPABASE_URL = rawUrl
export const SUPABASE_ANON_KEY = rawKey

export const isSupabaseConfigured = Boolean(rawUrl && rawKey)

/** Dominios institucionales permitidos (configurables). */
export const ALLOWED_EMAIL_DOMAINS = (import.meta.env.VITE_ALLOWED_EMAIL_DOMAINS ?? 'upc.edu.pe')
  .split(',')
  .map((d) => d.trim().toLowerCase().replace(/^@/, ''))
  .filter(Boolean)

export const PRIMARY_EMAIL_DOMAIN = ALLOWED_EMAIL_DOMAINS[0] ?? 'upc.edu.pe'

/** URL pública usada en los enlaces de verificación y recuperación. */
export const SITE_URL =
  import.meta.env.VITE_SITE_URL?.trim().replace(/\/$/, '') ||
  (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173')

/** Ruta donde Supabase devuelve el enlace de verificación de correo. */
export const EMAIL_CONFIRM_REDIRECT = `${SITE_URL}/auth/callback`
/** Ruta donde Supabase devuelve el enlace de recuperación de contraseña. */
export const PASSWORD_RESET_REDIRECT = `${SITE_URL}/restablecer`
