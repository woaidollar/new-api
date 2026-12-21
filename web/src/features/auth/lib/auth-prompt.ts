let pending: { redirect?: string } | undefined

export function openAuthDialog(redirect?: string) {
  if (typeof window === 'undefined') return
  pending = { redirect }
  window.dispatchEvent(new CustomEvent('open-auth-dialog', { detail: redirect }))
}

export function takeAuthPrompt() {
  const prompt = pending
  pending = undefined
  return prompt
}

// Keep the current public page when a client-side navigation requires login.
export function requestRouteLogin(target: string, preload = false) {
  const current = window.location.pathname + window.location.search + window.location.hash
  const fallback = window.location.pathname === target.split(/[?#]/)[0] ? '/' : current
  if (!preload) setTimeout(() => openAuthDialog(target), 0)
  return fallback
}
