import assert from 'node:assert/strict'
import { afterEach, beforeEach, test } from 'node:test'

Object.assign(process.env, {
  SUPABASE_URL: 'https://db.example.supabase.co',
  SUPABASE_SERVICE_ROLE_KEY: 'service-role-test',
  VERCEL_DEPLOY_HOOK_URL: 'https://api.vercel.com/v1/integrations/deploy/prj_x/hook',
})
const { default: handler } = await import('../api/publish.js')

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url')
const jwt = (claims) => `${b64({ alg: 'HS256' })}.${b64(claims)}.sig`

let state
const realFetch = globalThis.fetch
beforeEach(() => {
  state = { hookCalls: 0, validTokens: new Set(), admins: new Set() }
  globalThis.fetch = async (url, init = {}) => {
    const u = String(url)
    if (u.endsWith('/auth/v1/user')) {
      const token = new Headers(init.headers).get('authorization')?.replace('Bearer ', '')
      if (!state.validTokens.has(token)) return Response.json({ msg: 'invalid JWT' }, { status: 401 })
      const { sub } = JSON.parse(Buffer.from(token.split('.')[1], 'base64url'))
      return Response.json({ id: sub, aud: 'authenticated', role: 'authenticated' })
    }
    if (u.includes('/rest/v1/admin_users')) {
      const id = new URL(u).searchParams.get('user_id')?.replace('eq.', '')
      return Response.json(state.admins.has(id) ? [{ user_id: id }] : [])
    }
    if (u === process.env.VERCEL_DEPLOY_HOOK_URL) {
      state.hookCalls++
      return Response.json({ job: { id: 'j' } })
    }
    throw new Error(`unexpected fetch ${u}`)
  }
})
afterEach(() => {
  globalThis.fetch = realFetch
})

function call(headers = {}, method = 'POST') {
  return new Promise((resolve) => {
    const res = {
      setHeader() {},
      status(code) {
        this.code = code
        return this
      },
      send(text) {
        resolve({ status: this.code, body: JSON.parse(text) })
      },
    }
    handler({ method, headers }, res)
  })
}

test('rejects missing or forged tokens', async () => {
  assert.equal((await call()).status, 401)
  assert.equal((await call({ authorization: 'Bearer nonsense' })).status, 401)
  const forged = jwt({ sub: 'u1', aal: 'aal2' }) // never validated by Auth
  state.admins.add('u1')
  assert.equal((await call({ authorization: `Bearer ${forged}` })).status, 401)
  assert.equal(state.hookCalls, 0)
})

test('requires MFA (aal2)', async () => {
  const token = jwt({ sub: 'u1', aal: 'aal1' })
  state.validTokens.add(token)
  state.admins.add('u1')
  assert.equal((await call({ authorization: `Bearer ${token}` })).status, 403)
  assert.equal(state.hookCalls, 0)
})

test('requires admin membership', async () => {
  const token = jwt({ sub: 'u2', aal: 'aal2' })
  state.validTokens.add(token)
  assert.equal((await call({ authorization: `Bearer ${token}` })).status, 403)
  assert.equal(state.hookCalls, 0)
})

test('admin with MFA triggers the deploy hook', async () => {
  const token = jwt({ sub: 'u1', aal: 'aal2' })
  state.validTokens.add(token)
  state.admins.add('u1')
  const r = await call({ authorization: `Bearer ${token}` })
  assert.equal(r.status, 200)
  assert.equal(state.hookCalls, 1)
})

test('GET is not allowed', async () => {
  assert.equal((await call({}, 'GET')).status, 405)
})

test('rejects disallowed Origin header when present', async () => {
  const token = jwt({ sub: 'u1', aal: 'aal2' })
  state.validTokens.add(token)
  state.admins.add('u1')
  const r = await call({ authorization: `Bearer ${token}`, origin: 'https://evil.example', host: 'www.example.com' })
  assert.equal(r.status, 403)
  assert.equal(state.hookCalls, 0)
})

test('deploy hook failure does not leak hook URL in logs or response', async () => {
  const token = jwt({ sub: 'u1', aal: 'aal2' })
  state.validTokens.add(token)
  state.admins.add('u1')
  const prevErr = console.error
  const logged = []
  console.error = (...args) => logged.push(args.join(' '))
  const prevFetch = globalThis.fetch
  globalThis.fetch = async (url, init = {}) => {
    if (String(url) === process.env.VERCEL_DEPLOY_HOOK_URL) throw new Error(`network fail ${url}`)
    return prevFetch(url, init)
  }
  try {
    const r = await call({ authorization: `Bearer ${token}` })
    assert.equal(r.status, 500)
    assert.ok(!logged.join('\n').includes(process.env.VERCEL_DEPLOY_HOOK_URL))
    assert.ok(!JSON.stringify(r.body).includes(process.env.VERCEL_DEPLOY_HOOK_URL))
  } finally {
    console.error = prevErr
    globalThis.fetch = prevFetch
  }
})
