import { useState } from 'react'
import { setListingStatus } from '../../state/actions.js'
import { useC } from '../../state/StoreContext.js'
import { eur } from '../../shared/lib/format.js'
import { Empty } from '../../shared/ui/EmptyState.jsx'

export function Admin() {
  const { db, upd, me, toast } = useC(),
    [t, setT] = useState('stats')
  if (me.role !== 'admin') return <Empty t="Admins only" />
  const sl = (id, s) => upd((d) => setListingStatus(d, id, s))
  return (
    <>
      <h1>Admin dashboard</h1>
      <div className="tabs">
        {['stats', 'users', 'listings', 'reports'].map((x) => (
          <button key={x} className={t === x ? 'on' : ''} onClick={() => setT(x)}>
            {x}
          </button>
        ))}
      </div>
      {t === 'stats' && (
        <div className="grid4">
          {[
            ['Users', db.users.length],
            ['Listings', db.listings.length],
            ['Active', db.listings.filter((l) => l.status === 'active').length],
            ['In review', db.listings.filter((l) => l.status === 'review').length],
            ['Open reports', db.reports.filter((r) => r.status === 'open').length],
            ['Orders', db.orders.length],
            [
              'Fee revenue',
              eur(db.orders.filter((o) => o.status !== 'cancelled').reduce((a, o) => a + o.fee, 0)),
            ],
          ].map(([k, v]) => (
            <div className="card pad" key={k}>
              <div className="mu">{k}</div>
              <b style={{ fontSize: 24 }}>{v}</b>
            </div>
          ))}
        </div>
      )}
      {t === 'users' && (
        <table>
          <tbody>
            {db.users.map((u) => (
              <tr key={u.id}>
                <td>
                  <b>{u.name}</b>
                  <br />
                  <span className="mu">{u.email}</span>
                </td>
                <td>{u.role}</td>
                <td>
                  <span className={'st ' + (u.status === 'banned' ? 'removed' : 'active')}>
                    {u.status === 'banned' ? 'suspended' : 'ok'}
                  </span>
                </td>
                <td>
                  {u.role !== 'admin' && (
                    <button
                      className="btn o sm"
                      onClick={() => {
                        upd((d) => {
                          const x = d.users.find((z) => z.id === u.id)
                          x.status = x.status === 'banned' ? 'ok' : 'banned'
                        })
                        toast('User updated')
                      }}
                    >
                      {u.status === 'banned' ? 'Reinstate' : 'Suspend'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {t === 'listings' && (
        <table>
          <tbody>
            {db.listings.map((l) => (
              <tr key={l.id}>
                <td>
                  <a href={'#/ad/' + l.id}>
                    <b>{l.title}</b>
                  </a>
                </td>
                <td>
                  <span className={'st ' + l.status}>{l.status}</span>
                </td>
                <td>
                  <div className="row">
                    {l.status !== 'active' && (
                      <button className="btn sm" onClick={() => sl(l.id, 'active')}>
                        Approve
                      </button>
                    )}
                    {l.status !== 'removed' && (
                      <button className="btn d sm" onClick={() => sl(l.id, 'removed')}>
                        Remove
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {t === 'reports' &&
        (db.reports.length ? (
          <table>
            <tbody>
              {db.reports.map((r) => {
                const l = db.listings.find((x) => x.id === r.lid)
                return (
                  <tr key={r.id}>
                    <td>
                      <b>{r.reason}</b>
                      <br />
                      <span className="mu">{r.text}</span>
                    </td>
                    <td>{l ? <a href={'#/ad/' + l.id}>{l.title}</a> : 'deleted'}</td>
                    <td>
                      <span className={'st ' + (r.status === 'open' ? 'review' : 'active')}>
                        {r.status}
                      </span>
                    </td>
                    <td>
                      <div className="row">
                        {r.status === 'open' && (
                          <button
                            className="btn o sm"
                            onClick={() =>
                              upd((d) => {
                                d.reports.find((x) => x.id === r.id).status = 'dismissed'
                              })
                            }
                          >
                            Dismiss
                          </button>
                        )}
                        {l && r.status === 'open' && (
                          <button
                            className="btn d sm"
                            onClick={() => {
                              upd((d) => {
                                d.listings.find((x) => x.id === l.id).status = 'removed'
                                d.reports.find((x) => x.id === r.id).status = 'actioned'
                              })
                              toast('Listing removed')
                            }}
                          >
                            Remove listing
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        ) : (
          <Empty t="No reports" a={null} />
        ))}
    </>
  )
}
