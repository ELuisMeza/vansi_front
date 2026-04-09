import type { VoiceChatPhase } from '../hooks/useVoiceChatSession'

type Props = {
  phase: VoiceChatPhase
  sessionError: string | null
  apiError: string | null
  onExit: () => void
  onSendRecording?: () => void
}

const phaseLabel: Record<Exclude<VoiceChatPhase, 'idle'>, string> = {
  listening: 'Grabando — habla en inglés',
  processing: 'Transcribiendo y generando respuesta…',
  speaking: 'El agente está hablando',
}

export function VoiceConversationPanel({
  phase,
  sessionError,
  apiError,
  onExit,
  onSendRecording,
}: Props) {
  const activeListening = phase === 'listening'
  const activeSpeaking = phase === 'speaking'
  const activeProcessing = phase === 'processing'

  const outerRingClass =
    activeListening ? 'ea-voice-ring-listen' : activeProcessing ? 'ea-voice-ring-wait' : ''
  const midRingClass = activeSpeaking
    ? 'ea-voice-ring-speak'
    : activeListening
      ? 'ea-voice-ring-listen'
      : activeProcessing
        ? 'ea-voice-ring-wait'
        : ''

  const combinedError = sessionError ?? apiError

  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-8 px-6 py-10">
      <div className="relative flex h-52 w-52 items-center justify-center sm:h-60 sm:w-60">
        <span
          className={`absolute inset-0 rounded-full bg-wine-400/25 ea-voice-ring-outer ${outerRingClass} ${
            !outerRingClass ? 'opacity-40' : ''
          }`}
          aria-hidden
        />
        <span
          className={`absolute inset-6 rounded-full bg-wine-500/30 ea-voice-ring-mid ${midRingClass} ${
            !midRingClass ? 'opacity-35' : ''
          }`}
          aria-hidden
        />
        <span className="relative flex h-28 w-28 items-center justify-center">
          <span
            className={`flex h-28 w-28 items-center justify-center rounded-full bg-linear-to-br from-wine-500 to-wine-700 shadow-lg shadow-wine-900/25 ${
              activeProcessing ? 'animate-pulse' : ''
            }`}
          >
            {activeListening ? (
              <svg
                className="h-12 w-12 text-white"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden
              >
                <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.91-3c-.49 0-.9.36-.98.85C16.52 14.2 14.47 16 12 16s-4.52-1.8-4.93-4.15a.99.99 0 0 0-.98-.85c-.61 0-1.09.54-1 1.14.49 3.41 3.26 6.01 6.89 6.35V20H9c-.55 0-1 .45-1 1s.45 1 1 1h6c.55 0 1-.45 1-1s-.45-1-1-1h-2v-1.73c3.62-.34 6.39-2.94 6.88-6.35.1-.6-.39-1.14-1-1.14z" />
              </svg>
            ) : activeSpeaking ? (
              <svg
                className="h-12 w-12 text-white"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden
              >
                <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
              </svg>
            ) : (
              <svg
                className="h-11 w-11 text-white/95"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden
              >
                <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8zm.5-13H11v6l4.25 2.52.75-1.23-3.5-2.08z" />
              </svg>
            )}
          </span>
        </span>
      </div>

      <div className="max-w-md text-center">
        <p className="text-base font-medium text-stone-800">
          {phase === 'idle'
            ? 'Modo voz'
            : phaseLabel[phase as keyof typeof phaseLabel] ?? 'Modo voz'}
        </p>
        {combinedError ? (
          <p className="mt-3 text-sm text-red-600" role="alert">
            {combinedError}
          </p>
        ) : activeListening ? (
          <p className="mt-2 text-sm leading-relaxed text-stone-600">
            Habla en inglés y, cuando quieras enviar tu mensaje, pulsa
            &quot;Enviar&quot;.
          </p>
        ) : (
          <p className="mt-2 text-sm leading-relaxed text-stone-500">
            La conversación sigue guardándose; al salir verás el historial de
            mensajes.
          </p>
        )}
      </div>

      {activeListening ? (
        <button
          type="button"
          onClick={() => onSendRecording?.()}
          className="rounded-2xl bg-wine-600 px-8 py-3 text-sm font-semibold text-white shadow-sm shadow-wine-300/35 transition-colors hover:bg-wine-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wine-400 focus-visible:ring-offset-2"
        >
          Enviar
        </button>
      ) : null}

      <button
        type="button"
        onClick={onExit}
        className="rounded-2xl border border-stone-200 bg-white px-5 py-2.5 text-sm font-medium text-stone-700 shadow-sm transition-colors hover:border-wine-200 hover:bg-wine-50 hover:text-wine-900"
      >
        Volver al chat escrito
      </button>
    </div>
  )
}
