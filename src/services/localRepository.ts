import { getInterest, INTERESTS } from '../config/catalog'
import { DEMO_PROFILES, DEMO_REQUESTS, DEMO_USER_ID } from '../data/demoSeed'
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
import { AppError, type Repository } from './types'

/**
 * Repositorio de DEMOSTRACIÓN.
 *
 * Permite probar toda la interfaz sin credenciales de Supabase.
 * - No implementa autenticación real (no se guardan contraseñas).
 * - Los datos viven en localStorage y están marcados como ficticios en la UI.
 * - Las reglas de negocio (bloqueos, duplicados, conexiones mutuas) replican
 *   las del backend para que la experiencia sea representativa.
 */

const STATE_KEY = 'mymatch.demo.state.v1'
const SESSION_KEY = 'mymatch.demo.session.v1'

interface StoredRequest {
  id: string
  senderId: string
  receiverId: string
  status: ConnectionRequest['status']
  createdAt: string
  respondedAt: string | null
}

interface StoredConnection {
  id: string
  userA: string
  userB: string
  createdAt: string
}

interface StoredBlock {
  blockerId: string
  blockedId: string
  createdAt: string
}

interface StoredReport {
  id: string
  reporterId: string
  reportedId: string
  reason: string
  details: string
  status: string
  createdAt: string
}

interface StoredDeletion {
  id: string
  userId: string
  reason: string
  createdAt: string
}

interface LocalState {
  version: 1
  profiles: Profile[]
  requests: StoredRequest[]
  connections: StoredConnection[]
  passes: { passerId: string; passedId: string; createdAt: string }[]
  blocks: StoredBlock[]
  reports: StoredReport[]
  deletionRequests: StoredDeletion[]
}

const uuid = (): string =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `local-${Date.now()}-${Math.random().toString(16).slice(2)}`

const orderedPair = (a: string, b: string): [string, string] => (a < b ? [a, b] : [b, a])

const demoUser = (): AuthUser => ({
  id: DEMO_USER_ID,
  email: 'demo@upc.edu.pe',
  emailConfirmed: true,
  createdAt: new Date().toISOString(),
})

function createSeedState(): LocalState {
  const requests: StoredRequest[] = DEMO_REQUESTS.map(({ id, senderId, receiverId, status, createdAt, respondedAt }) => ({
    id,
    senderId,
    receiverId,
    status,
    createdAt,
    respondedAt,
  }))
  const connections: StoredConnection[] = requests
    .filter((r) => r.status === 'accepted')
    .map((r) => {
      const [userA, userB] = orderedPair(r.senderId, r.receiverId)
      return { id: uuid(), userA, userB, createdAt: r.respondedAt ?? r.createdAt }
    })

  return {
    version: 1,
    profiles: DEMO_PROFILES.map((p) => ({ ...p, interests: [...p.interests] })),
    requests,
    connections,
    passes: [],
    blocks: [],
    reports: [],
    deletionRequests: [],
  }
}

function loadState(): LocalState {
  try {
    const raw = localStorage.getItem(STATE_KEY)
    if (!raw) {
      const seeded = createSeedState()
      saveState(seeded)
      return seeded
    }
    const parsed = JSON.parse(raw) as LocalState
    if (parsed.version !== 1 || !Array.isArray(parsed.profiles) || parsed.profiles.length === 0) {
      const seeded = createSeedState()
      saveState(seeded)
      return seeded
    }
    return parsed
  } catch {
    const seeded = createSeedState()
    saveState(seeded)
    return seeded
  }
}

function saveState(state: LocalState): void {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state))
  } catch {
    throw new AppError(
      'No se pudo guardar en este navegador. Si subiste una foto muy pesada, prueba con una más liviana.',
    )
  }
}

function getSessionUserId(): string | null {
  try {
    return localStorage.getItem(SESSION_KEY)
  } catch {
    return null
  }
}

function requireUserId(): string {
  const id = getSessionUserId()
  if (!id) throw new AppError('Tu sesión de demostración expiró. Vuelve a entrar.')
  return id
}

