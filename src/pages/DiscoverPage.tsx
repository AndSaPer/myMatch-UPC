import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { RefreshCw, Search, SearchX, SlidersHorizontal, UsersRound, X } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { usePassedProfiles } from '../hooks/usePassedProfiles'
import { useToast } from '../context/ToastContext'
import { repository } from '../services'
import type { DiscoveryFilters, PublicProfile } from '../types'
import { cn, safeErrorMessage } from '../lib/utils'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { FiltersPanel } from '../components/discover/FiltersPanel'
import { StudentCard } from '../components/discover/StudentCard'
import { ProfileDetailModal } from '../components/discover/ProfileDetailModal'

const EMPTY_FILTERS: DiscoveryFilters = { interestIds: [] }

function countActiveFilters(filters: DiscoveryFilters): number {
  let count = 0
  if (filters.facultyId) count += 1
  if (filters.careerId) count += 1
  if (filters.campus) count += 1
  if (filters.connectionMode) count += 1
  count += filters.interestIds?.length ?? 0
  return count
}

function CardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-soft">
      <div className="h-20 bg-slate-200/70" />
      <div className="px-5 pb-5">
        <div className="-mt-9 h-16 w-16 rounded-full border-4 border-white bg-slate-200" />
        <div className="mt-4 h-5 w-2/3 rounded-lg bg-slate-200" />
        <div className="mt-2 h-4 w-1/2 rounded-lg bg-slate-100" />
        <div className="mt-4 h-3 w-full rounded-lg bg-slate-100" />
        <div className="mt-2 h-3 w-5/6 rounded-lg bg-slate-100" />
        <div className="mt-4 flex gap-2">
          <div className="h-6 w-20 rounded-full bg-slate-100" />
          <div className="h-6 w-24 rounded-full bg-slate-100" />
        </div>
        <div className="mt-5 grid grid-cols-[auto_1fr] gap-2">
          <div className="h-11 w-24 rounded-xl bg-slate-100" />
          <div className="h-11 rounded-xl bg-slate-200/70" />
        </div>
      </div>
    </div>
  )
}

