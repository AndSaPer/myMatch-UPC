import { RotateCcw, SlidersHorizontal } from 'lucide-react'
import {
  CAMPUSES,
  CAREERS,
  CONNECTION_MODES,
  FACULTIES,
  INTERESTS,
} from '../../config/catalog'
import type { ConnectionMode, DiscoveryFilters } from '../../types'
import { cn } from '../../lib/utils'
import { Select } from '../ui/Field'

interface FiltersPanelProps {
  filters: DiscoveryFilters
  onChange: (filters: DiscoveryFilters) => void
  onClear: () => void
  activeCount: number
}

export function FiltersPanel({ filters, onChange, onClear, activeCount }: FiltersPanelProps) {
  const careers = filters.facultyId
    ? CAREERS.filter((career) => career.facultyId === filters.facultyId)
    : CAREERS
  const personal = INTERESTS.filter((interest) => interest.kind === 'personal')
  const academic = INTERESTS.filter((interest) => interest.kind === 'academic')
  const selectedInterests = filters.interestIds ?? []

  const update = (patch: Partial<DiscoveryFilters>) => onChange({ ...filters, ...patch })

  const toggleInterest = (interestId: string) => {
    const next = selectedInterests.includes(interestId)
      ? selectedInterests.filter((id) => id !== interestId)
      : [...selectedInterests, interestId]
    update({ interestIds: next })
  }

  const handleFaculty = (facultyId: string) => {
    const patch: Partial<DiscoveryFilters> = { facultyId: facultyId || undefined }
    if (filters.careerId && facultyId) {
      const career = CAREERS.find((item) => item.id === filters.careerId)
      if (career && career.facultyId !== facultyId) patch.careerId = undefined
    }
    update(patch)
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <h2 className="inline-flex items-center gap-2 text-base font-bold text-ink">
          <SlidersHorizontal className="h-4 w-4 text-brand-500" aria-hidden />
          Filtros
        </h2>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-brand-600 transition hover:bg-brand-50"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden />
            Limpiar ({activeCount})
          </button>
        )}
      </div>

      <div className="mt-4 space-y-4">
        <Select
          label="Facultad"
          value={filters.facultyId ?? ''}
          onChange={(event) => handleFaculty(event.target.value)}
        >
          <option value="">Todas las facultades</option>
          {FACULTIES.map((faculty) => (
            <option key={faculty.id} value={faculty.id}>
              {faculty.name}
            </option>
          ))}
        </Select>

        <Select
          label="Carrera"
          value={filters.careerId ?? ''}
          onChange={(event) => update({ careerId: event.target.value || undefined })}
          disabled={careers.length === 0}
        >
          <option value="">Todas las carreras</option>
          {careers.map((career) => (
            <option key={career.id} value={career.id}>
              {career.name}
            </option>
          ))}
        </Select>

        <Select
          label="Campus"
          value={filters.campus ?? ''}
          onChange={(event) => update({ campus: event.target.value || undefined })}
        >
          <option value="">Todos los campus</option>
          {CAMPUSES.map((campus) => (
            <option key={campus.value} value={campus.value}>
              {campus.label}
            </option>
          ))}
        </Select>

        <div>
          <p className="text-sm font-medium text-ink">Modalidad de conexión</p>
          <div className="mt-2 grid grid-cols-2 gap-1.5" role="group" aria-label="Modalidad de conexión">
            <button
              type="button"
              onClick={() => update({ connectionMode: '' })}
              aria-pressed={!filters.connectionMode}
              className={cn(
                'rounded-xl border px-3 py-2 text-xs font-semibold transition',
                !filters.connectionMode
                  ? 'border-brand-500 bg-brand-50 text-brand-700'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300',
              )}
            >
              Cualquiera
            </button>
            {CONNECTION_MODES.map((mode) => {
              const active = filters.connectionMode === mode.value
              return (
                <button
                  key={mode.value}
                  type="button"
                  onClick={() => update({ connectionMode: active ? '' : (mode.value as ConnectionMode) })}
                  aria-pressed={active}
                  className={cn(
                    'rounded-xl border px-3 py-2 text-xs font-semibold transition',
                    active
                      ? 'border-brand-500 bg-brand-50 text-brand-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300',
                  )}
                >
                  {mode.label}
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-ink">Intereses</p>
            {selectedInterests.length > 0 && (
              <span className="text-xs font-semibold text-brand-600">
                {selectedInterests.length} seleccionado{selectedInterests.length === 1 ? '' : 's'}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-slate-500">Se muestran perfiles que compartan al menos uno.</p>

          <div className="no-scrollbar mt-3 max-h-60 space-y-3 overflow-y-auto pr-1">
            <InterestGroup
              title="Personales"
              tone="violet"
              items={personal}
              selected={selectedInterests}
              onToggle={toggleInterest}
            />
            <InterestGroup
              title="Académicos"
              tone="brand"
              items={academic}
              selected={selectedInterests}
              onToggle={toggleInterest}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

function InterestGroup({
  title,
  tone,
  items,
  selected,
  onToggle,
}: {
  title: string
  tone: 'violet' | 'brand'
  items: typeof INTERESTS
  selected: string[]
  onToggle: (id: string) => void
}) {
  return (
    <div>
      <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{title}</p>
      <div className="flex flex-wrap gap-1.5">
        {items.map((interest) => {
          const active = selected.includes(interest.id)
          return (
            <button
              key={interest.id}
              type="button"
              onClick={() => onToggle(interest.id)}
              aria-pressed={active}
              className={cn(
                'rounded-full border px-2.5 py-1 text-xs font-medium transition',
                active
                  ? tone === 'violet'
                    ? 'border-violet-500 bg-violet-500 text-white'
                    : 'border-brand-500 bg-brand-500 text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50',
              )}
            >
              {interest.name}
            </button>
          )
        })}
      </div>
    </div>
  )
}
