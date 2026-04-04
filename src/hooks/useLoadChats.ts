import { useCallback, useEffect, useState } from 'react'
import { englishAgentService } from '../services/englishAgent.service'
import { sortChatsNewestFirst, upsertChatSorted } from '../utils/orderData'
import type { EnglishAgentChatCreated, LoadStateChats } from '../types/englishAgent.types'

export const useLoadChats = () => {
  const [chatsLoadState, setChatsLoadState] = useState<LoadStateChats>('idle')
  const [chatsError, setChatsError] = useState<string | null>(null)
  const [chats, setChats] = useState<EnglishAgentChatCreated[]>([])

  const addOrUpdateChat = useCallback((chat: EnglishAgentChatCreated) => {
    setChats((prev) => upsertChatSorted(prev, chat))
  }, [])

  const loadChats = useCallback(async (signal?: AbortSignal) => {
    setChatsLoadState('loading')
    setChatsError(null)
    const res = await englishAgentService.listChats(signal)
    if (res.state === 'aborted') return
    if (res.state) {
      setChats(sortChatsNewestFirst(res.data))
      setChatsLoadState('idle')
    } else {
      setChatsLoadState('error')
      setChatsError(res.error ?? 'No se pudieron cargar los chats.')
    }
  }, [])

  useEffect(() => {
    const ac = new AbortController()
    void loadChats(ac.signal)
    return () => ac.abort()
  }, [loadChats])

  return { chatsLoadState, chatsError, chats, loadChats, addOrUpdateChat }
}