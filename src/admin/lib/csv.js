// CSV export that is safe to open in Excel / Google Sheets.
// Cells starting with = + - @ (or tab / CR) are prefixed with ' so a malicious
// enquiry like `=HYPERLINK(...)` is shown as text instead of run as a formula.
const FORMULA = /^[=+\-@\t\r\n]/

export function csvCell(value) {
  let s = value == null ? '' : String(value)
  if (FORMULA.test(s)) s = `'${s}`
  return `"${s.replace(/"/g, '""')}"`
}

/** columns: [{ key, label }] */
export function toCsv(rows, columns) {
  const header = columns.map((c) => csvCell(c.label)).join(',')
  const body = rows.map((row) => columns.map((c) => csvCell(row[c.key])).join(','))
  // BOM so Excel opens UTF-8 (₹, Hindi names) correctly
  return '﻿' + [header, ...body].join('\r\n')
}

export function downloadCsv(filename, csv) {
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
