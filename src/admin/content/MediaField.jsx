import { useId, useState } from 'react'
import { previewUrl } from '../lib/format'
import { checkFile, LIMITS, uploadMedia } from '../lib/upload'

export default function MediaField({ field, value, folder, onChange }) {
  const id = useId()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const onFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const problem = checkFile(file, field.kind)
    if (problem) return setError(problem)
    setError('')
    setBusy(true)
    try {
      onChange(await uploadMedia(file, field.kind, folder))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="adm-field">
      <span>
        {field.label}
        {field.required && ' *'}
      </span>
      {value &&
        (field.kind === 'image' ? (
          <img className="adm-preview" src={previewUrl(value)} alt="" />
        ) : (
          <video className="adm-preview" src={previewUrl(value)} muted controls preload="metadata" />
        ))}
      <input type="text" aria-label={`${field.label} link`} value={value} onChange={(e) => onChange(e.target.value)} placeholder="Upload a file or paste a link" />
      <label htmlFor={id} className="adm-btn adm-upload">
        {busy ? 'Uploading…' : `Upload ${field.kind}`}
      </label>
      <input id={id} type="file" className="adm-file" accept={Object.keys(LIMITS[field.kind].types).join(',')} onChange={onFile} disabled={busy} />
      <span className="adm-muted">
        Max {LIMITS[field.kind].maxMb} MB · {Object.values(LIMITS[field.kind].types).join(', ').toUpperCase()}
      </span>
      {error && (
        <span className="adm-error" role="alert">
          {error}
        </span>
      )}
    </div>
  )
}
