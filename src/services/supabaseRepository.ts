import type { User } from '@supabase/supabase-js'
import { getInterest } from '../config/catalog'
import { EMAIL_CONFIRM_REDIRECT, PASSWORD_RESET_REDIRECT } from '../config/env'
import type {
  AuthUser,
  BlockedProfile,
  Connection,
  ConnectionRequest,
  DiscoveryFilters,
  Interest,
  Profile,
  ProfileInput,
  PublicProfile,
  ReportInput,
  SignUpResult,
} from '../types'
import { calculateAge, fileToOptimizedDataUrl } from '../lib/utils'
import { requireSupabase } from '../lib/supabase'
import { AppError, type Repository } from './types'

/**
 * Repositorio real respaldado por Supabase.
 * Toda la seguridad depende de RLS + funciones RPC definidas en
 * `supabase/schema.sql`. El cliente nunca usa la service_role key.
 */

interface ProfileRow {
  id: string
  full_name: string
  avatar_url: string | null
  faculty_id: string | null
  career_id: string | null
  cycle: number | null
  campus: string | null
  bio: string | null
  connection_mode: Profile['connectionMode']
  show_age: boolean
  is_discoverable: boolean
  onboarding_completed: boolean
  created_at: string
  updated_at: string
}

interface CardRow {
  id: string
  full_name: string
  avatar_url: string | null
  age: number | string | null
  faculty_id: string | null
  career_id: string | null
  cycle: number | null
  campus: string | null
  bio: string | null
  connection_mode: Profile['connectionMode']
  is_discoverable: boolean
  created_at: string
}

interface RequestRow {
  id: string
  sender_id: string
  receiver_id: string
  status: ConnectionRequest['status']
  created_at: string
  responded_at: string | null
}

const AUTH_ERRORS: [RegExp, string][] = [
  [/Invalid login credentials/i, 'Correo o contraseña incorrectos.'],
  [/Email not confirmed/i, 'Aún no verificaste tu correo institucional. Revisa tu bandeja de entrada.'],
  [/User already registered/i, 'Ya existe una cuenta con este correo. Inicia sesión.'],
  [/Password should be at least/i, 'La contraseña debe tener al menos 8 caracteres.'],
  [/New password should be different/i, 'La nueva contraseña debe ser distinta a la anterior.'],
  [/For security purposes/i, 'Por seguridad, espera unos minutos antes de volver a intentarlo.'],
  [/Unable to validate email address/i, 'El correo ingresado no es válido.'],
  [/Email rate limit exceeded/i, 'Se enviaron demasiados correos. Espera unos minutos.'],
  [/Auth session missing/i, 'Tu sesión expiró. Vuelve a iniciar sesión.'],
  [/JWT expired/i, 'Tu sesión expiró. Vuelve a iniciar sesión.'],
  [/Failed to fetch/i, 'No pudimos conectar con el servidor. Revisa tu conexión.'],
]

function translateAuthError(message: string): AppError {
  for (const [pattern, translated] of AUTH_ERRORS) {
    if (pattern.test(message)) return new AppError(translated)
  }
  return new AppError('No pudimos completar la operación. Inténtalo nuevamente.')
}

function mapUser(user: User | null): AuthUser | null {
  if (!user || !user.email) return null
  return {
    id: user.id,
    email: user.email,
    emailConfirmed: Boolean(user.email_confirmed_at || user.confirmed_at),
    createdAt: user.created_at,
  }
}

/** La fecha de nacimiento vive en `profile_private` (solo la lee su dueño). */
function mapProfile(row: ProfileRow, birthDate: string | null, interests: Interest[]): Profile {
  return {
    id: row.id,
    fullName: row.full_name,
    avatarUrl: row.avatar_url,
    birthDate,
    age: calculateAge(birthDate),
    facultyId: row.faculty_id,
    careerId: row.career_id,
    cycle: row.cycle,
    campus: row.campus,
    bio: row.bio ?? '',
    connectionMode: row.connection_mode,
    showAge: row.show_age,
    isDiscoverable: row.is_discoverable,
    onboardingCompleted: row.onboarding_completed,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    interests,
  }
}

