import { useCallback, useMemo, useEffect, useRef, useState } from 'react'
import { useNavigate, useOutletContext, useParams } from 'react-router-dom'
import { SIZE_MESSAGES, type EnglishAgentChatMessagePublic } from '../../types/englishAgent.types'
import type { DashboardOutletContext } from '../../layouts/DashboardLayout'
import { englishAgentService } from '../../services/englishAgent.service'
import { useGetMessages } from '../../hooks/useGetMessages'
import { useVoiceChatSession } from '../../hooks/useVoiceChatSession'
import { createIdTemp } from '../../utils/createIdTemp'
import { nowUtcIso } from '../../utils/formatDate'
import { fileNameForAudioBlob, isVoiceChatSupported } from '../../utils/webSpeech'
import { sortMessagesOldestFirst } from '../../utils/orderData'
import { VoiceConversationPanel } from '../../components/VoiceConversationPanel'
import { MicIcon } from 'lucide-react'

export function ChatPage() {
  const { addOrUpdateChat } = useOutletContext<DashboardOutletContext>()
  const { chatId: routeChatId } = useParams<{ chatId: string }>()
  const navigate = useNavigate()

  const chatId = routeChatId ?? null

  const [messages, setMessages] = useState<EnglishAgentChatMessagePublic[]>([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState<string | null>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const skipNextResetForChatIdRef = useRef<string | null>(null)

  const [historyStatus, setHistoryStatus] = useState<
    'idle' | 'loading' | 'loaded' | 'error'
  >('idle')
  const [historyError, setHistoryError] = useState<string | null>(null)
  const [nextOlderPage, setNextOlderPage] = useState<number | null>(null)
  const [loadingOlder, setLoadingOlder] = useState(false)

  const [voiceMode, setVoiceMode] = useState(false)
  const voiceSupported = useMemo(() => isVoiceChatSupported(), [])

  useEffect(() => {
    if (!routeChatId) {
      setMessages([])
      setSendError(null)
      setHistoryStatus('idle')
      setHistoryError(null)
      setNextOlderPage(null)
      return
    }
    if (skipNextResetForChatIdRef.current === routeChatId) {
      skipNextResetForChatIdRef.current = null
      return
    }
    setMessages([])
    setSendError(null)
  }, [routeChatId])

  useGetMessages({ chatId: routeChatId ?? '', setMessages, setHistoryStatus, setHistoryError, setNextOlderPage })

  const loadOlderMessages = useCallback(async () => {
    if (!routeChatId || nextOlderPage == null || loadingOlder) return
    const el = listRef.current
    const prevScrollHeight = el?.scrollHeight ?? 0

    setLoadingOlder(true)
    const res = await englishAgentService.getChatMessages(routeChatId, {
      page: nextOlderPage,
      pageSize: SIZE_MESSAGES,
    })

    if (res.state) {
      const older = [...res.data.messages]
      setMessages((prev) => [...prev, ...older])
      setNextOlderPage(res.data.hasNext ? nextOlderPage + 1 : null)
      requestAnimationFrame(() => {
        const box = listRef.current
        if (box) {
          box.scrollTop += box.scrollHeight - prevScrollHeight
        }
      })
    }

    setLoadingOlder(false)
  }, [routeChatId, nextOlderPage, loadingOlder])

  const scrollToBottom = useCallback(() => {
    const box = listRef.current
    if (box) box.scrollTop = box.scrollHeight
  }, [])

  const sendUserMessage = useCallback(
    async (text: string) => {
      const t = text.trim()
      if (!t) {
        return { ok: false as const, error: 'Mensaje vacío.' }
      }
      if (sending) {
        return {
          ok: false as const,
          error: 'Espera a que termine el envío anterior.',
        }
      }

      setSendError(null)
      const userLine: EnglishAgentChatMessagePublic = {
        id: createIdTemp(),
        sender: 'user',
        content: t,
        sentAt: nowUtcIso(),
      }
      setMessages((prev) => [...prev, userLine])
      setSending(true)
      requestAnimationFrame(scrollToBottom)

      const res = await englishAgentService.sendChat({
        chatId,
        message: t,
      })

      if (res.state) {
        const created = res.data.chat
        if (created?.chatId) {
          addOrUpdateChat(created)
          if (!routeChatId) {
            skipNextResetForChatIdRef.current = created.chatId
            navigate(`/dashboard/chat/${created.chatId}`, { replace: true })
          }
        }
        setMessages((prev) => [
          ...prev,
          {
            id: res.data.id,
            sender: res.data.sender,
            content: res.data.content,
            sentAt: res.data.sentAt,
          },
        ])
        setSending(false)
        requestAnimationFrame(scrollToBottom)
        return { ok: true as const, reply: res.data.content }
      }

      const err =
        res.error ??
        'No se pudo enviar el mensaje. Comprueba la configuración del agente o inténtalo de nuevo.'
      setSendError(err)
      setSending(false)
      requestAnimationFrame(scrollToBottom)
      return { ok: false as const, error: err }
    },
    [
      sending,
      chatId,
      addOrUpdateChat,
      routeChatId,
      navigate,
      scrollToBottom,
    ],
  )

  const sendAudioBlob = useCallback(
    async (blob: Blob) => {
      if (sending) {
        return {
          ok: false as const,
          error: 'Espera a que termine el envío anterior.',
        }
      }

      setSendError(null)
      setSending(true)

      const res = await englishAgentService.sendChatForm({
        audio: blob,
        fileName: fileNameForAudioBlob(blob),
        chatId: chatId ?? undefined,
        includeAgentAudio: true,
      })

      if (!res.state) {
        const err =
          res.error ??
          'No se pudo enviar el audio. Comprueba la configuración del agente o inténtalo de nuevo.'
        setSendError(err)
        setSending(false)
        return { ok: false as const, error: err }
      }

      const created = res.data.chat
      if (created?.chatId) {
        addOrUpdateChat(created)
        if (!routeChatId) {
          skipNextResetForChatIdRef.current = created.chatId
          navigate(`/dashboard/chat/${created.chatId}`, { replace: true })
        }
      }

      const targetChatId = created?.chatId ?? routeChatId ?? chatId
      if (targetChatId) {
        const sync = await englishAgentService.getChatMessages(targetChatId, {
          page: 1,
          pageSize: SIZE_MESSAGES,
        })
        if (sync.state) {
          setMessages(sortMessagesOldestFirst(sync.data.messages))
          setNextOlderPage(sync.data.hasNext ? 2 : null)
          setHistoryError(null)
          setHistoryStatus('loaded')
        } else {
          setMessages((prev) => [
            ...prev,
            {
              id: res.data.id,
              sender: res.data.sender,
              content: res.data.content,
              sentAt: res.data.sentAt,
            },
          ])
        }
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: res.data.id,
            sender: res.data.sender,
            content: res.data.content,
            sentAt: res.data.sentAt,
          },
        ])
      }

      setSending(false)
      requestAnimationFrame(scrollToBottom)

      return {
        ok: true as const,
        reply: res.data.content,
        contentAudioBase64: res.data.contentAudioBase64 ?? undefined,
        contentAudioMimeType: res.data.contentAudioMimeType ?? undefined,
      }
    },
    [
      sending,
      chatId,
      routeChatId,
      addOrUpdateChat,
      navigate,
      scrollToBottom,
    ],
  )

  const { phase: voicePhase, sessionError: voiceSessionError, finishSpeaking } =
    useVoiceChatSession({
      active: voiceMode && voiceSupported,
      sendAudioBlob,
    })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const text = input.trim()
    if (!text || sending || voiceMode) return

    setInput('')
    await sendUserMessage(text)
  }

  const toggleVoiceMode = () => {
    if (!voiceSupported) return
    setSendError(null)
    setVoiceMode((v) => !v)
  }

  const isNewConversation = !chatId
  const showEmptyNewChatHint =
    isNewConversation && messages.length === 0 && !sending

  const showHistoryLoading =
    Boolean(routeChatId) && historyStatus === 'loading' && messages.length === 0

  const showHistoryError = Boolean(routeChatId) && historyStatus === 'error'

  const showExistingChatEmpty =
    Boolean(routeChatId) &&
    historyStatus === 'loaded' &&
    messages.length === 0 &&
    !sending

  const inputDisabled =
    sending || showHistoryLoading || showHistoryError || voiceMode
  const micDisabled = showHistoryLoading || showHistoryError || !voiceSupported

  const showVoicePanel =
    voiceMode && voiceSupported && !showHistoryLoading && !showHistoryError

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden p-4 md:p-6">
        <div
          ref={listRef}
          className="ea-scroll-invisible min-h-0 flex-1 overflow-y-auto rounded-3xl border border-stone-100 bg-stone-50/80 shadow-inner shadow-stone-100"
        >
          {showVoicePanel ? (
            <VoiceConversationPanel
              phase={voicePhase}
              sessionError={voiceSessionError}
              apiError={sendError}
              onSendRecording={finishSpeaking}
              onExit={() => {
                setVoiceMode(false)
                requestAnimationFrame(scrollToBottom)
              }}
            />
          ) : showEmptyNewChatHint ? (
            <div className="flex min-h-full w-full flex-col items-center justify-center px-6 py-12 text-center">
              <p className="max-w-md text-base font-medium leading-relaxed text-stone-700">
                Da el primer paso: escribe en inglés y empieza a conversar.
              </p>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-stone-500">
                Puedes saludar, proponer un tema o preguntar lo que necesites. El
                agente sigue el nivel y el estilo que configuraste.
              </p>
            </div>
          ) : showHistoryLoading ? (
            <div className="flex min-h-full w-full flex-col items-center justify-center px-6 py-12">
              <p className="text-sm text-stone-500">Cargando mensajes…</p>
            </div>
          ) : showHistoryError ? (
            <div className="flex min-h-full w-full flex-col items-center justify-center gap-3 px-6 py-12 text-center">
              <p className="max-w-md text-sm text-red-600">{historyError}</p>
            </div>
          ) : (
            <div className="flex min-h-full flex-col gap-3 p-4 md:p-5">
              {nextOlderPage != null ? (
                <div className="flex justify-center pb-1">
                  <button
                    type="button"
                    onClick={() => void loadOlderMessages()}
                    disabled={loadingOlder}
                    className="rounded-xl px-3 py-1.5 text-xs font-medium text-wine-700 transition-colors hover:bg-wine-50 disabled:opacity-50"
                  >
                    {loadingOlder ? 'Cargando…' : 'Ver mensajes anteriores'}
                  </button>
                </div>
              ) : null}
              {showExistingChatEmpty ? (
                <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
                  <p className="max-w-md text-sm leading-relaxed text-stone-500">
                    Esta conversación aún no tiene mensajes. Escribe abajo para
                    empezar.
                  </p>
                </div>
              ) : (
                messages.map((m) => {
                  return (
                    <div
                      key={m.id}
                      className={`max-w-[min(100%,42rem)] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                        m.sender === 'user'
                          ? 'ml-auto bg-wine-600 text-white'
                          : 'mr-auto border border-stone-200 bg-white text-stone-800'
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{m.content}</p>
                    </div>
                  )
                })
              )}
              {sending ? (
                <p className="text-xs text-stone-400">
                  El agente está escribiendo…
                </p>
              ) : null}
            </div>
          )}
        </div>
        {sendError && !showVoicePanel ? (
          <p className="shrink-0 text-sm text-red-600" role="alert">
            {sendError}
          </p>
        ) : null}
        <form
          className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-stretch"
          onSubmit={handleSubmit}
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              voiceMode
                ? 'Modo voz activo — usa el micrófono'
                : 'Escribe un mensaje…'
            }
            disabled={inputDisabled}
            maxLength={12000}
            className="min-w-0 flex-1 rounded-2xl border border-stone-200 bg-stone-50/90 px-5 py-3.5 text-sm text-stone-900 outline-none ring-wine-400/20 transition-shadow placeholder:text-stone-400 focus:border-wine-300 focus:bg-white focus:ring-2 disabled:opacity-60"
          />
          <div className="flex shrink-0 gap-2 sm:items-stretch">
            <button
              type="button"
              aria-pressed={voiceMode}
              aria-label={
                voiceMode ? 'Desactivar conversación por voz' : 'Activar conversación por voz'
              }
              title={
                !voiceSupported
                  ? 'Tu navegador no admite grabación de voz (HTTPS y un navegador reciente)'
                  : voiceMode
                    ? 'Salir del modo voz'
                    : 'Modo voz: conversación con micrófono'
              }
              disabled={micDisabled}
              onClick={toggleVoiceMode}
              className={`flex min-h-12 min-w-12 items-center justify-center rounded-2xl border text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                voiceMode
                  ? 'border-wine-600 bg-wine-600 text-white shadow-sm shadow-wine-300/35 hover:bg-wine-500'
                  : 'border-stone-200 bg-white text-wine-700 hover:border-wine-200 hover:bg-wine-50'
              }`}
            >
              <MicIcon className="h-6 w-6" />
            </button>
            <button
              type="submit"
              disabled={
                sending ||
                !input.trim() ||
                showHistoryLoading ||
                showHistoryError ||
                voiceMode
              }
              className="min-h-12 shrink-0 rounded-2xl bg-wine-600 px-6 py-3.5 text-sm font-medium text-white shadow-sm shadow-wine-300/35 transition-colors hover:bg-wine-500 disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
            >
              Enviar
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
