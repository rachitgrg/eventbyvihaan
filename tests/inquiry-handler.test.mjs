// Drives api/inquiry.js end to end with fetch mocked for Turnstile, Supabase REST and Resend.
import assert from 'node:assert/strict'
import { afterEach, beforeEach, test } from 'node:test'

Object.assign(process.env, {
  SITE_URL: 'https://www.example.com',
  SUPABASE_URL: 'https://db.example.supabase.co',
  SUPABASE_SERVICE_ROLE_KEY: 'service-role-test',
  TURNSTILE_SECRET_KEY: 'turnstile-test',
  IP_HASH_SALT: 'salt-test',
  RESEND_API_KEY: 're_test',
  LEAD_ALERT_EMAIL: 'team@example.com',
})
const { default: handler } = await import('../api/inquiry.js')

const body = {
  name: 'Asha <b>Verma</b>',
  phone: '98765 43210',
  email: 'asha@example.com',
  eventType: 'Wedding',
  consent: true,
  turnstileToken: 'ok-token',
}

let calls
let state

function mockFetch() {
  return async (url, init = {}) => {
    const u = String(url)
    calls.push({ url: u, init })
    if (u.includes('turnstile')) {
      return Response.json({ success: init.body.get('response') === 'ok-token' })
    }
    if (u.startsWith(process.env.SUPABASE_URL) && (init.method === 'HEAD' || init.method === 'GET')) {
      return new Response(null, { status: 200, headers: { 'content-range': `*/${state.recent}` } })
    }
    if (u.startsWith(process.env.SUPABASE_URL) && init.method === 'POST') {
      state.inserted.push(JSON.parse(init.body))
      state.recent++
      return new Response(null, { status: 201 })
    }
    if (u.includes('api.resend.com')) {
      state.emails.push(JSON.parse(init.body))
      return Response.json({ id: 'email_1' })
    }
    throw new Error(`unexpected fetch ${u}`)
  }
}

function call(payload, headers = {}) {
  const req = {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      origin: 'https://www.example.com',
      host: 'www.example.com',
      'x-forwarded-for': '203.0.113.7, 10.0.0.1',
      'user-agent': 'node-test',
      ...headers,
    },
    body: payload,
  }
  return new Promise((resolve) => {
    const res = {
      headers: {},
      statusCode: 200,
      setHeader(k, v) {
        this.headers[k.toLowerCase()] = v
      },
      status(code) {
        this.statusCode = code
        return this
      },
      send(text) {
        resolve({ status: this.statusCode, body: JSON.parse(text), headers: this.headers })
      },
    }
    handler(req, res)
  })
}

const realFetch = globalThis.fetch
beforeEach(() => {
  calls = []
  state = { recent: 0, inserted: [], emails: [] }
  globalThis.fetch = mockFetch()
})
afterEach(() => {
  globalThis.fetch = realFetch
})

test('valid enquiry is stored and an escaped alert email is sent', async () => {
  const r = await call(body)
  assert.equal(r.status, 200)
  assert.deepEqual(r.body, { ok: true })
  assert.equal(r.headers['cache-control'], 'no-store')
  assert.equal(state.inserted.length, 1)
  const row = state.inserted[0]
  assert.equal(row.phone, '+919876543210')
  assert.match(row.ip_hash, /^[0-9a-f]{64}$/)
  assert.ok(!JSON.stringify(row).includes('203.0.113.7'), 'raw IP must not be stored')
  assert.equal(state.emails.length, 1)
  assert.ok(state.emails[0].html.includes('Asha &lt;b&gt;Verma&lt;&#47;b&gt;'))
  assert.equal(state.emails[0].reply_to, 'asha@example.com')
})

test('valid enquiry without email stores null and omits reply_to', async () => {
  const r = await call({ ...body, email: '' })
  assert.equal(r.status, 200)
  assert.equal(state.inserted[0].email, null)
  assert.equal('reply_to' in state.emails[0], false)
})

test('honeypot submissions get a fake success and are not stored', async () => {
  const r = await call({ ...body, website: 'http://spam.example' })
  assert.equal(r.status, 200)
  assert.equal(state.inserted.length, 0)
  assert.equal(calls.length, 0, 'no Turnstile/DB calls for bots')
})

test('bad Turnstile token is rejected', async () => {
  const r = await call({ ...body, turnstileToken: 'forged' })
  assert.equal(r.status, 403)
  assert.equal(state.inserted.length, 0)
})