function toPublic(profile: Profile): PublicProfile {
  return {
    id: profile.id,
    fullName: profile.fullName,
    avatarUrl: profile.avatarUrl,
    age: profile.showAge ? profile.age : null,
    facultyId: profile.facultyId,
    careerId: profile.careerId,
    cycle: profile.cycle,
    campus: profile.campus,
    bio: profile.bio,
    connectionMode: profile.connectionMode,
    createdAt: profile.createdAt,
    interests: profile.interests,
  }
}

function isBlockedEitherWay(state: LocalState, a: string, b: string): boolean {
  return state.blocks.some(
    (block) =>
      (block.blockerId === a && block.blockedId === b) ||
      (block.blockerId === b && block.blockedId === a),
  )
}

function findProfile(state: LocalState, id: string): Profile {
  const profile = state.profiles.find((p) => p.id === id)
  if (!profile) throw new AppError('No encontramos ese perfil.')
  return profile
}

function matchesFilters(profile: Profile, filters: DiscoveryFilters): boolean {
  if (filters.facultyId && profile.facultyId !== filters.facultyId) return false
  if (filters.careerId && profile.careerId !== filters.careerId) return false
  if (filters.campus && profile.campus !== filters.campus) return false
  if (filters.connectionMode) {
    if (filters.connectionMode === 'both') {
      if (profile.connectionMode !== 'both') return false
    } else if (profile.connectionMode !== filters.connectionMode && profile.connectionMode !== 'both') {
      return false
    }
  }
  if (filters.interestIds?.length) {
    const ids = new Set(profile.interests.map((i) => i.id))
    if (!filters.interestIds.some((id) => ids.has(id))) return false
  }
  if (filters.query) {
    const q = filters.query.trim().toLowerCase()
    if (q && !profile.fullName.toLowerCase().includes(q)) return false
  }
  return true
}

