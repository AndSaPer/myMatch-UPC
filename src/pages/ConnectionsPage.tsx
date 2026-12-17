import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Compass, HeartHandshake, Inbox, Info, RefreshCw, Send } from 'lucide-react'
import { repository } from '../services'
import type { Connection, ConnectionRequest, PublicProfile } from '../types'
import { safeErrorMessage } from '../lib/utils'
import { useToast } from '../context/ToastContext'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { Tabs, type TabItem } from '../components/ui/Tabs'
import { FullPageLoader } from '../components/ui/Spinner'
import { ConnectionCard, RequestCard } from '../components/connections/ConnectionCards'
import { ProfileDetailModal } from '../components/discover/ProfileDetailModal'

type TabId = 'received' | 'sent' | 'connections'
type PendingAction = 'accept' | 'reject' | 'cancel' | null

export function ConnectionsPage() {
  const toast = useToast()
  const [tab, setTab] = useState<TabId>('received')
  const [requests, setRequests] = useState<ConnectionRequest[]>([])
  const [connections, setConnections] = useState<Connection[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [pending, setPending] = useState<{ id: string; action: Exclude<PendingAction, null> } | null>(null)
  const [selected, setSelected] = useState<PublicProfile | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    Promise.all([repository.connections.listRequests(), repository.connections.listConnections()])
      .then(([nextRequests, nextConnections]) => {
        if (cancelled) return
        setRequests(nextRequests)
        setConnections(nextConnections)
      })
      .catch((err) => {
        if (!cancelled) setError(safeErrorMessage(err, 'No pudimos cargar tus conexiones.'))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  const reload = () => setReloadKey((key) => key + 1)

  const incoming = useMemo(
    () =>
      requests
        .filter((request) => request.direction === 'incoming')
        .sort((a, b) => Number(b.status === 'pending') - Number(a.status === 'pending')),
    [requests],
  )
  const outgoing = useMemo(
    () =>
      requests
        .filter((request) => request.direction === 'outgoing')
        .sort((a, b) => Number(b.status === 'pending') - Number(a.status === 'pending')),
    [requests],
  )

  const pendingIncoming = incoming.filter((request) => request.status === 'pending').length
  const pendingOutgoing = outgoing.filter((request) => request.status === 'pending').length

  const tabs: TabItem[] = [
    { id: 'received', label: 'Recibidas', count: pendingIncoming, icon: Inbox },
    { id: 'sent', label: 'Enviadas', count: pendingOutgoing, icon: Send },
    { id: 'connections', label: 'Mis conexiones', count: connections.length, icon: HeartHandshake },
  ]

  const respond = async (request: ConnectionRequest, accept: boolean) => {
    if (pending) return
    setPending({ id: request.id, action: accept ? 'accept' : 'reject' })
    try {
      await repository.connections.respond(request.id, accept)
      if (accept) {
        toast.success(
          '¡Nueva conexión!',
          `Tú y ${request.profile.fullName} ahora son conexiones. La mensajería llegará en una próxima versión.`,
        )
        setTab('connections')
      } else {
        toast.info('Solicitud rechazada', 'La otra persona no recibirá más avisos de tu parte.')
      }
      reload()
    } catch (err) {
      toast.error('No se pudo responder la solicitud', safeErrorMessage(err))
    } finally {
      setPending(null)
    }
  }

  const cancel = async (request: ConnectionRequest) => {
    if (pending) return
    setPending({ id: request.id, action: 'cancel' })
    try {
      await repository.connections.cancel(request.id)
      toast.info('Solicitud cancelada', `Ya no tienes una solicitud pendiente con ${request.profile.fullName}.`)
      reload()
    } catch (err) {
      toast.error('No se pudo cancelar la solicitud', safeErrorMessage(err))
    } finally {
      setPending(null)
    }
  }

  const pendingActionFor = (requestId: string): PendingAction =>
    pending && pending.id === requestId ? pending.action : null

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow">Conexiones</span>
          <h1 className="mt-3 font-display text-2xl font-extrabold text-ink sm:text-3xl">
            Tus solicitudes y conexiones
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-500">
            Acepta o rechaza las solicitudes que recibiste, revisa las que enviaste y consulta a las personas
            con las que ya tienes una conexión.
          </p>
        </div>
        <Link to="/descubrir" className="shrink-0">
          <Button variant="outline">
            <Compass className="h-4 w-4" aria-hidden />
            Descubrir más estudiantes
          </Button>
        </Link>
      </div>

      <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-brand-100 bg-brand-50/70 p-4 text-sm leading-relaxed text-brand-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden />
        <p>
          Una conexión solo se establece cuando ambas personas la aceptan. Rechazar o cancelar una solicitud no
          notifica a la otra persona.
        </p>
      </div>

      <div className="mt-6">
        <Tabs items={tabs} value={tab} onChange={(value) => setTab(value as TabId)} ariaLabel="Tipos de conexión" />
      </div>

      <div className="mt-6">
        {loading && (
          <div className="py-10">
            <FullPageLoader label="Cargando tus conexiones…" />
          </div>
        )}

        {!loading && error && (
          <EmptyState
            icon={RefreshCw}
            title="No pudimos cargar tus conexiones"
            description={error}
            action={
              <Button onClick={reload}>
                <RefreshCw className="h-4 w-4" aria-hidden />
                Reintentar
              </Button>
            }
          />
        )}

        {!loading && !error && tab === 'received' && (
          <>
            {incoming.length === 0 ? (
              <EmptyState
                icon={Inbox}
                title="Aún no tienes solicitudes recibidas"
                description="Cuando alguien envíe su «Me interesa», aparecerá aquí para que decidas si aceptar o rechazar."
                action={
                  <Link to="/descubrir">
                    <Button>
                      <Compass className="h-4 w-4" aria-hidden />
                      Descubrir estudiantes
                    </Button>
                  </Link>
                }
              />
            ) : (
              <div className="grid gap-4 xl:grid-cols-2">
                {incoming.map((request) => (
                  <RequestCard
                    key={request.id}
                    request={request}
                    pendingAction={pendingActionFor(request.id)}
                    onAccept={() => void respond(request, true)}
                    onReject={() => void respond(request, false)}
                    onCancel={() => undefined}
                    onOpen={() => setSelected(request.profile)}
                    disabled={Boolean(pending) && pending?.id !== request.id}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {!loading && !error && tab === 'sent' && (
          <>
            {outgoing.length === 0 ? (
              <EmptyState
                icon={Send}
                title="No has enviado solicitudes"
                description="Cuando encuentres a alguien que te interese, pulsa «Me interesa» en su tarjeta. Podrás seguir el estado aquí."
                action={
                  <Link to="/descubrir">
                    <Button>
                      <Compass className="h-4 w-4" aria-hidden />
                      Descubrir estudiantes
                    </Button>
                  </Link>
                }
              />
            ) : (
              <div className="grid gap-4 xl:grid-cols-2">
                {outgoing.map((request) => (
                  <RequestCard
                    key={request.id}
                    request={request}
                    pendingAction={pendingActionFor(request.id)}
                    onAccept={() => undefined}
                    onReject={() => undefined}
                    onCancel={() => void cancel(request)}
                    onOpen={() => setSelected(request.profile)}
                    disabled={Boolean(pending) && pending?.id !== request.id}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {!loading && !error && tab === 'connections' && (
          <>
            {connections.length === 0 ? (
              <EmptyState
                icon={HeartHandshake}
                title="Todavía no tienes conexiones"
                description="Una conexión se crea cuando ambas personas aceptan. Envía tu primer «Me interesa» desde Descubrir."
                action={
                  <Link to="/descubrir">
                    <Button>
                      <Compass className="h-4 w-4" aria-hidden />
                      Descubrir estudiantes
                    </Button>
                  </Link>
                }
              />
            ) : (
              <div className="grid gap-4 xl:grid-cols-2">
                {connections.map((connection) => (
                  <ConnectionCard
                    key={connection.id}
                    connection={connection}
                    onOpen={() => setSelected(connection.profile)}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <ProfileDetailModal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        profile={selected}
        onBlocked={() => {
          setSelected(null)
          reload()
        }}
      />
    </div>
  )
}
