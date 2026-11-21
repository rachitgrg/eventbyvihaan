// DEMO MODE — local preview only (`npm run dev` with no Supabase keys).
// A tiny in-memory stand-in for the parts of supabase-js the admin uses, filled
// with FAKE sample leads. supabase.js only references it behind
// `import.meta.env.DEV`, so production builds drop this file entirely.
// Data resets when the page reloads. Nothing is sent anywhere.
import services from '../content/services.json'
import gallery from '../content/gallery.json'
import testimonials from '../content/testimonials.json'
import localSite from '../content/site.json'

const uuid = () => crypto.randomUUID()
const stamp = () => ({ id: uuid(), created_at: new Date().toISOString(), updated_at: new Date().toISOString() })

// Filled by seed() when the demo client is created, so nothing runs at import time
// and production builds can drop this whole file.
let db
let activityId

function seed() {
  const now = Date.now()
  const DAY = 86400000
  const ago = (days, hours = 0) => new Date(now - days * DAY - hours * 3600000).toISOString()
  const ahead = (days) => new Date(now + days * DAY).toISOString()
  const dateAhead = (days) => new Date(now + days * DAY).toISOString().slice(0, 10)

  const lead = (o) => ({
    id: uuid(),
    updated_at: o.created_at,
    status: 'new',
    notes: null,
    follow_up_at: null,
    source: 'website',
    consent_at: o.created_at,
    ip_hash: '0'.repeat(64),
    user_agent: 'Demo',
    city: null,
    guests: null,
    budget: null,
    message: null,
    event_date: null,
    ...o,
  })

  // All names, numbers and emails below are made up.
  const inquiries = [
    lead({ created_at: ago(0, 2), name: 'Priya Sharma (demo)', phone: '+91 98100 00001', email: 'priya.demo@example.com', event_type: 'Wedding', event_date: dateAhead(120), city: 'Delhi', guests: '300–500', budget: '₹25–50 lakh', message: 'Looking for full planning for a 3-day wedding in Chhatarpur. Baraat + sangeet + reception.' }),
    lead({ created_at: ago(0, 9), name: 'Rohan Verma (demo)', phone: '+91 98100 00002', email: 'rohan.demo@example.com', event_type: 'Sangeet', event_date: dateAhead(45), city: 'Gurugram', guests: '150–300', budget: '₹10–25 lakh', message: 'Need stage, sound and choreography for sangeet night.' }),
    lead({ created_at: ago(1, 4), name: 'Neha & Arjun (demo)', phone: '+91 98100 00003', email: 'neha.demo@example.com', event_type: 'Destination wedding', event_date: dateAhead(200), city: 'Udaipur', guests: '150–300', budget: '₹50 lakh+', message: 'Lake-side wedding, would love fireworks at the pheras.' }),
    lead({ created_at: ago(2, 1), name: 'Karan Malhotra (demo)', phone: '+91 98100 00004', email: 'karan.demo@example.com', event_type: 'Wedding', event_date: dateAhead(90), city: 'Noida', guests: '500+', budget: '₹25–50 lakh', status: 'contacted', notes: 'Called — wants a site visit next week.', follow_up_at: ahead(2) }),
    lead({ created_at: ago(4, 6), name: 'Simran Kaur (demo)', phone: '+91 98100 00005', email: 'simran.demo@example.com', event_type: 'Haldi', event_date: dateAhead(30), city: 'Delhi', guests: 'Under 150', budget: 'Under ₹10 lakh', status: 'quoted', notes: 'Sent quote for marigold décor + dhol. Waiting on reply.', follow_up_at: ahead(1) }),
    lead({ created_at: ago(9), name: 'Aditya Jain (demo)', phone: '+91 98100 00006', email: 'aditya.demo@example.com', event_type: 'Wedding', event_date: dateAhead(60), city: 'Jaipur', guests: '300–500', budget: '₹25–50 lakh', status: 'booked', notes: 'Advance received. Venue: Rambagh.' }),
    lead({ created_at: ago(15), name: 'Meera Gupta (demo)', phone: '+91 98100 00007', email: 'meera.demo@example.com', event_type: 'Engagement', event_date: dateAhead(20), city: 'Faridabad', guests: 'Under 150', budget: 'Under ₹10 lakh', status: 'lost', notes: 'Went with a cheaper vendor.' }),
    lead({ created_at: ago(21), name: 'Vikram Singh (demo)', phone: '+91 98100 00008', email: 'vikram.demo@example.com', event_type: 'Reception', event_date: dateAhead(15), city: 'Delhi', guests: '150–300', budget: '₹10–25 lakh', status: 'booked' }),
  ]

  activityId = 1
  const lead_activity = inquiries.flatMap((l) => {
    const rows = [{ id: activityId++, inquiry_id: l.id, created_at: l.created_at, kind: 'created', detail: { source: 'website' } }]
    if (l.status !== 'new') rows.push({ id: activityId++, inquiry_id: l.id, created_at: l.updated_at, kind: 'status', detail: { from: 'new', to: l.status } })
    if (l.notes) rows.push({ id: activityId++, inquiry_id: l.id, created_at: l.updated_at, kind: 'note', detail: { notes: l.notes } })
    return rows
  })

  const { _TODO, ...siteValue } = localSite // eslint-disable-line no-unused-vars

  db = {
    inquiries,
    lead_activity,
    services: services.map((s, i) => ({ ...stamp(), slug: s.id, title: s.title, subtitle: s.subtitle, description: s.description, alt: s.alt, image_url: s.image, video_url: s.video, published: true, sort_order: i * 10 })),
    gallery_items: gallery.map((g, i) => ({ ...stamp(), slug: g.id, alt: g.alt, image_url: g.image, video_url: g.video, published: true, sort_order: i * 10 })),
    testimonials: (testimonials.items ?? []).map((t, i) => ({ ...stamp(), name: t.name, event: t.event, text: t.text, rating: t.rating ?? 5, consent_note: null, published: false, sort_order: i * 10 })),
    site_settings: [{ key: 'site', value: siteValue, updated_at: new Date().toISOString() }],
    admin_users: [{ user_id: 'demo-user' }],
  }
}

