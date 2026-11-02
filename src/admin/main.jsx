import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './admin.css'

// The dashboard (and supabase-js) load only after this tiny shell starts.
// eslint-disable-next-line react/only-export-components -- entry file, never hot-reloaded as a module
const AdminApp = lazy(() => import('./AdminApp.jsx'))

createRoot(document.getElementById('admin-root')).render(
  <StrictMode>
    <Suspense fallback={<p className="adm-center">Loading…</p>}>
      <AdminApp />
    </Suspense>
  </StrictMode>,
)