function mapCard(row: CardRow, interests: Interest[]): PublicProfile {
  return {
    id: row.id,
    fullName: row.full_name,
    avatarUrl: row.avatar_url,
    age: row.age === null || row.age === undefined ? null : Number(row.age),
    facultyId: row.faculty_id,
    careerId: row.career_id,
    cycle: row.cycle,
    campus: row.campus,
    bio: row.bio ?? '',
    connectionMode: row.connection_mode,
    createdAt: row.created_at,
    interests,
  }
}

async function currentUser(): Promise<AuthUser> {
  const client = requireSupabase()
  const { data, error } = await client.auth.getUser()
  if (error) throw translateAuthError(error.message)
  const user = mapUser(data.user)
  if (!user) throw new AppError('Tu sesión expiró. Vuelve a iniciar sesión.')
  return user
}

/** Carga el perfil propio (incluida la fecha de nacimiento privada y sus intereses). */
async function loadMyProfile(userId: string): Promise<Profile | null> {
  const client = requireSupabase()
  const [profileRes, privateRes] = await Promise.all([
    client.from('profiles').select('*').eq('id', userId).maybeSingle<ProfileRow>(),
    client
      .from('profile_private')
      .select('birth_date')
      .eq('profile_id', userId)
      .maybeSingle<{ birth_date: string | null }>(),
  ])
  if (profileRes.error) throw new AppError('No pudimos cargar tu perfil.')
  if (!profileRes.data) return null
  if (privateRes.error) throw new AppError('No pudimos cargar tu perfil.')
  const interests = await interestsByProfile([userId])
  return mapProfile(profileRes.data, privateRes.data?.birth_date ?? null, interests.get(userId) ?? [])
}

async function interestsByProfile(profileIds: string[]): Promise<Map<string, Interest[]>> {
  const result = new Map<string, Interest[]>()
  if (profileIds.length === 0) return result
  const client = requireSupabase()
  const { data, error } = await client
    .from('profile_interests')
    .select('profile_id, interest_id')
    .in('profile_id', profileIds)
  if (error) throw new AppError('No pudimos cargar los intereses de los perfiles.')
  for (const row of (data ?? []) as { profile_id: string; interest_id: string }[]) {
    const interest = getInterest(row.interest_id)
    if (!interest) continue
    const list = result.get(row.profile_id) ?? []
    list.push(interest)
    result.set(row.profile_id, list)
  }
  return result
}

