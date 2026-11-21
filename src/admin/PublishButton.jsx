import { useState } from 'react'
import { demo, supabase } from './supabase'

// Triggers a rebuild so content changes appear on the (fully static) public site.
export default function PublishButton() {
  const [state, setState] = useState({ status: 'idle', message: '' })

  const publish = async () => {
    if (!window.confirm('Publish content changes to the live website? It takes about 1–2 minutes.')) return
    if (demo) return setState({ status: 'done', message: 'Demo mode — nothing was published.' })
    setState({ status: 'busy', message: '' })
    const {
      data: { session },
    } = await supabase.auth.getSession()
    try {
      const res = await fetch('/api/publish', {
        method: 'POST',
        headers: { Authorization: `Bearer ${session?.access_token ?? ''}` },
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(body.error || 'Publish failed')
      setState({ status: 'done', message: 'Publishing — live in ~2 minutes.' })
    } catch (err) {
      setState({ status: 'error', message: err.message })
    }
  }

  return (
    <span className="adm-publish">
      <button className="adm-btn adm-btn--primary" onClick={publish} disabled={state.status === 'busy'}>
        {state.status === 'busy' ? 'Publishing…' : 'Publish'}
      </button>
      {state.message && (
        <span className={state.status === 'error' ? 'adm-error' : 'adm-muted'} role="status">
          {state.message}
        </span>
      )}
    </span>
  )
}