test('6th enquiry within 10 minutes is rate limited', async () => {
  for (let i = 0; i < 5; i++) assert.equal((await call(body)).status, 200)
  const sixth = await call(body)
  assert.equal(sixth.status, 429)
  assert.equal(sixth.headers['retry-after'], '600')
  assert.equal(state.inserted.length, 5)
})

test('invalid input returns field names, never internals', async () => {
  const r = await call({ ...body, phone: '123', consent: false })
  assert.equal(r.status, 400)
  assert.deepEqual(new Set(r.body.fields), new Set(['phone', 'consent']))
  assert.ok(!JSON.stringify(r.body).match(/stack|zod|supabase/i))
})

test('cross-site origins and wrong methods are refused', async () => {
  assert.equal((await call(body, { origin: 'https://evil.example', host: 'www.example.com' })).status, 403)
  assert.equal((await call(body, { origin: undefined })).status, 403)
  assert.equal((await call(body, { 'content-type': 'text/plain' })).status, 415)
})

test('database failure returns a generic 500', async () => {
  globalThis.fetch = async (url, init = {}) => {
    if (String(url).includes('turnstile')) return Response.json({ success: true })
    if (init.method === 'POST') return Response.json({ code: '23514', message: 'secret detail' }, { status: 400 })
    return new Response(null, { status: 200, headers: { 'content-range': '*/0' } })
  }
  const r = await call(body)
  assert.equal(r.status, 500)
  assert.ok(!JSON.stringify(r.body).includes('secret detail'))
})

test('rejects localhost origin in preview and production', async () => {
  const prev = process.env.VERCEL_ENV
  try {
    process.env.VERCEL_ENV = 'preview'
    assert.equal((await call(body, { origin: 'http://localhost:5173', host: 'preview.vercel.app' })).status, 403)
    process.env.VERCEL_ENV = 'production'
    assert.equal((await call(body, { origin: 'http://localhost:5173', host: 'www.example.com' })).status, 403)
  } finally {
    if (prev === undefined) delete process.env.VERCEL_ENV
    else process.env.VERCEL_ENV = prev
  }
})

test('rejects malformed, non-object and oversized bodies cleanly', async () => {
  assert.equal((await call('{not-json')).status, 400)
  assert.equal((await call(['bad'])).status, 400)
  assert.equal((await call(body, { 'content-length': '999999' })).status, 413)
  assert.equal((await call(body, { 'content-type': 'application/json-evil' })).status, 415)
})

test('Telegram alert failure does not leak bot token in logs', async () => {
  const prevAlerts = process.env.TELEGRAM_ALERTS
  const prevToken = process.env.TELEGRAM_BOT_TOKEN
  const prevChat = process.env.TELEGRAM_CHAT_ID
  const prevErr = console.error
  const logged = []
  console.error = (...args) => logged.push(args.join(' '))
  process.env.TELEGRAM_ALERTS = 'true'
  process.env.TELEGRAM_BOT_TOKEN = 'secret-tg-token-999'
  process.env.TELEGRAM_CHAT_ID = '12345'
  globalThis.fetch = async (url, init = {}) => {
    const u = String(url)
    if (u.includes('turnstile')) return Response.json({ success: true })
    if (u.startsWith(process.env.SUPABASE_URL) && (init.method === 'HEAD' || init.method === 'GET')) {
      return new Response(null, { status: 200, headers: { 'content-range': '*/0' } })
    }
    if (u.startsWith(process.env.SUPABASE_URL) && init.method === 'POST') return new Response(null, { status: 201 })
    if (u.includes('api.resend.com')) return Response.json({ id: 'email_1' })
    if (u.includes('api.telegram.org')) throw new Error(`fetch failed for ${u}`)
    throw new Error(`unexpected fetch ${u}`)
  }
  try {
    const r = await call(body)
    assert.equal(r.status, 200)
    assert.ok(!logged.join('\n').includes('secret-tg-token-999'))
  } finally {
    console.error = prevErr
    if (prevAlerts === undefined) delete process.env.TELEGRAM_ALERTS
    else process.env.TELEGRAM_ALERTS = prevAlerts
    if (prevToken === undefined) delete process.env.TELEGRAM_BOT_TOKEN
    else process.env.TELEGRAM_BOT_TOKEN = prevToken
    if (prevChat === undefined) delete process.env.TELEGRAM_CHAT_ID
    else process.env.TELEGRAM_CHAT_ID = prevChat
  }
})
