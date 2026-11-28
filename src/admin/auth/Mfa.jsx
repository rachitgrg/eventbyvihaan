import { useEffect, useRef, useState } from 'react'
import { supabase } from '../supabase'

/**
 * mode="enroll": first login — show a QR code for an authenticator app, then verify.
 * mode="challenge": every later login — ask for the current 6-digit code.
 */
export default function Mfa({ mode, onVerified, onSignOut }) {
  const [factorId, setFactorId] = useState(null)
  const [qr, setQr] = useState(null)
  const [secret, setSecret] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const started = useRef(false)

  useEffect(() => {
    // StrictMode runs effects twice; enrolling twice would create two factors.
    if (started.current) return
    started.current = true
    ;(async () => {
      const { data, error: listError } = await supabase.auth.mfa.listFactors()
      if (listError) return setError('Could not load two-factor settings. Please sign in again.')
      const totp = (data?.all ?? []).filter((f) => f.factor_type === 'totp')

      if (mode === 'challenge') {
        const verified = totp.find((f) => f.status === 'verified')
        if (!verified?.id) return setError('No verified authenticator found. Please sign out and try again.')
        return setFactorId(verified.id)
      }

      // Remove half-finished enrolments from earlier attempts before starting fresh.
      await Promise.all(totp.filter((f) => f.status !== 'verified').map((f) => supabase.auth.mfa.unenroll({ factorId: f.id })))
      const { data: enrolled, error: enrollError } = await supabase.auth.mfa.enroll({
        factorType: 'totp',
        friendlyName: `Authenticator ${new Date().toISOString().slice(0, 10)}`,
      })
      if (enrollError) return setError('Could not start two-factor setup. Please try again.')
      setFactorId(enrolled.id)
      setQr(enrolled.totp.qr_code)
      setSecret(enrolled.totp.secret)
    })().catch(() => setError('Could not load two-factor settings. Please sign in again.'))
  }, [mode])

  const verify = async (e) => {
    e.preventDefault()
    if (!factorId || busy) return
    setBusy(true)
    setError('')
    try {
      const { error: verifyError } = await supabase.auth.mfa.challengeAndVerify({ factorId, code: code.trim() })
      setCode('')
      if (verifyError) return setError('That code didn’t work. Check your phone’s clock and try the newest code.')
      await onVerified()
    } catch {
      setError('Could not verify code. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="adm-auth" onSubmit={verify}>
      <h1>{mode === 'enroll' ? 'Set up two-factor sign-in' : 'Two-factor code'}</h1>
      {mode === 'enroll' ? (
        <>
          <p>
            Two-factor authentication is required for admin access. Scan this QR code with Google Authenticator,
            Microsoft Authenticator, 1Password or a similar app, then enter the 6-digit code it shows.
          </p>
          {qr ? <img className="adm-qr" src={qr} alt="QR code for your authenticator app" width="200" height="200" /> : <p>Preparing…</p>}
          {secret && (
            <p className="adm-muted">
              Can&rsquo;t scan? Enter this key manually: <code className="adm-code">{secret}</code>
            </p>
          )}
        </>
      ) : (
        <p>Open your authenticator app and enter the current 6-digit code for Event By Vihaan.</p>
      )}
      <label className="adm-field">
        <span>6-digit code</span>
        <input
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]{6}"
          maxLength={6}
          required
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
        />
      </label>
      {error && (
        <p className="adm-error" role="alert">
          {error}
        </p>
      )}
      <button className="adm-btn adm-btn--primary" disabled={busy || !factorId}>
        {busy ? 'Verifying…' : 'Verify'}
      </button>
      <button type="button" className="adm-link" onClick={onSignOut}>
        Sign out
      </button>
    </form>
  )
}