function buildRepository(): Repository {
  return {
    mode: 'local',
    auth: {
      async getUser() {
        const id = getSessionUserId()
        if (!id) return null
        const state = loadState()
        return state.profiles.some((p) => p.id === id) ? demoUser() : null
      },
      async signIn() {
        throw new AppError(
          'El modo demostración no usa autenticación real. Configura Supabase para iniciar sesión con tu correo UPC.',
        )
      },
      async signUp(): Promise<SignUpResult> {
        throw new AppError(
          'El modo demostración no crea cuentas reales. Configura Supabase para registrarte con tu correo UPC.',
        )
      },
      async signOut() {
        localStorage.removeItem(SESSION_KEY)
      },
      async resetPassword() {
        throw new AppError(
          'La recuperación de contraseña requiere Supabase configurado y una cuenta real.',
        )
      },
      async updatePassword() {
        throw new AppError('El modo demostración no gestiona contraseñas.')
      },
      async resendVerification() {
        throw new AppError('El modo demostración no envía correos.')
      },
      onChange() {
        return () => undefined
      },
      async startDemo() {
        const state = loadState()
        if (!state.profiles.some((p) => p.id === DEMO_USER_ID)) {
          state.profiles.push(...DEMO_PROFILES.map((p) => ({ ...p })))
          saveState(state)
        }
        localStorage.setItem(SESSION_KEY, DEMO_USER_ID)
        return demoUser()
      },
    },

    profiles: {
      async getMine() {
        const id = getSessionUserId()
        if (!id) return null
        const state = loadState()
        return state.profiles.find((p) => p.id === id) ?? null
      },

      async updateMine(input: ProfileInput) {
        const id = requireUserId()
        const state = loadState()
        const index = state.profiles.findIndex((p) => p.id === id)
        const interests = input.interestIds
          .map((interestId) => getInterest(interestId))
          .filter((i): i is Interest => Boolean(i))
        const next: Profile = {
          id,
          fullName: input.fullName,
          avatarUrl: input.avatarUrl,
          birthDate: input.birthDate,
          age: calculateAge(input.birthDate),
          facultyId: input.facultyId,
          careerId: input.careerId,
          cycle: input.cycle,
          campus: input.campus,
          bio: input.bio,
          connectionMode: input.connectionMode,
          showAge: input.showAge,
          isDiscoverable: input.isDiscoverable,
          onboardingCompleted: true,
          createdAt: index >= 0 ? state.profiles[index].createdAt : new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          interests,
        }
        if (index >= 0) state.profiles[index] = next
        else state.profiles.push(next)
        saveState(state)
        return next
      },

      async uploadAvatar(file: File) {
        return fileToOptimizedDataUrl(file)
      },

      async getPublic(profileId: string) {
        const state = loadState()
        const profile = state.profiles.find((p) => p.id === profileId)
        if (!profile) return null
        const me = getSessionUserId()
        if (me && isBlockedEitherWay(state, me, profileId)) return null
        if (!profile.isDiscoverable && profile.id !== me) return null
        return toPublic(profile)
      },

      async listCandidates(filters: DiscoveryFilters) {
        const me = requireUserId()
        const state = loadState()
        const excluded = new Set<string>([me])

        for (const block of state.blocks) {
          if (block.blockerId === me) excluded.add(block.blockedId)
          if (block.blockedId === me) excluded.add(block.blockerId)
        }
        for (const pass of state.passes) {
          if (pass.passerId === me) excluded.add(pass.passedId)
        }
        for (const request of state.requests) {
          if (request.status !== 'pending' && request.status !== 'accepted') continue
          if (request.senderId === me) excluded.add(request.receiverId)
          if (request.receiverId === me) excluded.add(request.senderId)
        }
        for (const connection of state.connections) {
          excluded.add(connection.userA === me ? connection.userB : connection.userA)
        }

        return state.profiles
          .filter(
            (profile) =>
              profile.onboardingCompleted &&
              profile.isDiscoverable &&
              !excluded.has(profile.id) &&
              matchesFilters(profile, filters),
          )
          .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
          .map(toPublic)
      },

      async setDiscoverable(value: boolean) {
        const id = requireUserId()
        const state = loadState()
        const profile = findProfile(state, id)
        profile.isDiscoverable = value
        profile.updatedAt = new Date().toISOString()
        saveState(state)
      },
    },

    connections: {
      async sendRequest(receiverId: string) {
        const me = requireUserId()
        if (receiverId === me) throw new AppError('No puedes enviarte una solicitud a ti mismo.')
        const state = loadState()
        const receiver = findProfile(state, receiverId)
        if (!receiver.isDiscoverable || !receiver.onboardingCompleted) {
          throw new AppError('Este perfil no está disponible para recibir solicitudes.')
        }
        if (isBlockedEitherWay(state, me, receiverId)) {
          throw new AppError('No puedes enviar una solicitud a este perfil.')
        }
        const accepted = state.connections.some(
          (c) =>
            (c.userA === me && c.userB === receiverId) || (c.userA === receiverId && c.userB === me),
        )
        if (accepted) throw new AppError('Ya son conexiones.')
        const pending = state.requests.some(
          (r) =>
            r.status === 'pending' &&
            ((r.senderId === me && r.receiverId === receiverId) ||
              (r.senderId === receiverId && r.receiverId === me)),
        )
        if (pending) throw new AppError('Ya existe una solicitud pendiente con esta persona.')

        state.requests.push({
          id: uuid(),
          senderId: me,
          receiverId,
          status: 'pending',
          createdAt: new Date().toISOString(),
          respondedAt: null,
        })
        state.passes = state.passes.filter((p) => !(p.passerId === me && p.passedId === receiverId))
        saveState(state)
      },

      async listRequests() {
        const me = requireUserId()
        const state = loadState()
        return state.requests
          .filter((r) => r.senderId === me || r.receiverId === me)
          .map<ConnectionRequest | null>((r) => {
            const otherId = r.senderId === me ? r.receiverId : r.senderId
            if (isBlockedEitherWay(state, me, otherId)) return null
            const other = state.profiles.find((p) => p.id === otherId)
            if (!other) return null
            return {
              id: r.id,
              senderId: r.senderId,
              receiverId: r.receiverId,
              status: r.status,
              direction: r.senderId === me ? 'outgoing' : 'incoming',
              createdAt: r.createdAt,
              respondedAt: r.respondedAt,
              profile: toPublic(other),
            }
          })
          .filter((r): r is ConnectionRequest => Boolean(r))
          .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
      },

      async respond(requestId: string, accept: boolean) {
        const me = requireUserId()
        const state = loadState()
        const request = state.requests.find((r) => r.id === requestId)
        if (!request) throw new AppError('La solicitud ya no existe.')
        if (request.receiverId !== me) throw new AppError('No puedes responder esta solicitud.')
        if (request.status !== 'pending') throw new AppError('Esta solicitud ya fue respondida.')

        request.status = accept ? 'accepted' : 'rejected'
        request.respondedAt = new Date().toISOString()

        if (accept) {
          const [userA, userB] = orderedPair(request.senderId, request.receiverId)
          const exists = state.connections.some((c) => c.userA === userA && c.userB === userB)
          if (!exists) {
            state.connections.push({
              id: uuid(),
              userA,
              userB,
              createdAt: request.respondedAt,
            })
          }
        }
        saveState(state)
      },

      async cancel(requestId: string) {
        const me = requireUserId()
        const state = loadState()
        const request = state.requests.find((r) => r.id === requestId)
        if (!request) throw new AppError('La solicitud ya no existe.')
        if (request.senderId !== me) throw new AppError('No puedes cancelar esta solicitud.')
        if (request.status !== 'pending') throw new AppError('Solo puedes cancelar solicitudes pendientes.')
        request.status = 'cancelled'
        request.respondedAt = new Date().toISOString()
        saveState(state)
      },

      async listConnections() {
        const me = requireUserId()
        const state = loadState()
        return state.connections
          .filter((c) => c.userA === me || c.userB === me)
          .map<Connection | null>((c) => {
            const otherId = c.userA === me ? c.userB : c.userA
            if (isBlockedEitherWay(state, me, otherId)) return null
            const other = state.profiles.find((p) => p.id === otherId)
            if (!other) return null
            return { id: c.id, createdAt: c.createdAt, profile: toPublic(other) }
          })
          .filter((c): c is Connection => Boolean(c))
          .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
      },
    },

    safety: {
      async block(userId: string) {
        const me = requireUserId()
        if (userId === me) throw new AppError('No puedes bloquearte a ti mismo.')
        const state = loadState()
        if (!state.blocks.some((b) => b.blockerId === me && b.blockedId === userId)) {
          state.blocks.push({ blockerId: me, blockedId: userId, createdAt: new Date().toISOString() })
        }
        for (const request of state.requests) {
          if (request.status !== 'pending') continue
          if (
            (request.senderId === me && request.receiverId === userId) ||
            (request.senderId === userId && request.receiverId === me)
          ) {
            request.status = 'cancelled'
            request.respondedAt = new Date().toISOString()
          }
        }
        state.passes = state.passes.filter(
          (p) => !(p.passerId === me && p.passedId === userId),
        )
        saveState(state)
      },

      async unblock(userId: string) {
        const me = requireUserId()
        const state = loadState()
        state.blocks = state.blocks.filter((b) => !(b.blockerId === me && b.blockedId === userId))
        saveState(state)
      },

      async listBlocked() {
        const me = requireUserId()
        const state = loadState()
        return state.blocks
          .filter((b) => b.blockerId === me)
          .map<BlockedProfile | null>((b) => {
            const profile = state.profiles.find((p) => p.id === b.blockedId)
            return profile ? { id: b.blockedId, blockedAt: b.createdAt, profile: toPublic(profile) } : null
          })
          .filter((b): b is BlockedProfile => Boolean(b))
      },

      async report(input: ReportInput) {
        const me = requireUserId()
        if (input.reportedId === me) throw new AppError('No puedes reportar tu propio perfil.')
        const state = loadState()
        state.reports.push({
          id: uuid(),
          reporterId: me,
          reportedId: input.reportedId,
          reason: input.reason,
          details: input.details,
          status: 'open',
          createdAt: new Date().toISOString(),
        })
        saveState(state)
      },

      async requestDeletion(reason: string) {
        const me = requireUserId()
        const state = loadState()
        state.deletionRequests.push({
          id: uuid(),
          userId: me,
          reason,
          createdAt: new Date().toISOString(),
        })
        saveState(state)
      },
    },
  }
}

export const localRepository: Repository = buildRepository()

/** Utilidad exclusiva de la demo: reinicia los datos ficticios. */
export function resetDemoData(): void {
  localStorage.removeItem(STATE_KEY)
  localStorage.removeItem(SESSION_KEY)
}

/** Intereses válidos, exportado para pruebas rápidas del catálogo. */
export const DEMO_INTEREST_COUNT = INTERESTS.length
