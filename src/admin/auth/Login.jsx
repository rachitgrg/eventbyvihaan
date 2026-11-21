import { useState } from 'react'
import { demo, supabase } from '../supabase'

// Email + password only. There is deliberately no sign-up or magic-link UI.
export default function Login({ notice, onSignedIn }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    setBusy(false)
    setPassword('')
    if (authError) {
      // Same message for every failure so accounts can't be enumerated.
      setError(authError.status === 429 ? 'Too many attempts. Please wait a few minutes.' : 'Incorrect email or password.')
      return
    }
    onSignedIn()
  }

  return (
    <form className="adm-auth" onSubmit={submit}>
      <h1>Admin sign in</h1>
      {demo && <p className="adm-notice">Demo mode: type any email and password. All leads are fake.</p>}
      {notice && <p className="adm-notice">{notice}</p>}
      <label className="adm-field">
        <span>Email</span>
        <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label className="adm-field">
        <span>Password</span>
        <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      {error && (
        <p className="adm-error" role="alert">
          {error}
        </p>
      )}
      <button className="adm-btn adm-btn--primary" disabled={busy}>
        {busy ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  )
}
