import { useEffect } from 'react'
import { englishAgentService } from '../services/englishAgent.service'
import { SIZE_MESSAGES, type EnglishAgentChatMessagePublic } from '../types/englishAgent.types'
import { sortMessagesOldestFirst } from '../utils/orderData'

interface Params {
  chatId: string
  setMessages: (messages: EnglishAgentChatMessagePublic[]) => void
  setHistoryStatus: (status: 'idle' | 'loading' | 'loaded' | 'error') => void
  setHistoryError: (error: string | null) => void
  setNextOlderPage: (page: number | null) => void
}

export const useGetMessages = ({
  chatId,
  setMessages,
  setHistoryStatus,
  setHistoryError,
  setNextOlderPage,
}: Params) => {
  useEffect(() => {
    if (!chatId) {
      setHistoryStatus('idle')
      setHistoryError(null)
      setNextOlderPage(null)
      return
    }

    let cancelled = false
    setHistoryStatus('loading')
    setHistoryError(null)

    void (async () => {
      const res = await englishAgentService.getChatMessages(chatId, {
        page: 1,
        pageSize: SIZE_MESSAGES,
      })
      if (cancelled) return

      if (res.state) {
        const orderedMessages = sortMessagesOldestFirst(res.data.messages)
        setMessages(orderedMessages)
        setNextOlderPage(res.data.hasNext ? 2 : null)
        setHistoryStatus('loaded')
      } else {
        setHistoryError(
          res.error ?? 'No se pudieron cargar los mensajes de esta conversación.',
        )
        setHistoryStatus('error')
      }
    })()

    return () => {
      cancelled = true
    }
  }, [chatId])
}
