const COOKIE_PREFIX = 'vansi_has_cfg'
const MAX_AGE_SEC = 60 * 60 * 24 * 7

function cookieName(userId: string) {
  return `${COOKIE_PREFIX}_${encodeURIComponent(userId)}`
}

/** Sin cookie → `null`. Valores guardados: `"true"` | `"false"`. */
export function readEnglishAgentHasConfigCookie(userId: string): boolean | null {
  const prefix = `${cookieName(userId)}=`
  const row = document.cookie.split('; ').find((r) => r.startsWith(prefix))
  if (!row) return null
  const val = row.slice(prefix.length)
  if (val === 'true') return true
  if (val === 'false') return false
  return null
}

export function writeEnglishAgentHasConfigCookie(userId: string, hasConfig: boolean) {
  const v = hasConfig ? 'true' : 'false'
  document.cookie = `${cookieName(userId)}=${v}; Path=/; Max-Age=${MAX_AGE_SEC}; SameSite=Lax`
}

export function clearEnglishAgentHasConfigCookie(userId: string) {
  document.cookie = `${cookieName(userId)}=; Path=/; Max-Age=0; SameSite=Lax`
}