function buildRepository(): Repository {
  return {
    mode: 'supabase',

    auth: {
      async getUser() {
        const client = requireSupabase()
        const { data, error } = await client.auth.getUser()
        if (error) {
          // Sesión inválida o expirada: se trata como visitante.
          if (/session|jwt/i.test(error.message)) return null
          throw translateAuthError(error.message)
        }
        return mapUser(data.user)
      },

      async signIn(email, password) {
        const client = requireSupabase()
        const { data, error } = await client.auth.signInWithPassword({ email, password })
        if (error) throw translateAuthError(error.message)
        const user = mapUser(data.user)
        if (!user) throw new AppError('No pudimos iniciar sesión. Inténtalo nuevamente.')
        return user
      },

      async signUp(email, password): Promise<SignUpResult> {
        const client = requireSupabase()
        const { data, error } = await client.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: EMAIL_CONFIRM_REDIRECT },
        })
        if (error) throw translateAuthError(error.message)
        return {
          user: mapUser(data.user),
          needsEmailConfirmation: !data.session,
        }
      },

      async signOut() {
        const client = requireSupabase()
        const { error } = await client.auth.signOut()
        if (error) throw translateAuthError(error.message)
      },

      async resetPassword(email) {
        const client = requireSupabase()
        const { error } = await client.auth.resetPasswordForEmail(email, {
          redirectTo: PASSWORD_RESET_REDIRECT,
        })
        if (error) throw translateAuthError(error.message)
      },

      async updatePassword(password) {
        const client = requireSupabase()
        const { error } = await client.auth.updateUser({ password })
        if (error) throw translateAuthError(error.message)
      },

      async resendVerification(email) {
        const client = requireSupabase()
        const { error } = await client.auth.resend({
          type: 'signup',
          email,
          options: { emailRedirectTo: EMAIL_CONFIRM_REDIRECT },
        })
        if (error) throw translateAuthError(error.message)
      },

      onChange(callback) {
        const client = requireSupabase()
        const { data } = client.auth.onAuthStateChange((_event, session) => {
          callback(mapUser(session?.user ?? null))
        })
        return () => data.subscription.unsubscribe()
      },
    },

    profiles: {
      async getMine() {
        const user = await currentUser()
        return loadMyProfile(user.id)
      },

      async updateMine(input: ProfileInput) {
        const client = requireSupabase()
        const user = await currentUser()
        const now = new Date().toISOString()
        const payload = {
          id: user.id,
          full_name: input.fullName,
          avatar_url: input.avatarUrl,
          faculty_id: input.facultyId,
          career_id: input.careerId,
          cycle: input.cycle,
          campus: input.campus,
          bio: input.bio,
          connection_mode: input.connectionMode,
          show_age: input.showAge,
          is_discoverable: input.isDiscoverable,
          onboarding_completed: true,
          updated_at: now,
        }
        const { error } = await client.from('profiles').upsert(payload, { onConflict: 'id' })
        if (error) {
          if (error.code === '42501') {
            throw new AppError('No tienes permisos para editar este perfil.')
          }
          throw new AppError('No pudimos guardar tu perfil. Inténtalo nuevamente.')
        }

        // La fecha de nacimiento se guarda en la tabla privada (solo la lee su dueño).
        const { error: privateError } = await client.from('profile_private').upsert(
          {
            profile_id: user.id,
            birth_date: input.birthDate || null,
            updated_at: now,
          },
          { onConflict: 'profile_id' },
        )
        if (privateError) throw new AppError('No pudimos guardar tu fecha de nacimiento.')

        const { error: deleteError } = await client
          .from('profile_interests')
          .delete()
          .eq('profile_id', user.id)
        if (deleteError) throw new AppError('No pudimos actualizar tus intereses.')

        if (input.interestIds.length > 0) {
          const rows = input.interestIds.map((interestId) => ({
            profile_id: user.id,
            interest_id: interestId,
          }))
          const { error: insertError } = await client.from('profile_interests').insert(rows)
          if (insertError) throw new AppError('No pudimos guardar tus intereses.')
        }

        const saved = await loadMyProfile(user.id)
        if (!saved) throw new AppError('El perfil se guardó, pero no pudimos recargarlo.')
        return saved
      },

      async uploadAvatar(file: File) {
        const client = requireSupabase()
        const user = await currentUser()
        const dataUrl = await fileToOptimizedDataUrl(file)
        const blob = await (await fetch(dataUrl)).blob()
        const path = `${user.id}/${Date.now()}.jpg`
        const { error } = await client.storage.from('avatars').upload(path, blob, {
          cacheControl: '3600',
          upsert: true,
          contentType: 'image/jpeg',
        })
        if (error) {
          throw new AppError(
            'No pudimos subir tu foto. Verifica que el bucket "avatars" exista y tenga las políticas del schema.',
          )
        }
        const { data } = client.storage.from('avatars').getPublicUrl(path)
        return data.publicUrl
      },

      async getPublic(profileId) {
        const client = requireSupabase()
        const { data, error } = await client
          .from('profile_cards')
          .select('*')
          .eq('id', profileId)
          .maybeSingle<CardRow>()
        if (error) throw new AppError('No pudimos cargar este perfil.')
        if (!data) return null
        const interests = await interestsByProfile([data.id])
        return mapCard(data, interests.get(data.id) ?? [])
      },

      async listCandidates(filters: DiscoveryFilters) {
        const client = requireSupabase()
        const me = await currentUser()
        const excluded = new Set<string>([me.id])

        // Los perfiles "pasados" se recuerdan en el navegador (ver usePassedProfiles),
        // por eso aquí solo excluimos bloqueos, solicitudes y conexiones.
        const [blocksRes, requestsRes, connectionsRes] = await Promise.all([
          client.from('blocks').select('blocker_id, blocked_id').or(`blocker_id.eq.${me.id},blocked_id.eq.${me.id}`),
          client
            .from('connection_requests')
            .select('sender_id, receiver_id, status')
            .or(`sender_id.eq.${me.id},receiver_id.eq.${me.id}`)
            .in('status', ['pending', 'accepted']),
          client.from('connections').select('user_a, user_b').or(`user_a.eq.${me.id},user_b.eq.${me.id}`),
        ])

        for (const row of (blocksRes.data ?? []) as { blocker_id: string; blocked_id: string }[]) {
          excluded.add(row.blocker_id === me.id ? row.blocked_id : row.blocker_id)
        }
        for (const row of (requestsRes.data ?? []) as { sender_id: string; receiver_id: string }[]) {
          excluded.add(row.sender_id === me.id ? row.receiver_id : row.sender_id)
        }
        for (const row of (connectionsRes.data ?? []) as { user_a: string; user_b: string }[]) {
          excluded.add(row.user_a === me.id ? row.user_b : row.user_a)
        }

        // La vista incluye también perfiles ocultos de personas con las que ya
        // tengo relación (para Conexiones); Descubrir solo muestra los visibles.
        let query = client
          .from('profile_cards')
          .select('*')
          .neq('id', me.id)
          .eq('is_discoverable', true)

        if (filters.facultyId) query = query.eq('faculty_id', filters.facultyId)
        if (filters.careerId) query = query.eq('career_id', filters.careerId)
        if (filters.campus) query = query.eq('campus', filters.campus)
        if (filters.connectionMode === 'social') query = query.in('connection_mode', ['social', 'both'])
        if (filters.connectionMode === 'academic') query = query.in('connection_mode', ['academic', 'both'])
        if (filters.connectionMode === 'both') query = query.eq('connection_mode', 'both')
        if (filters.query?.trim()) query = query.ilike('full_name', `%${filters.query.trim()}%`)

        if (filters.interestIds?.length) {
          const { data: matches, error: matchError } = await client
            .from('profile_interests')
            .select('profile_id')
            .in('interest_id', filters.interestIds)
          if (matchError) throw new AppError('No pudimos aplicar el filtro de intereses.')
          const ids = [...new Set((matches ?? []).map((row: { profile_id: string }) => row.profile_id))]
          if (ids.length === 0) return []
          query = query.in('id', ids)
        }

        if (excluded.size > 0) query = query.not('id', 'in', `(${[...excluded].join(',')})`)

        const { data, error } = await query.order('created_at', { ascending: false }).limit(60)
        if (error) throw new AppError('No pudimos cargar los perfiles. Inténtalo nuevamente.')

        const rows = (data ?? []) as CardRow[]
        if (rows.length === 0) return []
        const interests = await interestsByProfile(rows.map((row) => row.id))
        return rows.map((row) => mapCard(row, interests.get(row.id) ?? []))
      },

      async setDiscoverable(value: boolean) {
        const client = requireSupabase()
        const me = await currentUser()
        const { error } = await client
          .from('profiles')
          .update({ is_discoverable: value, updated_at: new Date().toISOString() })
          .eq('id', me.id)
        if (error) throw new AppError('No pudimos actualizar tu visibilidad.')
      },
    },

    connections: {
      async sendRequest(receiverId) {
        const client = requireSupabase()
        const { error } = await client.rpc('send_connection_request', { p_receiver_id: receiverId })
        if (error) {
          if (error.code === '23505') {
            throw new AppError('Ya existe una solicitud pendiente con esta persona.')
          }
          throw new AppError(error.message || 'No pudimos enviar la solicitud.')
        }
      },

      async listRequests() {
        const client = requireSupabase()
        const me = await currentUser()
        const { data, error } = await client
          .from('connection_requests')
          .select('*')
          .or(`sender_id.eq.${me.id},receiver_id.eq.${me.id}`)
          .order('created_at', { ascending: false })
        if (error) throw new AppError('No pudimos cargar tus solicitudes.')

        const rows = (data ?? []) as RequestRow[]
        const otherIds = [...new Set(rows.map((row) => (row.sender_id === me.id ? row.receiver_id : row.sender_id)))]
        if (otherIds.length === 0) return []

        const { data: cards, error: cardError } = await client
          .from('profile_cards')
          .select('*')
          .in('id', otherIds)
        if (cardError) throw new AppError('No pudimos cargar los perfiles de tus solicitudes.')

        const blocked = await client
          .from('blocks')
          .select('blocker_id, blocked_id')
          .or(`blocker_id.eq.${me.id},blocked_id.eq.${me.id}`)
        const blockedIds = new Set<string>()
        for (const row of (blocked.data ?? []) as { blocker_id: string; blocked_id: string }[]) {
          blockedIds.add(row.blocker_id === me.id ? row.blocked_id : row.blocker_id)
        }

        const cardsById = new Map((cards ?? []).map((card: CardRow) => [card.id, card]))
        const interests = await interestsByProfile([...cardsById.keys()])

        return rows
          .map<ConnectionRequest | null>((row) => {
            const otherId = row.sender_id === me.id ? row.receiver_id : row.sender_id
            if (blockedIds.has(otherId)) return null
            const card = cardsById.get(otherId)
            if (!card) return null
            return {
              id: row.id,
              senderId: row.sender_id,
              receiverId: row.receiver_id,
              status: row.status,
              direction: row.sender_id === me.id ? 'outgoing' : 'incoming',
              createdAt: row.created_at,
              respondedAt: row.responded_at,
              profile: mapCard(card, interests.get(otherId) ?? []),
            }
          })
          .filter((request): request is ConnectionRequest => Boolean(request))
      },

      async respond(requestId, accept) {
        const client = requireSupabase()
        const { error } = await client.rpc('respond_connection_request', {
          p_request_id: requestId,
          p_accept: accept,
        })
        if (error) throw new AppError(error.message || 'No pudimos responder la solicitud.')
      },

      async cancel(requestId) {
        const client = requireSupabase()
        const me = await currentUser()
        const { data, error } = await client
          .from('connection_requests')
          .update({ status: 'cancelled', responded_at: new Date().toISOString() })
          .eq('id', requestId)
          .eq('sender_id', me.id)
          .eq('status', 'pending')
          .select('id')
        if (error) throw new AppError('No pudimos cancelar la solicitud.')
        if (!data || data.length === 0) {
          throw new AppError('Solo puedes cancelar solicitudes pendientes que hayas enviado.')
        }
      },

      async listConnections() {
        const client = requireSupabase()
        const me = await currentUser()
        const { data, error } = await client
          .from('connections')
          .select('*')
          .or(`user_a.eq.${me.id},user_b.eq.${me.id}`)
          .order('created_at', { ascending: false })
        if (error) throw new AppError('No pudimos cargar tus conexiones.')

        const rows = (data ?? []) as { id: string; user_a: string; user_b: string; created_at: string }[]
        if (rows.length === 0) return []

        const otherIds = rows.map((row) => (row.user_a === me.id ? row.user_b : row.user_a))
        const [cardsRes, blocksRes] = await Promise.all([
          client.from('profile_cards').select('*').in('id', otherIds),
          client.from('blocks').select('blocker_id, blocked_id').or(`blocker_id.eq.${me.id},blocked_id.eq.${me.id}`),
        ])
        if (cardsRes.error) throw new AppError('No pudimos cargar tus conexiones.')

        const blockedIds = new Set<string>()
        for (const row of (blocksRes.data ?? []) as { blocker_id: string; blocked_id: string }[]) {
          blockedIds.add(row.blocker_id === me.id ? row.blocked_id : row.blocker_id)
        }

        const cardsById = new Map((cardsRes.data ?? []).map((card: CardRow) => [card.id, card]))
        const interests = await interestsByProfile([...cardsById.keys()])

        return rows
          .map<Connection | null>((row) => {
            const otherId = row.user_a === me.id ? row.user_b : row.user_a
            if (blockedIds.has(otherId)) return null
            const card = cardsById.get(otherId)
            if (!card) return null
            return {
              id: row.id,
              createdAt: row.created_at,
              profile: mapCard(card, interests.get(otherId) ?? []),
            }
          })
          .filter((connection): connection is Connection => Boolean(connection))
      },
    },

    safety: {
      async block(userId) {
        const client = requireSupabase()
        const { error } = await client.rpc('block_user', { p_blocked_id: userId })
        if (error) throw new AppError(error.message || 'No pudimos bloquear a este usuario.')
      },

      async unblock(userId) {
        const client = requireSupabase()
        const me = await currentUser()
        const { error } = await client
          .from('blocks')
          .delete()
          .eq('blocker_id', me.id)
          .eq('blocked_id', userId)
        if (error) throw new AppError('No pudimos desbloquear a este usuario.')
      },

      async listBlocked() {
        const client = requireSupabase()
        const me = await currentUser()
        const { data, error } = await client
          .from('blocks')
          .select('blocked_id, created_at')
          .eq('blocker_id', me.id)
          .order('created_at', { ascending: false })
        if (error) throw new AppError('No pudimos cargar tu lista de bloqueados.')

        const rows = (data ?? []) as { blocked_id: string; created_at: string }[]
        if (rows.length === 0) return []

        const { data: cards, error: cardError } = await client
          .from('profile_cards')
          .select('*')
          .in('id', rows.map((row) => row.blocked_id))
        if (cardError) throw new AppError('No pudimos cargar los perfiles bloqueados.')

        const cardsById = new Map((cards ?? []).map((card: CardRow) => [card.id, card]))
        const interests = await interestsByProfile([...cardsById.keys()])

        return rows
          .map<BlockedProfile | null>((row) => {
            const card = cardsById.get(row.blocked_id)
            if (!card) return null
            return {
              id: row.blocked_id,
              blockedAt: row.created_at,
              profile: mapCard(card, interests.get(row.blocked_id) ?? []),
            }
          })
          .filter((item): item is BlockedProfile => Boolean(item))
      },

      async report(input: ReportInput) {
        const client = requireSupabase()
        const me = await currentUser()
        const { error } = await client.from('reports').insert({
          reporter_id: me.id,
          reported_id: input.reportedId,
          reason: input.reason,
          details: input.details,
        })
        if (error) throw new AppError('No pudimos enviar el reporte. Inténtalo nuevamente.')
      },

      async requestDeletion(reason) {
        const client = requireSupabase()
        const me = await currentUser()
        const { error } = await client.from('account_deletion_requests').insert({
          user_id: me.id,
          reason,
        })
        if (error) {
          if (error.code === '23505') {
            throw new AppError('Ya tienes una solicitud de eliminación pendiente.')
          }
          throw new AppError('No pudimos registrar tu solicitud de eliminación.')
        }
      },
    },
  }
}

export const supabaseRepository: Repository = buildRepository()
