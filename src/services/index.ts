import { isSupabaseConfigured } from '../config/env'
import { localRepository } from './localRepository'
import { supabaseRepository } from './supabaseRepository'
import type { Repository } from './types'

/**
 * Selección del backend:
 * - Con variables de entorno de Supabase → repositorio real.
 * - Sin ellas → demostración local explícita (sin autenticación real).
 */
export const repository: Repository = isSupabaseConfigured ? supabaseRepository : localRepository

export const demoAvailable = !isSupabaseConfigured
export const backendMode = repository.mode

export * from './types'
