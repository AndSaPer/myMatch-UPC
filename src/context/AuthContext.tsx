import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type { AuthUser, Profile, RepositoryMode } from '../types'
import { demoAvailable, repository } from '../services'
import { useToast } from './ToastContext'
import { safeErrorMessage } from '../lib/utils'

interface AuthContextValue {
  user: AuthUser | null
  profile: Profile | null
  initializing: boolean
  /** `true` mientras se consulta el perfil del usuario autenticado. */
  profileLoading: boolean
  mode: RepositoryMode
  demoAvailable: boolean
  refreshProfile: () => Promise<Profile | null>
  setProfile: (profile: Profile | null) => void
  signOut: () => Promise<void>
  startDemo: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [profileLoading, setProfileLoading] = useState(false)
  const [initializing, setInitializing] = useState(true)
  const loadSequence = useRef(0)
  const mounted = useRef(true)
  const toast = useToast()

  const applyUser = useCallback(
    async (nextUser: AuthUser | null) => {
      setUser(nextUser)
      if (!nextUser) {
        setProfile(null)
        setProfileLoading(false)
        return
      }
      const sequence = loadSequence.current + 1
      loadSequence.current = sequence
      setProfileLoading(true)
      try {
        const nextProfile = await repository.profiles.getMine()
        if (mounted.current && sequence === loadSequence.current) setProfile(nextProfile)
      } catch (error) {
        if (mounted.current) {
          toast.error('No pudimos cargar tu perfil', safeErrorMessage(error))
        }
      } finally {
        if (mounted.current && sequence === loadSequence.current) setProfileLoading(false)
      }
    },
    [toast],
  )

  useEffect(() => {
    mounted.current = true
    let active = true

    repository.auth
      .getUser()
      .then(async (initialUser) => {
        if (!active) return
        await applyUser(initialUser)
      })
      .catch(() => {
        if (active) setUser(null)
      })
      .finally(() => {
        if (active) setInitializing(false)
      })

    const unsubscribe = repository.auth.onChange(async (nextUser) => {
      if (!active) return
      await applyUser(nextUser)
      if (active) setInitializing(false)
    })

    return () => {
      active = false
      mounted.current = false
      unsubscribe()
    }
    // `applyUser` es estable; se ejecuta una sola vez al montar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const refreshProfile = useCallback(async () => {
    const nextProfile = await repository.profiles.getMine()
    setProfile(nextProfile)
    return nextProfile
  }, [])

  const signOut = useCallback(async () => {
    await repository.auth.signOut()
    loadSequence.current += 1
    setUser(null)
    setProfile(null)
    setProfileLoading(false)
  }, [])

  const startDemo = useCallback(async () => {
    if (!repository.auth.startDemo) {
      throw new Error('La demostración no está disponible con Supabase configurado.')
    }
    setInitializing(true)
    try {
      const demoUser = await repository.auth.startDemo()
      await applyUser(demoUser)
    } finally {
      setInitializing(false)
    }
  }, [applyUser])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      initializing,
      profileLoading,
      mode: repository.mode,
      demoAvailable,
      refreshProfile,
      setProfile,
      signOut,
      startDemo,
    }),
    [user, profile, initializing, profileLoading, refreshProfile, signOut, startDemo],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuthContext(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return context
}
