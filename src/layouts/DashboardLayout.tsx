import { NavLink, Outlet } from 'react-router-dom'
import { EnglishAgentSetupModal } from '../components/EnglishAgentSetupModal'
import { SidebarChatsAccordion } from '../components/SidebarChatsAccordion'
import { useAuthStore } from '../store/authStore'
import { useGetConfig } from '../hooks/useGetConfig'
import { useLoadChats } from '../hooks/useLoadChats'
import type { EnglishAgentChatCreated } from '../types/englishAgent.types'

export type DashboardOutletContext = {
  addOrUpdateChat: (chat: EnglishAgentChatCreated) => void
}

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  [
    'rounded-2xl px-3 py-2.5 text-sm font-medium transition-colors',
    isActive
      ? 'bg-wine-100 text-wine-900 shadow-sm shadow-wine-200/40'
      : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900',
  ].join(' ')

export function DashboardLayout() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)

  const { englishAgentChecking, englishAgentHasConfig, markEnglishAgentConfigured } = useGetConfig()
  const { chats, chatsLoadState, chatsError, loadChats, addOrUpdateChat } = useLoadChats()

  return (
    <>
      <div className="box-border flex h-dvh max-h-dvh min-h-0 w-full gap-4 overflow-hidden bg-linear-to-br from-wine-50/70 via-stone-50 to-amber-50/20 p-4 md:p-5">
        <aside className="flex min-h-0 w-62 shrink-0 flex-col overflow-hidden rounded-3xl border border-stone-200/90 bg-white/95 shadow-md shadow-stone-200/50 backdrop-blur-sm">
          <div className="shrink-0 border-b border-stone-100 px-4 py-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-wine-600">
              Vansi
            </p>
            <p className="mt-1.5 truncate text-sm text-stone-600">
              {user?.name ?? user?.email}
            </p>
            {user?.name ? (
              <p className="truncate text-xs text-stone-500">{user?.email}</p>
            ) : null}
          </div>
          <nav className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-hidden p-3">
            <SidebarChatsAccordion chats={chats} chatsLoadState={chatsLoadState} chatsError={chatsError} loadChats={loadChats} />
            <NavLink
              to="/dashboard/historial"
              className={(props) => `${navLinkClass(props)} shrink-0`}
            >
              Historial
            </NavLink>
          </nav>
          <div className="shrink-0 border-t border-stone-100 p-3">
            <button
              type="button"
              onClick={() => logout()}
              className="w-full rounded-2xl px-3 py-2.5 text-left text-sm text-stone-500 transition-colors hover:bg-wine-50 hover:text-wine-800"
            >
              Cerrar sesión
            </button>
          </div>
        </aside>
        <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-3xl border border-stone-200/90 bg-white/95 shadow-md shadow-stone-200/50 backdrop-blur-sm">
          <Outlet context={{ addOrUpdateChat } satisfies DashboardOutletContext} />
        </main>
      </div>

      {englishAgentChecking ? (
        <div
          className="fixed inset-0 z-90 flex items-center justify-center bg-stone-900/40 backdrop-blur-[2px]"
          role="status"
          aria-live="polite"
          aria-busy="true"
        >
          <p className="rounded-2xl border border-stone-200 bg-white/95 px-5 py-3 text-sm text-stone-600 shadow-lg">
            Cargando…
          </p>
        </div>
      ) : null}
      {!englishAgentChecking && !englishAgentHasConfig ? (
        <EnglishAgentSetupModal onConfigured={markEnglishAgentConfigured} />
      ) : null}
    </>
  )
}
