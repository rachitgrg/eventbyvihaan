import { useEffect, useState } from 'react'
import localSite from '../../content/site.json'
import { safeHttpsUrl } from '../../lib/safe-url'
import { supabase } from '../supabase'

// Starts from the built-in site.json so nothing is lost the first time it's saved.
const DEFAULTS = localSite

const pad = (list, n, empty) => [...list, ...Array(Math.max(0, n - list.length)).fill(empty)].slice(0, n)

export default function SettingsEditor() {
  const [site, setSite] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    supabase
      .from('site_settings')
      .select('value')
      .eq('key', 'site')
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) return setLoadError('Could not load site settings.')
        const loaded = structuredClone({ ...DEFAULTS, ...(data?.value ?? {}) })
        loaded.contact = { ...DEFAULTS.contact, ...(loaded.contact ?? {}) }
        loaded.address = { ...DEFAULTS.address, ...(loaded.address ?? {}) }
        loaded.socials = { ...DEFAULTS.socials, ...(loaded.socials ?? {}) }
        loaded.contact.phones = pad(Array.isArray(loaded.contact.phones) ? loaded.contact.phones : [], 2, { display: '', tel: '' })
        loaded.stats = pad(Array.isArray(loaded.stats) ? loaded.stats : [], 3, { value: '', label: '' })
        setSite(loaded)
      })
      .catch(() => setLoadError('Could not load site settings.'))
  }, [])

  if (loadError) return <p className="adm-error" role="alert">{loadError}</p>
  if (!site) return <p>Loading…</p>

  // Update a nested path like ['contact', 'email']
  const set = (path) => (e) => {
    const next = structuredClone(site)
    let node = next
    path.slice(0, -1).forEach((k) => (node = node[k]))
    node[path.at(-1)] = e.target.value
    setSite(next)
  }

  const save = async (e) => {
    e.preventDefault()
    setMessage('')
    for (const [name, val] of Object.entries(site.socials)) {
      const urls = Array.isArray(val) ? val.map((item) => item?.url) : [val]
      if (urls.some((u) => u && !safeHttpsUrl(u))) return setMessage(`Every ${name} link must start with https://`)
    }
    const phones = site.contact.phones.filter((p) => p.display?.trim() && p.tel?.trim())
    if (!phones.length) return setMessage('At least one phone number is required.')
    const value = {
      ...site,
      contact: {
        ...site.contact,
        phones,
        whatsapp: site.contact.whatsapp.replace(/\D/g, ''),
      },
      stats: site.stats.filter((s) => s.value && s.label),
      areaServed: (Array.isArray(site.areaServed) ? site.areaServed.join(',') : site.areaServed ?? '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      foundingYear: site.foundingYear ? Number(site.foundingYear) : null,
    }
    setSaving(true)
    try {
      const { error } = await supabase.from('site_settings').upsert({ key: 'site', value })
      setMessage(error ? 'Could not save.' : 'Saved. Press Publish to update the website.')
    } catch {
      setMessage('Could not save.')
    } finally {
      setSaving(false)
    }
  }

  const field = (label, path, props = {}) => {
    const value = path.reduce((n, k) => n?.[k], site) ?? ''
    return (
      <label className="adm-field" key={path.join('.')}>
        <span>{label}</span>
        <input value={value} onChange={set(path)} {...props} />
      </label>
    )
  }

  return (
    <form className="adm-form adm-settings" onSubmit={save}>
      <fieldset>
        <legend>Contact</legend>
        {site.contact.phones.map((_, i) => (
          <div className="adm-pair" key={i}>
            {field(`Phone ${i + 1} (as shown)`, ['contact', 'phones', i, 'display'], { placeholder: '+91 79068 83115' })}
            {field(`Phone ${i + 1} (dialling)`, ['contact', 'phones', i, 'tel'], { placeholder: '+917906883115', pattern: '\\+?[0-9]{10,15}' })}
          </div>
        ))}
        {field('WhatsApp number (with country code)', ['contact', 'whatsapp'], { required: true, pattern: '[0-9 +]{10,16}' })}
        {field('WhatsApp pre-filled message', ['contact', 'whatsappMessage'], { maxLength: 300 })}
        {field('Email', ['contact', 'email'], { type: 'email', required: true })}
      </fieldset>

      <fieldset>
        <legend>Address</legend>
        {field('Street', ['address', 'street'])}
        <div className="adm-pair">
          {field('City', ['address', 'locality'], { required: true })}
          {field('State', ['address', 'region'])}
        </div>
        <div className="adm-pair">
          {field('PIN code', ['address', 'postalCode'], { pattern: '[0-9]{6}' })}
          {field('Shown on site as', ['address', 'display'])}
        </div>
        <label className="adm-field">
          <span>Areas served (comma-separated)</span>
          <input
            value={Array.isArray(site.areaServed) ? site.areaServed.join(', ') : site.areaServed}
            onChange={(e) => setSite({ ...site, areaServed: e.target.value })}
          />
        </label>
      </fieldset>

      <fieldset>
        <legend>Social profiles (https:// links; leave empty to hide)</legend>
        {Array.isArray(site.socials.instagram)
          ? site.socials.instagram.map((item, i) =>
              field(`Instagram ${i + 1}${item.handle ? ` (@${item.handle})` : ''}`, ['socials', 'instagram', i, 'url'], { type: 'url' }),
            )
          : field('Instagram', ['socials', 'instagram'], { type: 'url' })}
        {field('Facebook', ['socials', 'facebook'], { type: 'url' })}
        {field('YouTube', ['socials', 'youtube'], { type: 'url' })}
      </fieldset>

      <fieldset>
        <legend>About section numbers</legend>
        {site.stats.map((_, i) => (
          <div className="adm-pair" key={i}>
            {field('Number', ['stats', i, 'value'], { placeholder: '500+' })}
            {field('Label', ['stats', i, 'label'], { placeholder: 'Events curated' })}
          </div>
        ))}
        {field('Founding year', ['foundingYear'], { type: 'number', min: 1950, max: 2100 })}
      </fieldset>

      <button className="adm-btn adm-btn--primary" disabled={saving}>
        {saving ? 'Saving…' : 'Save settings'}
      </button>
      {message && <p role="status">{message}</p>}
    </form>
  )
}
