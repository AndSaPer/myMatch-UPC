import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from '../config/env'

/**
 * Cliente único de Supabase. Si faltan las variables de entorno el cliente es
 * `null` y la app ofrece el modo demostración local (sin autenticación real).
 * La sesión se persiste en localStorage y los enlaces de correo se detectan
 * automáticamente al cargar la aplicación.
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null

export const requireSupabase = (): SupabaseClient => {
  if (!supabase) {
    throw new Error(
      'Supabase no está configurado. Agrega VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en tu archivo .env.',
    )
  }
  return supabase
}
