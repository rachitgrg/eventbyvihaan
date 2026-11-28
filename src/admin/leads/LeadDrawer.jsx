import { useEffect, useRef, useState } from 'react'
import { supabase } from '../supabase'
import { fmtDate, fmtDateTime, fromLocalInput, STATUSES, toLocalInput, waLink } from '../lib/format'

function describe(a) {
  switch (a.kind) {
    case 'created':
      return 'Enquiry received'
    case 'status':
      return `Status: ${a.detail.from} → ${a.detail.to}`
    case 'note':
      return 'Notes updated'
    case 'follow_up':
      return a.detail.at ? `Follow-up set for ${fmtDateTime(a.detail.at)}` : 'Follow-up cleared'
    default:
      return a.kind
  }
}

// Native <dialog>: focus trap, Escape to close and inert background for free.
export default function LeadDrawer({ lead, onClose, onSaved, onDeleted }) {
  const dialogRef = useRef(null)
  const [status, setStatus] = useState(lead.status)
  const [notes, setNotes] = useState(lead.notes ?? '')
  const [followUp, setFollowUp] = useState(toLocalInput(lead.follow_up_at))
  const [activity, setActivity] = useState([])
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    dialogRef.current?.showModal()
  }, [])

  useEffect(() => {
    let cancelled = false
    supabase
      .from('lead_activity')
      .select('id, created_at, kind, detail')
      .eq('inquiry_id', lead.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => !cancelled && setActivity(data ?? []))
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [lead.id, lead.updated_at])

  const save = async (e) => {
    e.preventDefault()
    setSaving(true)
    setMessage('')
    try {
      const { data, error } = await supabase
        .from('inquiries')
        .update({ status, notes: notes || null, follow_up_at: fromLocalInput(followUp) })
        .eq('id', lead.id)
        .select()
        .single()
      if (error) return setMessage('Could not save. Please try again.')
      setMessage('Saved')
      onSaved(data)
    } catch {
      setMessage('Could not save. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const remove = async () => {
    if (!window.confirm(`Delete enquiry from “${lead.name}”? This cannot be undone.`)) return
    setDeleting(true)
    setMessage('')
    try {
      const { error } = await supabase.from('inquiries').delete().eq('id', lead.id)
      if (error) return setMessage('Could not delete. Please try again.')
      onDeleted?.(lead.id)
    } catch {
      setMessage('Could not delete. Please try again.')
    } finally {
      setDeleting(false)
    }
  }

  const details = [
    ['Phone', lead.phone],
    ['Email', lead.email],
    ['Event', lead.event_type],
    ['Event date', fmtDate(lead.event_date)],
    ['City / venue', lead.city],
    ['Guests', lead.guests],
    ['Budget', lead.budget],
    ['Received', fmtDateTime(lead.created_at)],
  ].filter(([, v]) => v)

  return (
    <dialog ref={dialogRef} className="adm-drawer" onClose={onClose} aria-labelledby="lead-title">
      <div className="adm-drawer__head">
        <h2 id="lead-title">{lead.name}</h2>
        <button className="adm-btn" onClick={() => dialogRef.current.close()} aria-label="Close">
          ✕
        </button>
      </div>

      <div className="adm-actions adm-actions--big">
        <a className="adm-btn adm-btn--primary" href={`tel:${lead.phone}`}>
          Call
        </a>
        <a className="adm-btn" href={waLink(lead.phone)} target="_blank" rel="noopener noreferrer">
          WhatsApp
        </a>
        {lead.email && (
          <a className="adm-btn" href={`mailto:${lead.email}`}>
            Email
          </a>
        )}
      </div>

      <dl className="adm-details">
        {details.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      {lead.message && (
        <blockquote className="adm-message">
          {/* Rendered as text — React escapes it */}
          {lead.message}
        </blockquote>
      )}

      <form onSubmit={save} className="adm-form">
        <label className="adm-field">
          <span>Status</span>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className="adm-field">
          <span>Follow up</span>
          <input type="datetime-local" value={followUp} onChange={(e) => setFollowUp(e.target.value)} />
        </label>
        <label className="adm-field">
          <span>Notes (private)</span>
          <textarea rows="5" maxLength={10000} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </label>
        <div className="adm-actions">
          <button className="adm-btn adm-btn--primary" disabled={saving || deleting}>
            {saving ? 'Saving…' : 'Save'}
          </button>
          <button type="button" className="adm-btn adm-btn--danger" onClick={remove} disabled={saving || deleting}>
            {deleting ? 'Deleting…' : 'Delete lead'}
          </button>
        </div>
        {message && <span role="status"> {message}</span>}
      </form>

      <h3>Activity</h3>
      <ol className="adm-activity">
        {activity.map((a) => (
          <li key={a.id}>
            <span>{describe(a)}</span>
            <time className="adm-muted">{fmtDateTime(a.created_at)}</time>
          </li>
        ))}
      </ol>
    </dialog>
  )
}
