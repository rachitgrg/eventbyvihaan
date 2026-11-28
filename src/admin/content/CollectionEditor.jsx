import { useCallback, useEffect, useRef, useState } from 'react'
import { safeHttpsUrl, safeMediaRef } from '../../lib/safe-url'
import { previewUrl } from '../lib/format'
import { supabase } from '../supabase'
import MediaField from './MediaField'

function ItemForm({ config, item, onCancel, onSaved }) {
  const dialogRef = useRef(null)
  const [values, setValues] = useState(item)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => dialogRef.current?.showModal(), [])

  const set = (name, value) => setValues((v) => ({ ...v, [name]: value }))

  const save = async (e) => {
    e.preventDefault()
    setError('')
    const payload = {}
    for (const f of config.fields) {
      let v = values[f.name]
      if (f.type === 'number') v = v === '' || v == null ? null : Number(v)
      if (f.type === 'checkbox') v = Boolean(v)
      if (f.type === 'media') {
        v = v ? safeMediaRef(v) : null
        if (values[f.name] && !v) return setError(`${f.label}: unsupported link.`)
      }
      if (f.type === 'url') {
        v = v ? safeHttpsUrl(v) : null
        if (String(values[f.name] ?? '').trim() && !v) return setError(`${f.label}: must start with https://`)
      }
      if (typeof v === 'string') v = v.trim() || null
      payload[f.name] = v
    }
    setSaving(true)
    const query = item.id
      ? supabase.from(config.table).update(payload).eq('id', item.id)
      : supabase.from(config.table).insert(payload)
    const { error: saveError } = await query
    setSaving(false)
    if (saveError) {
      return setError(saveError.code === '23505' ? 'That slug is already used.' : 'Could not save — check the fields and try again.')
    }
    onSaved()
  }

  return (
    <dialog ref={dialogRef} className="adm-drawer" onClose={onCancel} aria-labelledby="item-title">
      <div className="adm-drawer__head">
        <h2 id="item-title">{item.id ? 'Edit' : 'Add'} {config.label.toLowerCase()}</h2>
        <button className="adm-btn" onClick={() => dialogRef.current.close()} aria-label="Close">
          ✕
        </button>
      </div>
      <form className="adm-form" onSubmit={save}>
        {config.fields.map((f) => {
          const value = values[f.name] ?? ''
          if (f.type === 'media') {
            return <MediaField key={f.name} field={f} value={value} folder={config.table} onChange={(v) => set(f.name, v)} />
          }
          if (f.type === 'checkbox') {
            return (
              <label key={f.name} className="adm-check">
                <input type="checkbox" checked={Boolean(values[f.name])} onChange={(e) => set(f.name, e.target.checked)} />
                {f.label}
              </label>
            )
          }
          const Tag = f.type === 'textarea' ? 'textarea' : 'input'
          return (
            <label key={f.name} className="adm-field">
              <span>
                {f.label}
                {f.required && ' *'}
              </span>
              <Tag
                type={f.type === 'textarea' ? undefined : f.type}
                rows={f.type === 'textarea' ? 4 : undefined}
                required={f.required}
                maxLength={f.maxLength}
                min={f.min}
                max={f.max}
                pattern={f.pattern}
                value={value}
                onChange={(e) => set(f.name, e.target.value)}
              />
            </label>
          )
        })}
        {error && (
          <p className="adm-error" role="alert">
            {error}
          </p>
        )}
        <button className="adm-btn adm-btn--primary" disabled={saving}>
          {saving ? 'Saving…' : 'Save'}
        </button>
      </form>
    </dialog>
  )
}

export default function CollectionEditor({ config }) {
  const [rows, setRows] = useState([])
  const [editing, setEditing] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      const { data, error: loadError } = await supabase
        .from(config.table)
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true })
      if (loadError) return setError('Could not load items.')
      setError('')
      setRows(data)
    } catch {
      setError('Could not load items.')
    }
  }, [config.table])

  useEffect(() => {
    queueMicrotask(load)
  }, [load])

  const remove = async (row) => {
    if (!window.confirm(`Delete “${config.title(row)}”? This cannot be undone.`)) return
    try {
      const { error: deleteError } = await supabase.from(config.table).delete().eq('id', row.id)
      if (deleteError) return setError('Could not delete.')
      load()
    } catch {
      setError('Could not delete.')
    }
  }

  return (
    <div>
      <div className="adm-toolbar">
        <button className="adm-btn adm-btn--primary" onClick={() => setEditing({ ...config.defaults })}>
          Add {config.label.toLowerCase()}
        </button>
      </div>
      {error && (
        <p className="adm-error" role="alert">
          {error}
        </p>
      )}
      {!rows.length && !error && (
        <p className="adm-muted">
          Nothing here yet — the website is using the built-in content from src/content/*.json until you add items.
        </p>
      )}
      <ul className="adm-items">
        {rows.map((row) => (
          <li key={row.id} className="adm-item">
            {config.image && row.image_url && <img src={previewUrl(row.image_url)} alt="" width="64" height="64" loading="lazy" />}
            <span className="adm-item__text">
              <strong>{config.title(row)}</strong>
              <span className="adm-muted">{config.subtitle(row)}</span>
            </span>
            <span className={`adm-status ${row.published ? 'adm-status--booked' : 'adm-status--lost'}`}>
              {row.published ? 'published' : 'hidden'}
            </span>
            <button className="adm-btn" onClick={() => setEditing(row)}>
              Edit
            </button>
            <button className="adm-btn adm-btn--danger" onClick={() => remove(row)}>
              Delete
            </button>
          </li>
        ))}
      </ul>
      {editing && (
        <ItemForm
          config={config}
          item={editing}
          onCancel={() => setEditing(null)}
          onSaved={() => {
            setEditing(null)
            load()
          }}
        />
      )}
    </div>
  )
}
