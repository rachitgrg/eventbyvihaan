import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App.jsx'
import { site } from './content'
import { PAGES } from './pages/registry'

export { site }

/** Landing page markup (hydrated on the client). */
export function render() {
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

/** Static page markup (privacy, terms, 404) — shipped without JS. */
export function renderPage(key) {
  const Page = PAGES[key]
  return renderToString(<Page />)
}
