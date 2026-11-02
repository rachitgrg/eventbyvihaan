import { createRoot } from 'react-dom/client'
import { PAGES } from './registry'

export function mount(root, page) {
  const Page = PAGES[page]
  createRoot(root).render(<Page />)
}
