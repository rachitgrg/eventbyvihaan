import { useCallback, useEffect, useState } from 'react'
import { configured, supabase } from './supabase'
import { clearIdle, touchIdle, useIdleLogout } from './useIdleLogout'
import Login from './auth/Login'
import Mfa from './auth/Mfa'
import Dashboard from './Dashboard'

const IDLE_MS = 30 * 60 * 1000

// loading → signed-out → (enroll | challenge) → (denied | ready)
export default function AdminApp() {
  const [phase, setPhase] = useState('loading')
  const [session, setSession] = useState(null)
  const [notice, setNotice] = useState('')

  const evaluate = useCallback(async () => {
    try {
      const {
        data: { session: current },
        error: sessionError,
      } = await supabase.auth.getSession()
      if (sessionError || !current) {
        clearIdle()
        setSession(null)
        return setPhase('signed-out')
      }
      setSession(current)

      const { data: aal, error: aalError } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
      if (aalError) {
        setSession(null)
        return setPhase('signed-out')
      }
      if (aal.currentLevel !== 'aal2') {
        const { data: factors } = await supabase.auth.mfa.listFactors()
        const verified = (factors?.all ?? []).filter((f) => f.factor_type === 'totp' && f.status === 'verified')
        return setPhase(verified.length ? 'challenge' : 'enroll')
      }

      const { data: member, error } = await supabase
        .from('admin_users')
        .select('user_id')
        .eq('user_id', current.user.id)
        .maybeSingle()
      setPhase(!error && member ? 'ready' : 'denied')
    } catch {
      setSession(null)
      setNotice('Could not verify your session. Please sign in again.')
      setPhase('signed-out')
    }
  }, [])

  const signOut = useCallback(async (message = '') => {
    clearIdle()
    try {
      await supabase.auth.signOut()
    } finally {
      setNotice(message)
      setSession(null)
      setPhase('signed-out')
    }
  }, [])

  const onIdle = useCallback(() => signOut('You were signed out after 30 minutes of inactivity.'), [signOut])
  useIdleLogout(phase !== 'loading' && phase !== 'signed-out', IDLE_MS, onIdle)

  useEffect(() => {
    if (!configured) return
    // Defer so the first evaluation's setState isn't synchronous within the effect.
    queueMicrotask(evaluate)
    const { data } = supabase.auth.onAuthStateChange((event) => {
      // Only set state here; calling supabase from this callback can deadlock.
      if (event === 'SIGNED_OUT') {
        clearIdle()
        setSession(null)
        setPhase('signed-out')
      }
    })
    return () => data.subscription.unsubscribe()
  }, [evaluate])

  if (!configured) {
    return (
      <p className="adm-center">
        Admin is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.
      </p>
    )
  }

  switch (phase) {
    case 'loading':
      return <p className="adm-center">Loading…</p>
    case 'signed-out':
      return (
        <Login
          notice={notice}
          onSignedIn={() => {
            touchIdle()
            setNotice('')
            evaluate()
          }}
        />
      )
    case 'enroll':
    case 'challenge':
      return <Mfa mode={phase} onVerified={evaluate} onSignOut={() => signOut()} />
    case 'denied':
      return (
        <div className="adm-auth">
          <h1>Not authorised</h1>
          <p>This account is not an administrator.</p>
          <button className="adm-btn" onClick={() => signOut()}>
            Sign out
          </button>
        </div>
      )
    default:
      return <Dashboard session={session} onSignOut={() => signOut()} />
  }
}
