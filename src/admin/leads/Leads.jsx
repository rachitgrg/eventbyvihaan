import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { supabase } from '../supabase'
import { downloadCsv, toCsv } from '../lib/csv'
import { fmtDate, fmtDateTime, STATUSES, waLink } from '../lib/format'
import LeadDrawer from './LeadDrawer'

const POLL_MS = 60_000
const EMPTY_FILTERS = { status: '', eventType: '', from: '', to: '', q: '' }

const CSV_COLUMNS = [
  ['created_at', 'Received'],
  ['status', 'Status'],
  ['name', 'Name'],
  ['phone', 'Phone'],
  ['email', 'Email'],
  ['event_type', 'Event'],
  ['event_date', 'Event date'],
  ['city', 'City'],
  ['guests', 'Guests'],
  ['budget', 'Budget'],
  ['message', 'Message'],
  ['notes', 'Notes'],
  ['follow_up_at', 'Follow up'],
].map(([key, label]) => ({ key, label }))

const wide = window.matchMedia('(min-width: 900px)')
const subscribeWide = (cb) => {
  wide.addEventListener('change', cb)
  return () => wide.removeEventListener('change', cb)
}

function Contact({ lead }) {
  return (
    <span className="adm-actions">
      <a className="adm-chip" href={`tel:${lead.phone}`} onClick={(e) => e.stopPropagation()}>
        Call
      </a>
      <a className="adm-chip" href={waLink(lead.phone)} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
        WhatsApp
      </a>
      {lead.email && (
        <a className="adm-chip" href={`mailto:${lead.email}`} onClick={(e) => e.stopPropagation()}>
          Email
        </a>
      )}
    </span>
  )
}

export default function Leads({ onNewCount }) {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [selectedId, setSelectedId] = useState(null)
  const isWide = useSyncExternalStore(subscribeWide, () => wide.matches)

  const load = useCallback(async () => {
    try {
      const { data, error: loadError } = await supabase
        .from('inquiries')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(1000)
      if (loadError) return setError('Could not load leads. Your session may have expired — try signing in again.')
      setError('')
      setRows(data)
      onNewCount(data.filter((r) => r.status === 'new').length)
    } catch {
      setError('Could not load leads. Please check your connection.')
    } finally {
      setLoading(false)
    }
  }, [onNewCount])

  useEffect(() => {
    queueMicrotask(load)
    const timer = setInterval(() => document.visibilityState === 'visible' && load(), POLL_MS)
    return () => clearInterval(timer)
  }, [load])

  const eventTypes = useMemo(() => [...new Set(rows.map((r) => r.event_type))].sort(), [rows])

  const filtered = useMemo(() => {
    const q = filters.q.trim().toLowerCase()
    const from = filters.from ? new Date(`${filters.from}T00:00:00`) : null
    const to = filters.to ? new Date(`${filters.to}T23:59:59`) : null
    return rows.filter((r) => {
      if (filters.status && r.status !== filters.status) return false
      if (filters.eventType && r.event_type !== filters.eventType) return false
      const created = new Date(r.created_at)
      if (from && created < from) return false
      if (to && created > to) return false
      if (q && ![r.name, r.phone, r.email, r.city, r.message, r.notes].some((v) => v?.toLowerCase().includes(q))) return false
      return true
    })
  }, [rows, filters])

  const set = (key) => (e) => setFilters({ ...filters, [key]: e.target.value })
  const selected = rows.find((r) => r.id === selectedId) ?? null

  const exportCsv = () => downloadCsv(`leads-${new Date().toISOString().slice(0, 10)}.csv`, toCsv(filtered, CSV_COLUMNS))

  return (
    <section aria-labelledby="leads-title">
      <div className="adm-toolbar">
        <h1 id="leads-title">Leads</h1>
        <button className="adm-btn" onClick={load}>
          Refresh
        </button>
        <button className="adm-btn" onClick={exportCsv} disabled={!filtered.length}>
          Export CSV
        </button>
      </div>

      <div className="adm-filters">
        <input type="search" placeholder="Search name, phone, email, city…" aria-label="Search leads" value={filters.q} onChange={set('q')} />
        <select aria-label="Status" value={filters.status} onChange={set('status')}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select aria-label="Event type" value={filters.eventType} onChange={set('eventType')}>
          <option value="">All events</option>
          {eventTypes.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <label className="adm-inline">
          From <input type="date" value={filters.from} onChange={set('from')} />
        </label>
        <label className="adm-inline">
          To <input type="date" value={filters.to} onChange={set('to')} />
        </label>
        {JSON.stringify(filters) !== JSON.stringify(EMPTY_FILTERS) && (
          <button className="adm-link" onClick={() => setFilters(EMPTY_FILTERS)}>
            Clear
          </button>
        )}
      </div>

      {error && (
        <p className="adm-error" role="alert">
          {error}
        </p>
      )}
      {loading ? (
        <p>Loading…</p>
      ) : !filtered.length ? (
        <p className="adm-muted">No leads match.</p>
      ) : isWide ? (
        <table className="adm-table">
          <thead>
            <tr>
              <th>Received</th>
              <th>Name</th>
              <th>Event</th>
              <th>Event date</th>
              <th>City</th>
              <th>Status</th>
              <th>Follow up</th>
              <th>Contact</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.id} className={r.status === 'new' ? 'is-new' : ''}>
                <td>{fmtDateTime(r.created_at)}</td>
                <td>
                  <button className="adm-link" onClick={() => setSelectedId(r.id)}>
                    {r.name}
                  </button>
                </td>
                <td>{r.event_type}</td>
                <td>{fmtDate(r.event_date)}</td>
                <td>{r.city || '—'}</td>
                <td>
                  <span className={`adm-status adm-status--${r.status}`}>{r.status}</span>
                </td>
                <td>{fmtDateTime(r.follow_up_at)}</td>
                <td>
                  <Contact lead={r} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <ul className="adm-cards">
          {filtered.map((r) => (
            <li key={r.id} className={`adm-card ${r.status === 'new' ? 'is-new' : ''}`}>
              <button className="adm-card__open" onClick={() => setSelectedId(r.id)}>
                <span className="adm-card__top">
                  <strong>{r.name}</strong>
                  <span className={`adm-status adm-status--${r.status}`}>{r.status}</span>
                </span>
                <span className="adm-muted">
                  {r.event_type} · {fmtDate(r.event_date)} {r.city ? `· ${r.city}` : ''}
                </span>
                <span className="adm-muted">Received {fmtDateTime(r.created_at)}</span>
              </button>
              <Contact lead={r} />
            </li>
          ))}
        </ul>
      )}
      <p className="adm-muted">
        Showing {filtered.length} of {rows.length}
      </p>

      {selected && (
        <LeadDrawer
          lead={selected}
          onClose={() => setSelectedId(null)}
          onSaved={(updated) => {
            const next = rows.map((r) => (r.id === updated.id ? updated : r))
            setRows(next)
            onNewCount(next.filter((r) => r.status === 'new').length)
          }}
          onDeleted={(id) => {
            const next = rows.filter((r) => r.id !== id)
            setRows(next)
            onNewCount(next.filter((r) => r.status === 'new').length)
            setSelectedId(null)
          }}
        />
      )}
    </section>
  )
}