// Mirrors the database trigger that writes lead history.
function logActivity(before, after) {
  const add = (kind, detail) => db.lead_activity.push({ id: activityId++, inquiry_id: after.id, created_at: new Date().toISOString(), kind, detail })
  if (before.status !== after.status) add('status', { from: before.status, to: after.status })
  if ((before.notes ?? null) !== (after.notes ?? null)) add('note', { notes: (after.notes ?? '').slice(0, 500) })
  if ((before.follow_up_at ?? null) !== (after.follow_up_at ?? null)) add('follow_up', { at: after.follow_up_at })
}

class Query {
  constructor(table) {
    this.table = table
    this.op = 'select'
    this.filters = []
    this.orders = []
    this.max = Infinity
    this.mode = 'many'
  }
  select() {
    return this // also used after insert/update to return rows, which run() always does
  }
  insert(payload) {
    this.op = 'insert'
    this.payload = payload
    return this
  }
  update(payload) {
    this.op = 'update'
    this.payload = payload
    return this
  }
  upsert(payload) {
    this.op = 'upsert'
    this.payload = payload
    return this
  }
  delete() {
    this.op = 'delete'
    return this
  }
  eq(col, val) {
    this.filters.push((r) => r[col] === val)
    return this
  }
  order(col, { ascending = true } = {}) {
    this.orders.push([col, ascending])
    return this
  }
  limit(n) {
    this.max = n
    return this
  }
  single() {
    this.mode = 'single'
    return this
  }
  maybeSingle() {
    this.mode = 'maybe'
    return this
  }
  run() {
    const rows = (db[this.table] ??= [])
    const match = (r) => this.filters.every((f) => f(r))
    let out
    switch (this.op) {
      case 'insert': {
        const items = [].concat(this.payload).map((p) => ({ ...stamp(), ...structuredClone(p) }))
        rows.push(...items)
        out = items
        break
      }
      case 'update': {
        out = rows.filter(match).map((r) => {
          const before = { ...r }
          Object.assign(r, structuredClone(this.payload), { updated_at: new Date().toISOString() })
          if (this.table === 'inquiries') logActivity(before, r)
          return r
        })
        break
      }
      case 'upsert': {
        out = [].concat(this.payload).map((p) => {
          const key = this.table === 'site_settings' ? 'key' : 'id'
          const existing = rows.find((r) => r[key] === p[key])
          if (existing) return Object.assign(existing, structuredClone(p), { updated_at: new Date().toISOString() })
          const row = { ...stamp(), ...structuredClone(p) }
          rows.push(row)
          return row
        })
        break
      }
      case 'delete': {
        out = rows.filter(match)
        db[this.table] = rows.filter((r) => !match(r))
        break
      }
      default: {
        out = rows.filter(match)
        for (const [col, asc] of [...this.orders].reverse()) {
          out = [...out].sort((a, b) => (a[col] < b[col] ? -1 : a[col] > b[col] ? 1 : 0) * (asc ? 1 : -1))
        }
        out = out.slice(0, this.max)
      }
    }
    const data = structuredClone(out)
    if (this.mode === 'single') return data.length === 1 ? { data: data[0], error: null } : { data: null, error: { message: 'Not found' } }
    if (this.mode === 'maybe') return { data: data[0] ?? null, error: null }
    return { data, error: null }
  }
  then(resolve, reject) {
    return new Promise((r) => setTimeout(r, 120)).then(() => this.run()).then(resolve, reject)
  }
}

const demoUser = { id: 'demo-user', email: 'demo@example.com' }
let session = null
let listeners
const emit = (event) => listeners.forEach((fn) => fn(event, session))

export function createDemoClient() {
  seed()
  listeners = new Set()
  return {
    demo: true,
    from: (table) => new Query(table),
    auth: {
      getSession: async () => ({ data: { session }, error: null }),
      signInWithPassword: async () => {
        session = { access_token: 'demo', user: demoUser }
        emit('SIGNED_IN')
        return { data: { session }, error: null }
      },
      signOut: async () => {
        session = null
        emit('SIGNED_OUT')
        return { error: null }
      },
      onAuthStateChange: (fn) => {
        listeners.add(fn)
        return { data: { subscription: { unsubscribe: () => listeners.delete(fn) } } }
      },
      // MFA is skipped in the demo: the session is treated as already verified.
      mfa: {
        getAuthenticatorAssuranceLevel: async () => ({ data: { currentLevel: 'aal2', nextLevel: 'aal2' }, error: null }),
        listFactors: async () => ({ data: { all: [] }, error: null }),
      },
    },
    storage: {
      from: () => ({
        upload: async () => ({ error: { message: 'Uploads are disabled in demo mode' } }),
        getPublicUrl: () => ({ data: { publicUrl: '' } }),
      }),
    },
  }
}
