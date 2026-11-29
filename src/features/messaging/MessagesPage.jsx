import { useState, useEffect } from 'react'
import { unreadIn } from '../../state/selectors.js'
import { useC } from '../../state/StoreContext.js'

export function Msgs({ id }) {
  const { db, upd, me } = useC(),
    [t, setT] = useState('')
  const mine = db.convs.filter((c) => (c.buyer === me.id || c.seller === me.id) && !c.arch),
    c = mine.find((x) => x.id === id)
  const hasUnread = !!c && unreadIn(c, me.id) > 0
  useEffect(() => {
    if (hasUnread)
      upd((d) =>
        d.convs
          .find((x) => x.id === id)
          .msgs.forEach((x) => {
            if (x.from !== me.id) x.read = 1
          })
      )
  }, [hasUnread, id, me.id, upd])
  const nm = (k) =>
    db.users.find((u) => u.id === (k.buyer === me.id ? k.seller : k.buyer))?.name || 'User'
  const send = (e) => {
    e.preventDefault()
    if (!t.trim()) return
    const o = c.buyer === me.id ? c.seller : c.buyer
    upd((d) =>
      d.convs
        .find((x) => x.id === id)
        .msgs.push({ from: me.id, text: t.trim().slice(0, 1000), t: Date.now(), read: 0 })
    )
    setT('')
    if (['u1', 'u2'].includes(o))
      setTimeout(
        () =>
          upd((d) => {
            const k = d.convs.find((x) => x.id === id)
            k &&
              k.msgs.push({
                from: o,
                text: 'Thanks for your message! Yes, it is still available.',
                t: Date.now(),
                read: 0,
              })
          }),
        1500
      )
  }
  const l = c && db.listings.find((x) => x.id === c.lid)
  return (
    <>
      <h1>Messages</h1>
      <div className="ms card">
        <div style={{ borderRight: '1px solid var(--bd)' }}>
          {mine.length ? (
            mine.map((k) => {
              const li = db.listings.find((x) => x.id === k.lid),
                u = unreadIn(k, me.id)
              return (
                <a key={k.id} href={'#/msgs/' + k.id} className={'cv ' + (k.id === id ? 'on' : '')}>
                  <b>{nm(k)}</b> {u > 0 && <span className="st active">{u}</span>}
                  <div className="mu">{li?.title || 'Listing removed'}</div>
                </a>
              )
            })
          ) : (
            <div className="emp">
              No conversations yet. Open a listing and press “Contact seller”.
            </div>
          )}
        </div>
        <div className="pad">
          {c ? (
            <>
              <div className="row">
                <b className="sp">
                  {nm(c)} ·{' '}
                  {l ? (
                    <a href={'#/ad/' + l.id} style={{ color: 'var(--or)' }}>
                      {l.title}
                    </a>
                  ) : (
                    'Listing removed'
                  )}
                </b>
                <button
                  className="btn o sm"
                  onClick={() =>
                    upd((d) => {
                      d.convs.find((x) => x.id === id).arch = 1
                    })
                  }
                >
                  Archive
                </button>
              </div>
              <div style={{ minHeight: 260, maxHeight: 380, overflow: 'auto' }}>
                {c.msgs.length ? (
                  c.msgs.map((m, k) => (
                    <div key={k} className={'bub ' + (m.from === me.id ? 'me' : '')}>
                      {m.text}
                      <div className="mu" style={{ fontSize: 11, color: 'inherit', opacity: 0.7 }}>
                        {new Date(m.t).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                        {m.from === me.id && m.read ? ' ✓✓' : ''}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="mu">Say hello to start the conversation.</p>
                )}
              </div>
              <form className="row" onSubmit={send}>
                <input
                  className="sp"
                  style={{ flex: 1 }}
                  aria-label="Message"
                  placeholder="Write a message"
                  value={t}
                  onChange={(e) => setT(e.target.value)}
                />
                <button className="btn" disabled={!t.trim() || !l || l.status === 'removed'}>
                  Send
                </button>
              </form>
            </>
          ) : (
            <div className="emp">Select a conversation</div>
          )}
        </div>
      </div>
    </>
  )
}
