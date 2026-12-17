import type {
  AuthUser,
  Connection,
  ConnectionRequest,
  DiscoveryFilters,
  Profile,
  ProfileInput,
  PublicProfile,
  ReportInput,
  RepositoryMode,
  SignUpResult,
  BlockedProfile,
} from '../types'

export interface AuthService {
  getUser(): Promise<AuthUser | null>
  signIn(email: string, password: string): Promise<AuthUser>
  signUp(email: string, password: string): Promise<SignUpResult>
  signOut(): Promise<void>
  resetPassword(email: string): Promise<void>
  updatePassword(password: string): Promise<void>
  resendVerification(email: string): Promise<void>
  /** Escucha cambios de sesión. Devuelve la función para desuscribirse. */
  onChange(callback: (user: AuthUser | null) => void): () => void
  /** Solo disponible en modo demostración local. */
  startDemo?(): Promise<AuthUser>
}

export interface ProfilesService {
  getMine(): Promise<Profile | null>
  updateMine(input: ProfileInput): Promise<Profile>
  uploadAvatar(file: File): Promise<string>
  getPublic(id: string): Promise<PublicProfile | null>
  listCandidates(filters: DiscoveryFilters): Promise<PublicProfile[]>
  setDiscoverable(value: boolean): Promise<void>
}

export interface ConnectionsService {
  sendRequest(receiverId: string): Promise<void>
  listRequests(): Promise<ConnectionRequest[]>
  respond(requestId: string, accept: boolean): Promise<void>
  cancel(requestId: string): Promise<void>
  listConnections(): Promise<Connection[]>
}

export interface SafetyService {
  block(userId: string): Promise<void>
  unblock(userId: string): Promise<void>
  listBlocked(): Promise<BlockedProfile[]>
  report(input: ReportInput): Promise<void>
  requestDeletion(reason: string): Promise<void>
}

export interface Repository {
  mode: RepositoryMode
  auth: AuthService
  profiles: ProfilesService
  connections: ConnectionsService
  safety: SafetyService
}

export class AppError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'AppError'
  }
}
