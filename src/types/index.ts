/**
 * Tipos de dominio de myMatch-UPC.
 * Se mantienen en camelCase para toda la aplicación; los adaptadores
 * (Supabase) traducen desde snake_case en un único lugar.
 */

export type ConnectionMode = 'social' | 'academic' | 'both'
export type InterestKind = 'personal' | 'academic'
export type RequestStatus = 'pending' | 'accepted' | 'rejected' | 'cancelled'
export type RequestDirection = 'incoming' | 'outgoing'
export type ReportReason =
  | 'perfil_falso'
  | 'acoso'
  | 'contenido_inapropiado'
  | 'spam'
  | 'suplantacion'
  | 'otro'

export interface Faculty {
  id: string
  slug: string
  name: string
}

export interface Career {
  id: string
  facultyId: string
  slug: string
  name: string
}

export interface Interest {
  id: string
  slug: string
  name: string
  kind: InterestKind
}

/** Perfil completo: solo lo ve su dueño. Incluye fecha de nacimiento y privacidad. */
export interface Profile {
  id: string
  fullName: string
  avatarUrl: string | null
  birthDate: string | null
  age: number | null
  facultyId: string | null
  careerId: string | null
  cycle: number | null
  campus: string | null
  bio: string
  connectionMode: ConnectionMode
  showAge: boolean
  isDiscoverable: boolean
  onboardingCompleted: boolean
  createdAt: string
  updatedAt: string
  interests: Interest[]
}

/**
 * Perfil público (tarjeta). No contiene correo, fecha de nacimiento
 * ni preferencias internas. `age` solo llega si el usuario habilitó mostrarla.
 */
export interface PublicProfile {
  id: string
  fullName: string
  avatarUrl: string | null
  age: number | null
  facultyId: string | null
  careerId: string | null
  cycle: number | null
  campus: string | null
  bio: string
  connectionMode: ConnectionMode
  createdAt: string
  interests: Interest[]
}

export interface ProfileInput {
  fullName: string
  avatarUrl: string | null
  birthDate: string | null
  facultyId: string
  careerId: string
  cycle: number
  campus: string
  bio: string
  connectionMode: ConnectionMode
  showAge: boolean
  isDiscoverable: boolean
  interestIds: string[]
}

export interface DiscoveryFilters {
  facultyId?: string
  careerId?: string
  campus?: string
  interestIds?: string[]
  connectionMode?: ConnectionMode | ''
  query?: string
}

export interface ConnectionRequest {
  id: string
  senderId: string
  receiverId: string
  status: RequestStatus
  direction: RequestDirection
  createdAt: string
  respondedAt: string | null
  profile: PublicProfile
}

export interface Connection {
  id: string
  createdAt: string
  profile: PublicProfile
}

export interface BlockedProfile {
  id: string
  blockedAt: string
  profile: PublicProfile
}

export interface AuthUser {
  id: string
  email: string
  emailConfirmed: boolean
  createdAt: string
}

export interface SignUpResult {
  user: AuthUser | null
  needsEmailConfirmation: boolean
}

export interface ReportInput {
  reportedId: string
  reason: ReportReason
  details: string
}

export type RepositoryMode = 'supabase' | 'local'
