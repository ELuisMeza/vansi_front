import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import type {
  EnglishAgentChatCreated,
  EnglishAgentChatMessagePublic,
} from '../types/englishAgent.types'

dayjs.extend(utc)

/** Comparación estable: más reciente primero. Fechas inválidas al final. */
function compareIsoDesc(isoA: string, isoB: string): number {
  const da = dayjs.utc(isoA)
  const db = dayjs.utc(isoB)
  const va = da.isValid()
  const vb = db.isValid()
  if (!va && !vb) return 0
  if (!va) return 1
  if (!vb) return -1
  return db.valueOf() - da.valueOf()
}

/** Comparación estable: más antiguo primero (transcript chat). Inválidas al final. */
function compareIsoAsc(isoA: string, isoB: string): number {
  const da = dayjs.utc(isoA)
  const db = dayjs.utc(isoB)
  const va = da.isValid()
  const vb = db.isValid()
  if (!va && !vb) return 0
  if (!va) return 1
  if (!vb) return -1
  return da.valueOf() - db.valueOf()
}

export function sortChatsNewestFirst(chats: EnglishAgentChatCreated[]) {
  return [...chats].sort((a, b) => {
    const c = compareIsoDesc(a.createdAt, b.createdAt)
    if (c !== 0) return c
    return b.chatId.localeCompare(a.chatId)
  })
}

/** Inserta o reemplaza por `chatId` y conserva el `createdAt` más reciente si había duplicado. */
export function upsertChatSorted(
  prev: EnglishAgentChatCreated[],
  chat: EnglishAgentChatCreated,
): EnglishAgentChatCreated[] {
  const existing = prev.find((c) => c.chatId === chat.chatId)
  const winner =
    existing && compareIsoDesc(existing.createdAt, chat.createdAt) < 0
      ? existing
      : chat
  return sortChatsNewestFirst([
    winner,
    ...prev.filter((c) => c.chatId !== winner.chatId),
  ])
}

/** Orden de burbujas: antiguo arriba, reciente abajo (mismo criterio que antes con `new Date`). */
export function sortMessagesOldestFirst(
  messages: EnglishAgentChatMessagePublic[],
) {
  return [...messages].sort((a, b) => {
    const c = compareIsoAsc(a.sentAt, b.sentAt)
    if (c !== 0) return c
    return a.id.localeCompare(b.id)
  })
}
