import { useState } from 'react'
import { useC } from '../../state/StoreContext.js'
import { rid } from '../../shared/lib/id.js'
import { eur } from '../../shared/lib/format.js'
import { Empty } from '../../shared/ui/EmptyState.jsx'

export function Account({ q }) {
  const { db, upd, me, toast, go } = useC(),
    t = q.get('tab') || 'listings',
    mine = db.listings.filter((l) => l.seller === me.id),
    ors = db.orders.filter((o) => o.buyer === me.id || o.seller === me.id),
    [p, setP] = useState({ name: me.name, city: me.city || '' })
  const sl = (id, fn) => upd((d) => fn(d.listings.find((l) => l.id === id)))
  const oa = (o, s, ls) =>
    upd((d) => {
      d.orders.find((x) => x.id === o.id).status = s
      const l = d.listings.find((x) => x.id === o.lid)
      if (l) l.status = ls
    })
  return (
    <>
      <h1>My account</h1>
      <div className="tabs">
        {[
          ['listings', 'Listings'],
          ['orders', 'Orders'],
          ['saved', 'Saved searches'],
          ['profile', 'Profile'],
        ].map(([k, n]) => (
          <button key={k} className={t === k ? 'on' : ''} onClick={() => go('/me?tab=' + k, 1)}>
            {n}
          </button>
        ))}
      </div>
      {t === 'listings' && (
        <>
          <a className="btn" href="#/new">
            + New listing
          </a>
          {mine.length ? (
            <table style={{ marginTop: 12 }}>
              <tbody>
                {mine.map((l) => (
                  <tr key={l.id}>
                    <td>
                      <img src={l.imgs[0]} alt="" width="56" style={{ borderRadius: 8 }} />
                    </td>
                    <td>
                      <a href={'#/ad/' + l.id}>
                        <b>{l.title}</b>
                      </a>
                      <br />
                      <span className={'st ' + l.status}>{l.status}</span> {eur(l.price)}
                    </td>
                    <td>
                      <div className="row">
                        <a className="btn o sm" href={'#/edit/' + l.id}>
                          Edit
                        </a>
                        {['active', 'paused'].includes(l.status) && (
                          <button
                            className="btn o sm"
                            onClick={() =>
                              sl(l.id, (x) => {
                                x.status = x.status === 'paused' ? 'active' : 'paused'
                              })
                            }
                          >
                            {l.status === 'paused' ? 'Reactivate' : 'Pause'}
                          </button>
                        )}
                        {l.status === 'draft' && (
                          <button
                            className="btn sm"
                            onClick={() =>
                              sl(l.id, (x) => {
                                x.status = 'active'
                              })
                            }
                          >
                            Publish
                          </button>
                        )}
                        {l.status === 'active' && (
                          <button
                            className="btn o sm"
                            onClick={() =>
                              sl(l.id, (x) => {
                                x.status = 'sold'
                              })
                            }
                          >
                            Sold
                          </button>
                        )}
                        <button
                          className="btn o sm"
                          onClick={() => {
                            upd((d) => {
                              d.listings.unshift({
                                ...l,
                                id: rid(),
                                title: l.title + ' (copy)',
                                status: 'draft',
                                date: Date.now(),
                              })
                            })
                            toast('Duplicated as draft')
                          }}
                        >
                          Duplicate
                        </button>
                        <button
                          className="btn d sm"
                          onClick={() => {
                            if (confirm('Delete listing?'))
                              upd((d) => {
                                d.listings = d.listings.filter((x) => x.id !== l.id)
                              })
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <Empty t="You have no listings yet" a={<span />} />
          )}
        </>
      )}
      {t === 'orders' &&
        (ors.length ? (
          <table>
            <tbody>
              {ors.map((o) => (
                <tr key={o.id}>
                  <td>
                    <b>{o.title}</b>
                    <br />
                    <span className="mu">
                      {o.buyer === me.id ? 'You bought' : 'You sold'} ·{' '}
                      {new Date(o.date).toLocaleDateString()}
                    </span>
                  </td>
                  <td>{eur(o.total)}</td>
                  <td>
                    <span className={'st ' + (o.status === 'cancelled' ? 'removed' : 'active')}>
                      {o.status}
                    </span>
                  </td>
                  <td>
                    <div className="row">
                      {o.seller === me.id && o.status === 'paid' && (
                        <button className="btn sm" onClick={() => oa(o, 'shipped', 'reserved')}>
                          Mark shipped
                        </button>
                      )}
                      {o.buyer === me.id && o.status === 'shipped' && (
                        <button className="btn sm" onClick={() => oa(o, 'delivered', 'sold')}>
                          Confirm delivery
                        </button>
                      )}
                      {['paid'].includes(o.status) && (
                        <button className="btn d sm" onClick={() => oa(o, 'cancelled', 'active')}>
                          Cancel
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <Empty t="No orders yet" a={<span />} />
        ))}
      {t === 'saved' &&
        (db.saved.filter((s) => s.uid === me.id).length ? (
          <table>
            <tbody>
              {db.saved
                .filter((s) => s.uid === me.id)
                .map((s) => (
                  <tr key={s.id}>
                    <td>
                      <b>{s.label}</b>
                    </td>
                    <td>
                      <a className="btn sm" href={'#/search?' + s.qs}>
                        Open
                      </a>{' '}
                      <button
                        className="btn o sm"
                        onClick={() =>
                          upd((d) => {
                            d.saved = d.saved.filter((x) => x.id !== s.id)
                          })
                        }
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        ) : (
          <Empty t="No saved searches" a={<span />} />
        ))}
      {t === 'profile' && (
        <div style={{ maxWidth: 420 }}>
          <label>Display name</label>
          <input value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} />
          <label>City</label>
          <input value={p.city} onChange={(e) => setP({ ...p, city: e.target.value })} />
          <label>Email</label>
          <input value={me.email} disabled />
          <div className="row" style={{ marginTop: 14 }}>
            <button
              className="btn"
              onClick={() => {
                if (!p.name.trim()) return toast('Name required')
                upd((d) => {
                  const u = d.users.find((x) => x.id === me.id)
                  u.name = p.name.trim()
                  u.city = p.city
                })
                toast('Profile saved')
              }}
            >
              Save changes
            </button>
            <button
              className="btn o"
              onClick={() => {
                const b = new Blob(
                    [
                      JSON.stringify(
                        {
                          profile: { ...me, pw: undefined },
                          listings: mine,
                          favorites: db.favs[me.id] || [],
                          orders: ors,
                        },
                        null,
                        2
                      ),
                    ],
                    { type: 'application/json' }
                  ),
                  a = document.createElement('a')
                a.href = URL.createObjectURL(b)
                a.download = 'my-subn-data.json'
                a.click()
              }}
            >
              Export my data
            </button>
            <button
              className="btn d"
              onClick={() => {
                if (confirm('Delete your account and all your listings? This cannot be undone.')) {
                  upd((d) => {
                    d.listings = d.listings.filter((l) => l.seller !== me.id)
                    d.users = d.users.filter((u) => u.id !== me.id)
                    d.me = null
                  })
                  go('/')
                }
              }}
            >
              Delete account
            </button>
          </div>
        </div>
      )}
    </>
  )
}
