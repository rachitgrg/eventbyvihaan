import assert from 'node:assert/strict'
import { test } from 'node:test'
import { csvCell, toCsv } from '../src/admin/lib/csv.js'
import { safeHttpsUrl, safeMediaRef } from '../src/lib/safe-url.js'

test('CSV neutralises spreadsheet formulas', () => {
  assert.equal(csvCell('=HYPERLINK("http://evil","x")'), `"'=HYPERLINK(""http://evil"",""x"")"`)
  assert.equal(csvCell('+919876543210'), `"'+919876543210"`)
  assert.equal(csvCell('-2+3'), `"'-2+3"`)
  assert.equal(csvCell('@SUM(A1)'), `"'@SUM(A1)"`)
  assert.equal(csvCell('\t=1'), `"'\t=1"`)
  assert.equal(csvCell('\n=1'), `"'\n=1"`)
  assert.equal(csvCell('Asha'), '"Asha"')
  assert.equal(csvCell(null), '""')
})

test('CSV quotes commas, quotes and newlines', () => {
  const csv = toCsv([{ a: 'x, "y"\nz', b: 5 }], [{ key: 'a', label: 'A' }, { key: 'b', label: 'B' }])
  assert.equal(csv, '﻿"A","B"\r\n"x, ""y""\nz","5"')
})

test('only https URLs pass', () => {
  assert.equal(safeHttpsUrl('https://instagram.com/x'), 'https://instagram.com/x')
  for (const bad of ['javascript:alert(1)', 'JaVaScRiPt:alert(1)', 'http://x.com', 'data:text/html,hi', '//evil.com', 'nope']) {
    assert.equal(safeHttpsUrl(bad), '', bad)
  }
})

test('media refs allow keys, /media paths and https', () => {
  assert.equal(safeMediaRef('services/baraat'), 'services/baraat')
  assert.equal(safeMediaRef('/media/video/services/baraat.mp4'), '/media/video/services/baraat.mp4')
  assert.equal(safeMediaRef('https://x.supabase.co/storage/v1/object/public/media/a.webp'), 'https://x.supabase.co/storage/v1/object/public/media/a.webp')
  for (const bad of ['javascript:alert(1)', '/media/../../etc', '/other/x.mp4', 'Services/Baraat Photo']) {
    assert.equal(safeMediaRef(bad), '', bad)
  }
})
