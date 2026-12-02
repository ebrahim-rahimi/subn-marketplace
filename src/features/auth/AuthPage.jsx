import { useState } from 'react'
import { useC } from '../../state/StoreContext.js'
import { rid } from '../../shared/lib/id.js'

export function Auth({ mode, next, onAuthenticated }) {
  const { db, upd, toast, go } = useC(),
    [m, setM] = useState(mode),
    [f, setF] = useState({ name: '', email: '', pw: '' }),
    [e, setE] = useState('')
  const sub = (ev) => {
    ev.preventDefault()
    const em = f.email.trim().toLowerCase()
    if (!/^\S+@\S+\.\S+$/.test(em)) return setE('Enter a valid email address')
    if (f.pw.length < 6) return setE('Password needs at least 6 characters')
    if (m === 'reg') {
      if (!f.name.trim()) return setE('Enter your name')
      if (db.users.some((u) => u.email === em)) return setE('This email is already registered')
      const id = rid()
      upd((d) => {
        d.users.push({
          id,
          name: f.name.trim(),
          email: em,
          pw: f.pw,
          role: 'user',
          type: 'Private',
          city: '',
          since: new Date().getFullYear(),
          status: 'ok',
        })
        d.me = id
      })
      toast('Welcome to SUBN!')
    } else {
      const u = db.users.find((u) => u.email === em && u.pw === f.pw)
      if (!u) return setE('Wrong email or password')
      if (u.status === 'banned') return setE('This account is suspended')
      upd((d) => {
        d.me = u.id
      })
      toast('Signed in')
    }
    onAuthenticated?.()
    go(next)
  }
  return (
    <form className="card pad" style={{ maxWidth: 400, margin: '30px auto' }} onSubmit={sub}>
      <h1>{m === 'reg' ? 'Create account' : 'Sign in'}</h1>
      {m === 'reg' && (
        <>
          <label>Name</label>
          <input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        </>
      )}
      <label>Email</label>
      <input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
      <label>Password</label>
      <input type="password" value={f.pw} onChange={(e) => setF({ ...f, pw: e.target.value })} />
      {e && (
        <p className="err" role="alert">
          {e}
        </p>
      )}
      <button className="btn w" style={{ marginTop: 14 }}>
        {m === 'reg' ? 'Create account' : 'Sign in'}
      </button>
      <p className="mu">
        {m === 'reg' ? (
          <>
            Have an account?{' '}
            <a
              href="#"
              onClick={(ev) => {
                ev.preventDefault()
                setM('in')
              }}
              style={{ color: 'var(--or)' }}
            >
              Sign in
            </a>
          </>
        ) : (
          <>
            New here?{' '}
            <a
              href="#"
              onClick={(ev) => {
                ev.preventDefault()
                setM('reg')
              }}
              style={{ color: 'var(--or)' }}
            >
              Create account
            </a>{' '}
            ·{' '}
            <a
              href="#"
              onClick={(ev) => {
                ev.preventDefault()
                toast(f.email ? 'Reset link sent (demo)' : 'Enter your email first')
              }}
              style={{ color: 'var(--or)' }}
            >
              Forgot password?
            </a>
          </>
        )}
      </p>
      <p className="mu">Demo: anna@demo.app / demo123</p>
    </form>
  )
}
