import { lazy, Suspense, useState } from 'react'
import Leads from './leads/Leads'
import PublishButton from './PublishButton'
import { demo } from './supabase'

const Content = lazy(() => import('./content/Content'))

export default function Dashboard({ session, onSignOut }) {
  const [tab, setTab] = useState('leads')
  const [newCount, setNewCount] = useState(0)

  return (
    <div className="adm-shell">
      <header className="adm-header">
        <p className="adm-brand">
          <em>Event</em> By Vihaan <span className="adm-muted">Admin</span>
        </p>
        <nav className="adm-tabs" aria-label="Sections">
          <button className={tab === 'leads' ? 'is-active' : ''} aria-current={tab === 'leads' ? 'page' : undefined} onClick={() => setTab('leads')}>
            Leads
            {newCount > 0 && (
              <span className="adm-badge" aria-label={`${newCount} new`}>
                {newCount}
              </span>
            )}
          </button>
          <button className={tab === 'content' ? 'is-active' : ''} aria-current={tab === 'content' ? 'page' : undefined} onClick={() => setTab('content')}>
            Content
          </button>
        </nav>
        <div className="adm-header__actions">
          <PublishButton />
          <button className="adm-btn" onClick={onSignOut} title={session?.user?.email}>
            Sign out
          </button>
        </div>
      </header>

      <main className="adm-main">
        {demo && (
          <p className="adm-notice" role="note">
            Demo mode: these leads are fake and changes vanish when you reload. Connect Supabase to use real data.
          </p>
        )}
        {/* Leads stays mounted so the badge keeps updating while editing content */}
        <div hidden={tab !== 'leads'}>
          <Leads onNewCount={setNewCount} />
        </div>
        {tab === 'content' && (
          <Suspense fallback={<p>Loading…</p>}>
            <Content />
          </Suspense>
        )}
      </main>
    </div>
  )
}
