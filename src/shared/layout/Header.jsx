import { useState } from 'react'
import { useC } from '../../state/StoreContext.js'
import { CATS, IC } from '../../data/constants.js'
import { Logo } from '../ui/Logo.jsx'

export function Header() {
  const { db, me, go, upd, toast } = useC(),
    [v, setV] = useState(''),
    [o, setO] = useState(false),
    [m, setM] = useState(false)
  const rec = JSON.parse(localStorage.getItem('subn.rec') || '[]')
  const sug = v
    ? [
        ...new Set(
          db.listings
            .filter((l) => l.status === 'active' && l.title.toLowerCase().includes(v.toLowerCase()))
            .map((l) => l.title)
        ),
      ].slice(0, 5)
    : rec
  const run = (t) => {
    if (t)
      localStorage.setItem(
        'subn.rec',
        JSON.stringify([t, ...rec.filter((x) => x !== t)].slice(0, 5))
      )
    setO(false)
    setV(t)
    go('/search?q=' + encodeURIComponent(t))
  }
  const un = me
    ? db.convs
        .filter((c) => c.buyer === me.id || c.seller === me.id)
        .reduce((a, c) => a + c.msgs.filter((x) => x.from !== me.id && !x.read).length, 0)
    : 0
  const fc = me ? (db.favs[me.id] || []).length : 0
  return (
    <header>
      <div className="hd">
        <a href="#/" aria-label="SUBN home">
          <Logo />
        </a>
        <form
          className="sb"
          role="search"
          onSubmit={(e) => {
            e.preventDefault()
            run(v.trim())
          }}
        >
          <input
            aria-label="Search"
            placeholder="What are you looking for?"
            value={v}
            onChange={(e) => {
              setV(e.target.value)
              setO(true)
            }}
            onFocus={() => setO(true)}
            onBlur={() => setTimeout(() => setO(false), 150)}
          />
          <button className="btn">Search</button>
          {o && sug.length > 0 && (
            <div className="dd">
              {!v && <div className="mu">Recent searches</div>}
              {sug.map((s) => (
                <div key={s} onMouseDown={() => run(s)}>
                  {s}
                </div>
              ))}
            </div>
          )}
        </form>
        <a className="ic" href="#/favs" aria-label="Favorites">
          ♡{fc > 0 && <i>{fc}</i>}
        </a>
        <a className="ic" href="#/msgs" aria-label="Messages">
          ✉{un > 0 && <i>{un}</i>}
        </a>
        <a className="btn" href="#/new">
          Sell an item
        </a>
        <div style={{ position: 'relative' }}>
          {me ? (
            <>
              <button className="btn o" onClick={() => setM(!m)}>
                {me.name.split(' ')[0]} ▾
              </button>
              {m && (
                <div className="menu" onClick={() => setM(false)}>
                  <a href="#/me">My listings</a>
                  <a href="#/me?tab=orders">Orders</a>
                  <a href="#/me?tab=profile">Profile</a>
                  {me.role === 'admin' && <a href="#/admin">Admin</a>}
                  <button
                    onClick={() => {
                      upd((d) => {
                        d.me = null
                      })
                      toast('Signed out')
                      go('/')
                    }}
                  >
                    Sign out
                  </button>
                </div>
              )}
            </>
          ) : (
            <a className="btn o" href="#/login">
              Sign in
            </a>
          )}
        </div>
      </div>
      <nav className="cats">
        {CATS.map((c) => (
          <a key={c} href={'#/search?cat=' + encodeURIComponent(c)}>
            {IC[c]} {c}
          </a>
        ))}
      </nav>
    </header>
  )
}
