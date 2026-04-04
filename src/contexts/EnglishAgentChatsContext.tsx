import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { EnglishAgentChatCreated, LoadStateChats } from '../types/englishAgent.types'
import { englishAgentService } from '../services/englishAgent.service'
import { sortChatsNewestFirst, upsertChatSorted } from '../utils/orderData'


type EnglishAgentChatsContextValue = {
  chats: EnglishAgentChatCreated[]
  chatsLoadState: LoadStateChats
  chatsError: string | null
  loadChats: () => Promise<void>
  addOrUpdateChat: (chat: EnglishAgentChatCreated) => void
}

const EnglishAgentChatsContext =
  createContext<EnglishAgentChatsContextValue | null>(null)

export function EnglishAgentChatsProvider({ children }: { children: ReactNode }) {
  const [chats, setChats] = useState<EnglishAgentChatCreated[]>([])
  const [chatsLoadState, setChatsLoadState] = useState<LoadStateChats>('idle')
  const [chatsError, setChatsError] = useState<string | null>(null)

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

  const addOrUpdateChat = useCallback((chat: EnglishAgentChatCreated) => {
    setChats((prev) => upsertChatSorted(prev, chat))
  }, [])

  const value = useMemo(
    () => ({
      chats,
      chatsLoadState,
      chatsError,
      loadChats,
      addOrUpdateChat,
    }),
    [chats, chatsLoadState, chatsError, loadChats, addOrUpdateChat],
  )

  return (
    <EnglishAgentChatsContext.Provider value={value}>
      {children}
    </EnglishAgentChatsContext.Provider>
  )
}

export function useEnglishAgentChats() {
  const ctx = useContext(EnglishAgentChatsContext)
  if (!ctx) {
    throw new Error(
      'useEnglishAgentChats debe usarse dentro de EnglishAgentChatsProvider',
    )
  }
  return ctx
}
