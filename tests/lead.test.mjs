import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildLeadEmail, clientIp, escapeHtml, hashIp, inquirySchema, normalizeIndianPhone, oneLine, toRow } from '../api/_lib/lead.js'

const valid = {
  name: 'Asha Verma',
  phone: '079068 83115',
  email: 'asha@example.com',
  eventType: 'Wedding',
  eventDate: '',
  city: 'Jaipur',
  guests: '250–500',
  budget: 'Not sure yet',
  message: 'Winter wedding',
  consent: true,
  website: '',
  turnstileToken: 'tok',
}

test('normalizes Indian mobile numbers', () => {
  for (const ok of ['9876543210', '+91 98765 43210', '91-98765-43210', '098765 43210', '(+91) 98765-43210']) {
    assert.equal(normalizeIndianPhone(ok), '+919876543210', ok)
  }
  for (const bad of ['12345', '5876543210', '+1 415 555 0100', '98765432101', 'abcdefghij']) {
    assert.equal(normalizeIndianPhone(bad), null, bad)
  }
})

test('accepts a valid enquiry and normalizes it', () => {
  const r = inquirySchema.safeParse(valid)
  assert.ok(r.success, JSON.stringify(r.error?.issues))
  assert.equal(r.data.phone, '+917906883115')
})

test('allows omitting email while still rejecting invalid non-empty emails', () => {
  const omitted = inquirySchema.safeParse({ ...valid, email: '' })
  assert.ok(omitted.success)
  const row = toRow(omitted.data, { ipHash: 'a'.repeat(64), userAgent: 'test' })
  assert.equal(row.email, null)
  const { html } = buildLeadEmail(row, '')
  assert.ok(!html.includes('mailto:'))
  assert.equal(inquirySchema.safeParse({ ...valid, email: 'bad-email' }).success, false)
})

test('rejects bad input with field names only', () => {
  const r = inquirySchema.safeParse({ ...valid, phone: '12', email: 'nope', eventType: 'Rave', consent: false })
  assert.equal(r.success, false)
  const fields = new Set(r.error.issues.map((i) => i.path[0]))
  for (const f of ['phone', 'email', 'eventType', 'consent']) assert.ok(fields.has(f), f)
})

test('enforces max lengths and rejects unknown keys', () => {
  assert.equal(inquirySchema.safeParse({ ...valid, name: 'x'.repeat(101) }).success, false)
  assert.equal(inquirySchema.safeParse({ ...valid, message: 'x'.repeat(2001) }).success, false)
  assert.equal(inquirySchema.safeParse({ ...valid, status: 'booked' }).success, false)
})

test('rejects dates in the past or far future', () => {
  assert.equal(inquirySchema.safeParse({ ...valid, eventDate: '2001-01-01' }).success, false)
  assert.equal(inquirySchema.safeParse({ ...valid, eventDate: '2099-01-01' }).success, false)
  assert.equal(inquirySchema.safeParse({ ...valid, eventDate: 'next week' }).success, false)
  const nextMonth = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10)
  assert.equal(inquirySchema.safeParse({ ...valid, eventDate: nextMonth }).success, true)
})

test('honeypot value is preserved for the handler to act on', () => {
  const r = inquirySchema.safeParse({ ...valid, website: 'http://spam.example' })
  assert.ok(r.success)
  assert.equal(r.data.website, 'http://spam.example')
})

test('escapes HTML in the alert email', () => {
  const row = toRow(inquirySchema.parse({ ...valid, name: '<img src=x onerror=alert(1)>', message: '"><script>x</script>' }), {
    ipHash: 'a'.repeat(64),
    userAgent: 'test',
  })
  const { html, subject } = buildLeadEmail(row, 'https://example.com/admin/')
  assert.ok(!html.includes('<img src=x'))
  assert.ok(!html.includes('<script>'))
  assert.ok(html.includes('&lt;img src&#61;x'))
  assert.ok(!/[\r\n]/.test(subject))
  assert.equal(escapeHtml(`<a href="x">'&`), '&lt;a href&#61;&quot;x&quot;&gt;&#39;&amp;')
})

test('oneLine strips newlines and caps length', () => {
  assert.equal(oneLine('a\r\nBcc: x@y.z', 50), 'a Bcc: x@y.z')
  assert.equal(oneLine('x'.repeat(500), 10).length, 10)
})

test('ip hash is salted, stable and hex', () => {
  const a = hashIp('1.2.3.4', 'salt1')
  assert.match(a, /^[0-9a-f]{64}$/)
  assert.equal(a, hashIp('1.2.3.4', 'salt1'))
  assert.notEqual(a, hashIp('1.2.3.4', 'salt2'))
})

test('rejects impossible calendar dates and null bytes', () => {
  assert.equal(inquirySchema.safeParse({ ...valid, eventDate: '2026-02-31' }).success, false)
  assert.equal(inquirySchema.safeParse({ ...valid, eventDate: '2026-04-31' }).success, false)
  assert.equal(inquirySchema.safeParse({ ...valid, name: 'Asha\0Verma' }).success, false)
  assert.equal(inquirySchema.safeParse({ ...valid, message: 'hi\0there' }).success, false)
})

test('clientIp prefers Vercel platform headers over x-forwarded-for', () => {
  assert.equal(
    clientIp({ headers: { 'x-vercel-forwarded-for': '198.51.100.2', 'x-real-ip': '198.51.100.3', 'x-forwarded-for': '1.1.1.1' } }),
    '198.51.100.2',
  )
  assert.equal(
    clientIp({ headers: { 'x-real-ip': '198.51.100.3', 'x-forwarded-for': '1.1.1.1' } }),
    '198.51.100.3',
  )
  assert.equal(clientIp({ headers: { 'x-forwarded-for': '203.0.113.7, 10.0.0.1' } }), '203.0.113.7')
})
