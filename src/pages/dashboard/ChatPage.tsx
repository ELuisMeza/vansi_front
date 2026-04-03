export function ChatPage() {
  return (
    <div className="flex h-full min-h-[min(100vh,100dvh)] flex-col">
      <header className="border-b border-stone-100 bg-wine-50/30 px-6 py-5">
        <h1 className="text-lg font-semibold text-stone-900">Chat</h1>
        <p className="text-sm text-stone-600">
          Conversación activa. Conecta aquí tu integración con el backend.
        </p>
      </header>
      <div className="flex flex-1 flex-col justify-end gap-4 p-6">
        <div className="mb-1 max-h-[50vh] overflow-y-auto rounded-3xl border border-stone-100 bg-stone-50/80 p-5 shadow-inner shadow-stone-100">
          <p className="text-sm text-stone-500">
            Aún no hay mensajes. Escribe abajo para comenzar.
          </p>
        </div>
        <form
          className="flex gap-3"
          onSubmit={(e) => {
            e.preventDefault()
          }}
        >
          <input
            type="text"
            placeholder="Escribe un mensaje…"
            className="min-w-0 flex-1 rounded-2xl border border-stone-200 bg-stone-50/90 px-5 py-3.5 text-sm text-stone-900 outline-none ring-wine-400/20 transition-shadow placeholder:text-stone-400 focus:border-wine-300 focus:bg-white focus:ring-2"
          />
          <button
            type="submit"
            className="shrink-0 rounded-2xl bg-wine-600 px-6 py-3.5 text-sm font-medium text-white shadow-sm shadow-wine-300/35 transition-colors hover:bg-wine-500"
          >
            Enviar
          </button>
        </form>
      </div>
    </div>
  )
}
