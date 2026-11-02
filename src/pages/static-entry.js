// Entry for the static pages (privacy, terms, 404). In production the HTML is
// prerendered and this script tag is removed, so only the CSS ships. In dev the
// root is empty, so the page is rendered client-side for previewing.
import '../index.css'
import './pages.css'

if (import.meta.env.DEV) {
  const root = document.getElementById('root')
  import('./dev-mount.jsx').then(({ mount }) => mount(root, root.dataset.page))
}
