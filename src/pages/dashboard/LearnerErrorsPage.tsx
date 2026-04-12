import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { englishAgentService } from '../../services/englishAgent.service'
import {
  LEARNER_ERRORS_PAGE_SIZE,
  type EnglishAgentLearnerErrorItem,
} from '../../types/englishAgent.types'
import { formatDate } from '../../utils/formatDate'

function sourceLabel(source: EnglishAgentLearnerErrorItem['messageSource']) {
  return source === 'voice' ? 'Voz' : 'Texto'
}

export function LearnerErrorsPage() {
  const [items, setItems] = useState<EnglishAgentLearnerErrorItem[]>([])
  const [total, setTotal] = useState(0)
  const [pageLoaded, setPageLoaded] = useState(0)
  const [hasNext, setHasNext] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchPage = useCallback(async (page: number, append: boolean) => {
    if (append) {
      setLoadingMore(true)
    } else {
      setLoading(true)
      setError(null)
    }

    const res = await englishAgentService.getLearnerErrors({
      page,
      pageSize: LEARNER_ERRORS_PAGE_SIZE,
    })

    if (res.state) {
      setTotal(res.data.total)
      setPageLoaded(res.data.page)
      setHasNext(res.data.hasNext)
      setItems((prev) =>
        append ? [...prev, ...res.data.items] : res.data.items,
      )
      setError(null)
    } else {
      setError(res.error ?? 'No se pudieron cargar los errores.')
      if (!append) {
        setItems([])
        setTotal(0)
        setPageLoaded(0)
        setHasNext(false)
      }
    }

    if (append) {
      setLoadingMore(false)
    } else {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchPage(1, false)
  }, [fetchPage])

  const loadMore = () => {
    if (!hasNext || loadingMore || loading) return
    void fetchPage(pageLoaded + 1, true)
  }

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <div className="shrink-0 border-b border-stone-100 px-4 py-4 md:px-6">
        <h1 className="text-lg font-semibold text-stone-900">Errores</h1>
        <p className="mt-1 text-sm text-stone-500">
          Correcciones y pistas de tus mensajes en las lecciones.
        </p>
      </div>

      <div className="ea-scroll-invisible min-h-0 flex-1 overflow-y-auto p-4 md:p-6">
        {loading ? (
          <p className="text-sm text-stone-500">Cargando errores…</p>
        ) : error ? (
          <div className="rounded-2xl border border-red-100 bg-red-50/80 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : items.length === 0 ? (
          <div className="flex min-h-[40vh] flex-col items-center justify-center rounded-3xl border border-dashed border-stone-200 bg-stone-50/60 px-6 py-12 text-center">
            <p className="max-w-md text-sm leading-relaxed text-stone-600">
              Aún no hay errores registrados. Sigue practicando en el chat: cuando
              el agente detecte algo a mejorar, aparecerá aquí.
            </p>
          </div>
        ) : (
          <div className="mx-auto flex max-w-3xl flex-col gap-4">
            <p className="text-xs text-stone-500">
              {total === 1 ? '1 turno con correcciones' : `${total} turnos con correcciones`}
            </p>
            {items.map((row) => (
              <article
                key={row.id}
                className="rounded-2xl border border-stone-200/90 bg-white/90 p-4 shadow-sm shadow-stone-100 md:p-5"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                  <time dateTime={row.createdAt} className="font-medium">
                    {formatDate(row.createdAt) || row.createdAt}
                  </time>
                  <span className="rounded-full bg-stone-100 px-2 py-0.5 text-stone-600">
                    {sourceLabel(row.messageSource)}
                  </span>
                  <Link
                    to={`/dashboard/chat/${encodeURIComponent(row.chatId)}`}
                    className="ml-auto text-wine-700 underline-offset-2 hover:underline"
                  >
                    Ver conversación
                  </Link>
                </div>

                <p className="mt-3 text-sm font-medium text-stone-800">
                  Tu mensaje
                </p>
                <p className="mt-1 rounded-xl bg-stone-50 px-3 py-2 text-sm leading-relaxed text-stone-700">
                  {row.userMessage}
                </p>

                {row.issues.length > 0 ? (
                  <div className="mt-4 space-y-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                      Detalle
                    </p>
                    <ul className="space-y-3">
                      {row.issues.map((issue, i) => (
                        <li
                          key={`${row.id}-issue-${i}`}
                          className="rounded-xl border border-amber-100/80 bg-amber-50/40 px-3 py-2.5 text-sm"
                        >
                          {issue.type ? (
                            <p className="text-xs font-medium text-amber-900/90">
                              {issue.type}
                            </p>
                          ) : null}
                          <p className="mt-1 text-stone-700">
                            <span className="text-stone-500">Original: </span>
                            {issue.original}
                          </p>
                          <p className="mt-1 text-stone-700">
                            <span className="text-stone-500">Corrección: </span>
                            {issue.correction}
                          </p>
                          {issue.hint ? (
                            <p className="mt-1.5 text-sm text-stone-600">
                              <span className="font-medium text-stone-500">
                                Pista:{' '}
                              </span>
                              {issue.hint}
                            </p>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {row.rewritten ? (
                  <div className="mt-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                      Versión sugerida
                    </p>
                    <p className="mt-1 rounded-xl border border-wine-100 bg-wine-50/50 px-3 py-2 text-sm leading-relaxed text-stone-800">
                      {row.rewritten}
                    </p>
                  </div>
                ) : null}
              </article>
            ))}

            {hasNext ? (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => loadMore()}
                  disabled={loadingMore}
                  className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-wine-800 shadow-sm transition-colors hover:bg-wine-50 disabled:opacity-50"
                >
                  {loadingMore ? 'Cargando…' : 'Cargar más'}
                </button>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  )
}
