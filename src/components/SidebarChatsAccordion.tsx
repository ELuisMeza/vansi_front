import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { formatDate } from '../utils/formatDate'
import type { EnglishAgentChatCreated, LoadStateChats } from '../types/englishAgent.types'

function isChatRoute(pathname: string) {
  return (
    pathname === '/dashboard/chat' ||
    pathname.startsWith('/dashboard/chat/')
  )
}

interface Props {
  chats: EnglishAgentChatCreated[]
  chatsLoadState: LoadStateChats
  chatsError: string | null
  loadChats: () => void
}

export function SidebarChatsAccordion({ chats, chatsLoadState, chatsError, loadChats }: Props) {
  const [open, setOpen] = useState(true)
  const { pathname } = useLocation()

  const panelId = 'sidebar-chats-panel'
  const triggerId = 'sidebar-chat-accordion-trigger'
  const chatActive = isChatRoute(pathname)

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
      <div className="flex shrink-0 items-stretch gap-2 border-b border-stone-100/90 pb-2">
        <button
          type="button"
          id={triggerId}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((v) => !v)}
          className={[
            'flex min-w-0 flex-1 items-center gap-1.5 rounded-2xl px-3 py-2.5 text-left text-sm font-medium transition-colors',
            chatActive
              ? 'bg-wine-100 text-wine-900 shadow-sm shadow-wine-200/40'
              : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900',
          ].join(' ')}
        >
          <span
            className="inline-block shrink-0 text-stone-400 transition-transform duration-200"
            style={{ transform: open ? 'rotate(90deg)' : 'rotate(0deg)' }}
            aria-hidden
          >
            ›
          </span>
          <span className="truncate">Chat</span>
        </button>
        <Link
          to="/dashboard/chat"
          className="flex shrink-0 items-center justify-center rounded-2xl border border-wine-200/90 bg-wine-50/80 px-3 py-2.5 text-center text-sm font-medium text-wine-800 transition-colors hover:border-wine-300 hover:bg-wine-100/90"
        >
          Nuevo Chat
        </Link>
      </div>
      {open ? (
        <div
          id={panelId}
          role="region"
          aria-labelledby={triggerId}
          className="ea-scroll-invisible mt-2 min-h-0 flex-1 overflow-y-auto pr-0.5"
        >
          {chatsLoadState === 'loading' && chats.length === 0 ? (
            <p className="px-1 py-2 text-xs text-stone-500">Cargando…</p>
          ) : null}
          {chatsLoadState === 'error' ? (
            <div className="space-y-1.5 px-1 py-2">
              <p className="text-xs text-red-600">{chatsError}</p>
              <button
                type="button"
                onClick={() => void loadChats()}
                className="text-xs font-medium text-wine-700 underline"
              >
                Reintentar
              </button>
            </div>
          ) : null}
          {chats.length === 0 &&
          chatsLoadState !== 'loading' &&
          chatsLoadState !== 'error' ? (
            <p className="px-1 py-2 text-xs text-stone-500">
              Sin chats. Usa Nuevo Chat y envía un mensaje.
            </p>
          ) : null}
          <ul className="space-y-0.5 pb-1">
            {chats.map((c) => (
              <li key={c.chatId}>
                <NavLink
                  to={`/dashboard/chat/${c.chatId}`}
                  className={({ isActive }) =>
                    [
                      'block w-full rounded-xl px-2.5 py-2 text-left text-xs transition-colors',
                      isActive
                        ? 'bg-wine-100 font-medium text-wine-950'
                        : 'text-stone-700 hover:bg-stone-100',
                    ].join(' ')
                  }
                >
                  <span className="line-clamp-2">{c.topic}</span>
                  <span className="mt-0.5 block text-[0.65rem] text-stone-500">
                    {formatDate(c.createdAt)}
                  </span>
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  )
}
