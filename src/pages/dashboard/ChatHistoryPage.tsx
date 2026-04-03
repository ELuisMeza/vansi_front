export function ChatHistoryPage() {
  return (
    <div className="p-6 md:p-8">
      <header className="mb-8 rounded-2xl border border-stone-100 bg-wine-50/40 px-5 py-4">
        <h1 className="text-lg font-semibold text-stone-900">
          Historial de chats
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Lista de conversaciones anteriores. Sustituye por datos reales del API.
        </p>
      </header>
      <ul className="space-y-3">
        <li className="rounded-2xl border border-stone-100 bg-stone-50/80 px-5 py-4 shadow-sm shadow-stone-100">
          <p className="text-sm font-medium text-stone-800">
            Sin conversaciones aún
          </p>
          <p className="mt-1 text-xs text-stone-500">
            Cuando existan chats guardados, aparecerán aquí.
          </p>
        </li>
      </ul>
    </div>
  )
}
