import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App.jsx'
import { faq, services, site } from './content'

export { site, services, faq }

export function render() {
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
