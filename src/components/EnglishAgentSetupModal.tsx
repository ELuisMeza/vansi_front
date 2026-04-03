import {
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { englishAgentService } from '../services/englishAgent.service'
import type { EnglishAgentOptionChoice } from '../types/englishAgent.types'
import { buildEnglishAgentConfigUpdate } from '../utils/englishAgentConfigPayload'
import { prefersReducedMotion, runPanelEnter, runPanelExit, runChoicesStagger } from '../utils/motionChoicesConfig'
import { useGetChoicesConfig } from '../hooks/useGetChoicesConfig'

type Props = {
  onConfigured: () => void
}


export function EnglishAgentSetupModal({ onConfigured }: Props) {
  const panelRef = useRef<HTMLDivElement>(null)
  const firstEnter = useRef(true)
  const enterDirectionRef = useRef<'next' | 'prev'>('next')

  const [stepIndex, setStepIndex] = useState(0)
  const [selections, setSelections] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const { loadState, steps } = useGetChoicesConfig({ setStepIndex, setSelections, setSubmitError, enterDirectionRef, firstEnter })

  const step = steps[stepIndex]

  useLayoutEffect(() => {
    if (loadState !== 'ready' || !step) return
    const el = panelRef.current
    if (!el) return
    const reduced = prefersReducedMotion()
    el.style.opacity = '0'

    if (firstEnter.current) {
      firstEnter.current = false
      void runPanelEnter(el, 'next', reduced).then(() =>
        runChoicesStagger(el, reduced),
      )
      return
    }

    void runPanelEnter(el, enterDirectionRef.current, reduced).then(() =>
      runChoicesStagger(el, reduced),
    )
  }, [loadState, stepIndex, step?.id])

  const finishSetup = async (finalSelections: Record<string, string>) => {
    const built = buildEnglishAgentConfigUpdate(finalSelections, steps)
    if (!built.ok) {
      setSubmitError(built.error)
      return
    }
    const reduced = prefersReducedMotion()
    setSaving(true)
    setSubmitError(null)
    const res = await englishAgentService.saveConfig(built.payload)
    if (res.state) {
      const el = panelRef.current
      if (el) await runPanelExit(el, 'next', reduced)
      onConfigured()
    } else {
      setSaving(false)
      setSubmitError(res.error ?? 'No se pudo guardar la configuración')
    }
  }

  const handleBack = async () => {
    if (stepIndex <= 0 || saving) return
    const el = panelRef.current
    const reduced = prefersReducedMotion()
    if (el) await runPanelExit(el, 'prev', reduced)
    enterDirectionRef.current = 'prev'
    setStepIndex((i) => i - 1)
    setSubmitError(null)
  }

  const handleSkipPreferences = async () => {
    if (!step || step.fieldKey !== 'extraPreferenceHints' || saving) return
    await finishSetup(selections)
  }

  const handleSelect = async (choice: EnglishAgentOptionChoice) => {
    if (!step || saving) return
    const reduced = prefersReducedMotion()
    const nextSelections = { ...selections, [step.fieldKey]: choice.id }
    setSelections(nextSelections)
    setSubmitError(null)

    const isLast = stepIndex >= steps.length - 1

    if (isLast) {
      await finishSetup(nextSelections)
      return
    }

    const el = panelRef.current
    if (el) await runPanelExit(el, 'next', reduced)
    enterDirectionRef.current = 'next'
    setStepIndex((i) => i + 1)
  }

  const progress =
    steps.length > 0 ? ((stepIndex + 1) / steps.length) * 100 : 0

  const choiceCount = step?.choices.length ?? 0
  const denseChoices = choiceCount > 5
  const multiColumnChoices = choiceCount > 4

  return (
    <div
      className="fixed inset-0 z-100 flex flex-col overflow-hidden bg-stone-950 text-stone-100"
      role="dialog"
      aria-modal="true"
      aria-labelledby="english-agent-setup-title"
    >
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden
      >
        <div className="absolute -top-32 -left-24 h-122 w-md rounded-full bg-wine-600/25 blur-3xl" />
        <div className="absolute top-1/3 -right-20 h-88 w-88 rounded-full bg-amber-500/15 blur-3xl" />
        <div className="absolute bottom-0 left-1/4 h-64 w-166 rounded-full bg-wine-900/40 blur-3xl" />
      </div>

      <div className="relative mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col px-4 pt-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6 md:px-10 md:pt-10 md:pb-14 lg:max-w-none lg:px-12 lg:pt-10 xl:px-16 xl:pt-12 2xl:px-20">
        <header className="shrink-0">
          <p className="text-xs font-semibold tracking-[0.2em] text-wine-300/90 uppercase">
            Vansi · Agente de inglés
          </p>
          <div className="mt-6 h-1 w-full max-w-md overflow-hidden rounded-full bg-stone-800/80 lg:max-w-2xl xl:max-w-4xl 2xl:max-w-5xl">
            <div
              className="h-full rounded-full bg-linear-to-r from-wine-500 to-amber-400/90 shadow-sm shadow-wine-500/30 transition-[width] duration-500 ease-out"
              style={{ width: `${loadState === 'ready' ? progress : 0}%` }}
            />
          </div>
          {loadState === 'ready' && steps.length > 0 ? (
            <p className="mt-2 text-xs text-stone-500">
              Paso {stepIndex + 1} de {steps.length}
            </p>
          ) : null}
        </header>

        <h1 id="english-agent-setup-title" className="sr-only">
          Configuración del agente de inglés
        </h1>

        {loadState === 'loading' ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4">
            <div
              className="h-10 w-10 animate-pulse rounded-full border-2 border-wine-400/50 border-t-wine-200"
              aria-hidden
            />
            <p className="text-sm text-stone-400">Preparando tu experiencia…</p>
          </div>
        ) : null}

        {loadState === 'ready' && step ? (
          <div className="relative flex min-h-0 flex-1 flex-col pt-6 md:pt-10">
            <div
              ref={panelRef}
              className="flex min-h-0 flex-1 flex-col will-change-transform lg:grid lg:min-h-0 lg:grid-cols-[minmax(0,min(28rem,34vw))_minmax(0,1fr)] lg:items-start lg:gap-x-10 lg:gap-y-0 xl:grid-cols-[minmax(0,min(32rem,32vw))_minmax(0,1fr)] xl:gap-x-14 2xl:gap-x-16"
            >
              <div className="shrink-0 lg:sticky lg:top-2 lg:z-10 lg:max-w-none lg:pr-4">
                <h2 className="text-2xl leading-snug font-semibold tracking-tight text-white sm:text-3xl md:text-4xl lg:text-4xl xl:text-5xl 2xl:text-[2.75rem]">
                  {step.title}
                </h2>
              </div>

              <div className="mt-6 flex min-h-0 min-w-0 flex-1 flex-col lg:mt-0 lg:max-h-[min(40rem,calc(100dvh-9.5rem))] xl:max-h-[min(46rem,calc(100dvh-10rem))] 2xl:max-h-[min(52rem,calc(100dvh-10.5rem))]">
                <div className="ea-scroll-invisible min-h-0 flex-1 overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch] pb-1 lg:pr-1">
                  <ul
                    className={`grid w-full gap-3 sm:gap-4 ${
                      multiColumnChoices
                        ? 'grid-cols-1 sm:grid-cols-2'
                        : 'grid-cols-1'
                    }`}
                  >
                    {step.choices.map((choice, idx) => (
                      <li key={`${step.id}-${choice.id}`} className="min-w-0">
                        <button
                          type="button"
                          data-ea-choice
                          onClick={() => void handleSelect(choice)}
                          disabled={saving}
                          className={`group relative w-full rounded-2xl border border-stone-700/80 bg-stone-900/40 text-left opacity-0 shadow-lg shadow-black/20 backdrop-blur-sm transition-colors hover:border-wine-500/50 hover:bg-stone-900/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-wine-400/70 disabled:pointer-events-none disabled:opacity-50 sm:rounded-3xl ${
                            denseChoices
                              ? 'p-4 sm:p-5'
                              : 'p-5 sm:p-6 md:p-7'
                          }`}
                        >
                          <span
                            className={`absolute flex items-center justify-center rounded-xl bg-stone-800/90 font-semibold text-wine-300 tabular-nums group-hover:bg-wine-950/80 group-hover:text-wine-200 ${
                              denseChoices
                                ? 'top-4 right-4 h-8 w-8 text-xs sm:top-5 sm:right-5'
                                : 'top-5 right-5 h-9 w-9 text-sm sm:top-6 sm:right-6 sm:h-9 sm:w-9'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <span
                            className={`block pr-12 font-medium text-stone-100 sm:pr-14 ${
                              denseChoices
                                ? 'text-base sm:text-lg'
                                : 'text-lg sm:text-xl'
                            }`}
                          >
                            {choice.label}
                          </span>
                          <span
                            className={`mt-1.5 block pr-12 leading-relaxed text-stone-500 group-hover:text-stone-400 sm:mt-2 sm:pr-14 ${
                              denseChoices
                                ? 'text-xs sm:text-sm'
                                : 'text-sm'
                            } ${
                              multiColumnChoices
                                ? 'line-clamp-4 sm:line-clamp-3'
                                : ''
                            }`}
                          >
                            {choice.description}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="mt-6 flex shrink-0 flex-wrap items-center justify-between gap-4 border-t border-stone-800/60 pt-4 md:mt-8 md:pt-5 lg:border-t-0 lg:pt-0">
              <button
                type="button"
                onClick={() => void handleBack()}
                disabled={stepIndex === 0 || saving}
                className="rounded-2xl px-4 py-2.5 text-sm text-stone-500 transition hover:bg-stone-800/80 hover:text-stone-300 disabled:pointer-events-none disabled:opacity-30"
              >
                ← Atrás
              </button>
              <div className="flex min-w-0 flex-1 flex-wrap items-center justify-end gap-3 sm:gap-4">
                {step.fieldKey === 'extraPreferenceHints' ? (
                  <button
                    type="button"
                    onClick={() => void handleSkipPreferences()}
                    disabled={saving}
                    className="rounded-2xl px-4 py-2.5 text-sm text-stone-400 transition hover:bg-stone-800/80 hover:text-stone-200 disabled:pointer-events-none disabled:opacity-40"
                  >
                    Omitir
                  </button>
                ) : null}
                {submitError ? (
                  <p className="max-w-full text-right text-sm text-red-400/90">{submitError}</p>
                ) : (
                  <span className="text-xs text-stone-600">
                    {step.fieldKey === 'extraPreferenceHints'
                      ? 'Opcional: elige una preferencia o omite'
                      : 'Toca una opción para continuar'}
                  </span>
                )}
              </div>
            </div>

            {saving ? (
              <div
                className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-3xl bg-stone-950/75 backdrop-blur-sm"
                role="status"
                aria-live="polite"
              >
                <div
                  className="h-9 w-9 rounded-full border-2 border-amber-400/40 border-t-amber-200 animate-spin"
                  aria-hidden
                />
                <p className="text-sm text-stone-300">Guardando tu configuración…</p>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  )
}
