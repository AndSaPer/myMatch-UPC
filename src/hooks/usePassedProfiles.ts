import { useCallback, useEffect, useState } from 'react'

/**
 * Recuerda en este navegador los perfiles descartados con "Pasar".
 * Se guarda por usuario para que cada cuenta tenga su propia lista.
 */
export function usePassedProfiles(userId: string | undefined) {
  const key = `mymatch.passes.v1.${userId ?? 'anon'}`

  const [passed, setPassed] = useState<Set<string>>(() => readPassed(key))

  useEffect(() => {
    setPassed(readPassed(key))
  }, [key])

  const pass = useCallback(
    (profileId: string) => {
      setPassed((previous) => {
        const next = new Set(previous)
        next.add(profileId)
        writePassed(key, next)
        return next
      })
    },
    [key],
  )

  const clear = useCallback(() => {
    try {
      window.localStorage.removeItem(key)
    } catch {
      // Sin acceso a localStorage: se limpia solo en memoria.
    }
    setPassed(new Set())
  }, [key])

  return { passed, pass, clear }
}

function readPassed(key: string): Set<string> {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return new Set()
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? new Set(parsed.filter((item): item is string => typeof item === 'string')) : new Set()
  } catch {
    return new Set()
  }
}

function writePassed(key: string, passed: Set<string>): void {
  try {
    window.localStorage.setItem(key, JSON.stringify([...passed]))
  } catch {
    // Si el almacenamiento está lleno o bloqueado, el descarte aplica solo a la sesión actual.
  }
}
