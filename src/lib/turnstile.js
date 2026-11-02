// Loads Cloudflare Turnstile on demand (not at page load) and renders a widget.
const SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
let loading = null

function loadScript() {
  if (window.turnstile) return Promise.resolve(window.turnstile)
  loading ??= new Promise((resolve, reject) => {
    const s = document.createElement('script')
    s.src = SRC
    s.async = true
    s.onload = () => resolve(window.turnstile)
    s.onerror = () => {
      loading = null
      reject(new Error('Turnstile failed to load'))
    }
    document.head.appendChild(s)
  })
  return loading
}

/** Renders into `el`; returns the widget id. `onToken(null)` on expiry/error. */
export async function renderTurnstile(el, siteKey, onToken) {
  const turnstile = await loadScript()
  return turnstile.render(el, {
    sitekey: siteKey,
    size: 'flexible',
    theme: 'light',
    action: 'enquiry',
    callback: (token) => onToken(token),
    'expired-callback': () => onToken(null),
    'error-callback': () => onToken(null),
  })
}

export function resetTurnstile(id) {
  if (window.turnstile && id != null) window.turnstile.reset(id)
}