export function DiscoverPage() {
  const { user } = useAuth()
  const toast = useToast()
  const { passed, pass, clear: clearPassed } = usePassedProfiles(user?.id)

  const [filters, setFilters] = useState<DiscoveryFilters>(EMPTY_FILTERS)
  const [query, setQuery] = useState('')
  const debouncedQuery = useDebouncedValue(query, 300)
  const [candidates, setCandidates] = useState<PublicProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [showMobileFilters, setShowMobileFilters] = useState(false)
  const [selected, setSelected] = useState<PublicProfile | null>(null)
  const [pending, setPending] = useState<{ id: string; action: 'interest' | 'pass' } | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    repository.profiles
      .listCandidates({ ...filters, query: debouncedQuery })
      .then((data) => {
        if (!cancelled) setCandidates(data)
      })
      .catch((err) => {
        if (!cancelled) {
          setError(safeErrorMessage(err, 'No pudimos cargar los perfiles.'))
          setCandidates([])
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [filters, debouncedQuery, reloadKey])

  const visibleCandidates = useMemo(
    () => candidates.filter((candidate) => !passed.has(candidate.id)),
    [candidates, passed],
  )

  const activeCount = useMemo(() => countActiveFilters(filters), [filters])
  const hasSearchOrFilters = activeCount > 0 || query.trim().length > 0

  const reload = useCallback(() => setReloadKey((key) => key + 1), [])

  const clearFilters = () => {
    setFilters(EMPTY_FILTERS)
    setQuery('')
  }

  const removeCandidate = (profileId: string) => {
    setCandidates((previous) => previous.filter((candidate) => candidate.id !== profileId))
  }

  const handleInterest = async (target: PublicProfile) => {
    if (pending) return
    setPending({ id: target.id, action: 'interest' })
    try {
      await repository.connections.sendRequest(target.id)
      removeCandidate(target.id)
      setSelected(null)
      toast.success(
        'Solicitud enviada',
        `Le enviamos tu interés a ${target.fullName}. La conexión se concretará cuando acepte.`,
      )
    } catch (err) {
      toast.error('No se pudo enviar la solicitud', safeErrorMessage(err))
    } finally {
      setPending(null)
    }
  }

  const handlePass = (target: PublicProfile) => {
    if (pending) return
    setPending({ id: target.id, action: 'pass' })
    pass(target.id)
    setSelected(null)
    toast.info('Perfil pasado', 'No volverás a verlo en Descubrir.')
    window.setTimeout(() => setPending(null), 150)
  }

  const handleBlocked = (profileId: string) => {
    removeCandidate(profileId)
    setSelected(null)
  }

  const pendingActionFor = (profileId: string): 'interest' | 'pass' | null =>
    pending && pending.id === profileId ? pending.action : null

  const selectedPending = selected ? pendingActionFor(selected.id) : null

  const renderEmpty = () => {
    if (hasSearchOrFilters) {
      return (
        <EmptyState
          icon={SearchX}
          title="Sin resultados con estos filtros"
          description="Prueba ampliando la búsqueda: quita algún filtro, elige otra modalidad o busca por otro nombre."
          action={
            <Button variant="outline" onClick={clearFilters}>
              Limpiar filtros y búsqueda
            </Button>
          }
        />
      )
    }
    if (passed.size > 0) {
      return (
        <EmptyState
          icon={UsersRound}
          title="Ya viste todos los perfiles por ahora"
          description={`Pasaste ${passed.size} ${passed.size === 1 ? 'perfil' : 'perfiles'}. Puedes volver a mostrarlos o regresar más tarde cuando se sumen más estudiantes.`}
          action={
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button variant="outline" onClick={clearPassed}>
                Volver a mostrar perfiles pasados
              </Button>
              <Button variant="ghost" onClick={reload}>
                <RefreshCw className="h-4 w-4" aria-hidden />
                Actualizar
              </Button>
            </div>
          }
        />
      )
    }
    return (
      <EmptyState
        icon={UsersRound}
        title="Todavía no hay más estudiantes por descubrir"
        description="Cuando más personas completen su perfil, aparecerán aquí. Mientras tanto, puedes revisar tus solicitudes o editar tu perfil."
        action={
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button variant="outline" onClick={reload}>
              <RefreshCw className="h-4 w-4" aria-hidden />
              Actualizar
            </Button>
            <Link to="/conexiones">
              <Button variant="ghost">Ver mis conexiones</Button>
            </Link>
          </div>
        }
      />
    )
  }

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow">Descubrir</span>
          <h1 className="mt-3 font-display text-2xl font-extrabold text-ink sm:text-3xl">
            Estudiantes para conocer
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-500">
            Explora perfiles de estudiantes de la UPC, filtra según lo que buscas y envía tu «Me interesa».
            Nunca verás tu propio perfil ni el de personas bloqueadas.
          </p>
        </div>
        <div className="relative w-full sm:max-w-xs">
          <label htmlFor="discover-search" className="sr-only">
            Buscar estudiante por nombre
          </label>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <input
            id="discover-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar por nombre…"
            className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-10 text-sm text-ink placeholder:text-slate-400 transition hover:border-slate-300 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-ink"
              aria-label="Limpiar búsqueda"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={() => setShowMobileFilters((value) => !value)}
        aria-expanded={showMobileFilters}
        className="mt-5 flex w-full items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-ink shadow-soft transition hover:border-brand-200 lg:hidden"
      >
        <span className="inline-flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-brand-500" aria-hidden />
          Filtros
          {activeCount > 0 && (
            <span className="inline-flex min-w-[1.4rem] items-center justify-center rounded-full bg-brand-500 px-1.5 py-0.5 text-[11px] font-bold text-white">
              {activeCount}
            </span>
          )}
        </span>
        <span className="text-xs font-medium text-slate-500">{showMobileFilters ? 'Ocultar' : 'Mostrar'}</span>
      </button>

      {showMobileFilters && (
        <div className="mt-3 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-soft lg:hidden">
          <FiltersPanel
            filters={filters}
            onChange={setFilters}
            onClear={clearFilters}
            activeCount={activeCount}
          />
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[280px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-soft">
            <FiltersPanel
              filters={filters}
              onChange={setFilters}
              onClear={clearFilters}
              activeCount={activeCount}
            />
          </div>
        </aside>

        <section aria-live="polite">
          {!loading && !error && (
            <div className="mb-4 flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-slate-500">
                {visibleCandidates.length > 0
                  ? `${visibleCandidates.length} ${visibleCandidates.length === 1 ? 'estudiante' : 'estudiantes'} por descubrir`
                  : 'Sin perfiles para mostrar'}
              </p>
              <button
                type="button"
                onClick={reload}
                className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-ink"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden />
                Actualizar
              </button>
            </div>
          )}

          {loading && (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {[0, 1, 2, 3, 4, 5].map((item) => (
                <CardSkeleton key={item} />
              ))}
              <span className="sr-only" role="status">
                Cargando perfiles…
              </span>
            </div>
          )}

          {!loading && error && (
            <EmptyState
              icon={RefreshCw}
              title="No pudimos cargar los perfiles"
              description={error}
              action={
                <Button onClick={reload}>
                  <RefreshCw className="h-4 w-4" aria-hidden />
                  Reintentar
                </Button>
              }
            />
          )}

          {!loading && !error && visibleCandidates.length === 0 && renderEmpty()}

          {!loading && !error && visibleCandidates.length > 0 && (
            <div className={cn('grid gap-5 sm:grid-cols-2 xl:grid-cols-3')}>
              {visibleCandidates.map((candidate, index) => (
                <div key={candidate.id} style={{ animationDelay: `${Math.min(index, 5) * 60}ms` }}>
                  <StudentCard
                    profile={candidate}
                    onInterest={() => void handleInterest(candidate)}
                    onPass={() => handlePass(candidate)}
                    onOpen={() => setSelected(candidate)}
                    pendingAction={pendingActionFor(candidate.id)}
                    disabled={Boolean(pending) && pending?.id !== candidate.id}
                  />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <ProfileDetailModal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        profile={selected}
        onInterest={selected ? () => void handleInterest(selected) : undefined}
        onPass={selected ? () => handlePass(selected) : undefined}
        pendingAction={selectedPending}
        onBlocked={handleBlocked}
      />
    </div>
  )
}
