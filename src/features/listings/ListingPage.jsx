import { useState, useEffect, useRef } from 'react'
import { useC } from '../../state/StoreContext.js'
import { rid } from '../../shared/lib/id.js'
import { eur } from '../../shared/lib/format.js'
import { Empty } from '../../shared/ui/EmptyState.jsx'
import { useFavorite } from '../favorites/useFavorite.js'
import { Card } from './components/ListingCard.jsx'
import { Report } from '../moderation/ReportModal.jsx'
import { Buy } from '../orders/CheckoutModal.jsx'

export function Ad({ id }) {
  const { db, upd, me, toast, go, h } = useC(),
    [i, setI] = useState(0),
    [fs, setFs] = useState(false),
    [more, setMore] = useState(false),
    [rep, setRep] = useState(false),
    [buy, setBuy] = useState(false)
  const l = db.listings.find((x) => x.id === id),
    tx = useRef(0)
  const { isFav: fav, toggle: tog } = useFavorite(id, h)
  useEffect(() => {
    setI(0)
  }, [id])
  useEffect(() => {
    if (!fs || !l) return
    const n = l.imgs.length
    const step = (d) => setI((x) => (x + d + n) % n)
    const k = (e) => {
      if (e.key === 'Escape') setFs(false)
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [fs, l])
  if (!l) return <Empty t="Listing not found" />
  const own = me?.id === l.seller,
    adm = me?.role === 'admin',
    s = db.users.find((u) => u.id === l.seller) || { name: 'Deleted user', type: 'Private' }
  if (!['active', 'sold', 'reserved'].includes(l.status) && !own && !adm)
    return <Empty t="This listing is unavailable" />
  const nx = (d) => setI((x) => (x + d + l.imgs.length) % l.imgs.length)
  const need = (fn) => {
    if (!me) {
      toast('Please sign in first')
      go('/login?next=' + encodeURIComponent(h))
      return
    }
    fn()
  }
  const live = l.status === 'active'
  const share = async () => {
    const u = location.href
    try {
      if (navigator.share) await navigator.share({ title: l.title, url: u })
      else {
        await navigator.clipboard.writeText(u)
        toast('Link copied')
      }
    } catch {
      // sharing was cancelled by the user
    }
  }
  const contact = () =>
    need(() => {
      if (own) return toast('This is your own listing')
      let c = db.convs.find((x) => x.lid === l.id && x.buyer === me.id)
      const cid = c?.id || rid()
      if (!c)
        upd((d) => d.convs.push({ id: cid, lid: l.id, buyer: me.id, seller: l.seller, msgs: [] }))
      go('/msgs/' + cid)
    })
  const set = (f) => upd((d) => f(d.listings.find((x) => x.id === l.id)))
  const sim = db.listings
    .filter((x) => x.cat === l.cat && x.id !== l.id && x.status === 'active')
    .slice(0, 4)
  const d = l.desc,
    long = d.length > 220
  const B = {
    sold: 'This item has been sold.',
    reserved: 'This item is reserved by a buyer.',
    paused: 'Paused: only you can see this listing.',
    draft: 'Draft: not published yet.',
    review: 'Under review: not visible to others yet.',
    removed: 'Removed by moderation.',
  }[l.status]
  return (
    <>
      <div className="crumb">
        <a href="#/">Home</a> › <a href={'#/search?cat=' + encodeURIComponent(l.cat)}>{l.cat}</a> ›{' '}
        {l.title}
      </div>
      {B && (
        <div className="ban" role="alert">
          {B}
        </div>
      )}
      <div className="two">
        <div>
          <div className="gal" style={{ position: 'relative' }}>
            <img
              className="m"
              src={l.imgs[i]}
              alt={l.title}
              onClick={() => setFs(true)}
              onTouchStart={(e) => (tx.current = e.touches[0].clientX)}
              onTouchEnd={(e) => {
                const x = e.changedTouches[0].clientX - tx.current
                if (Math.abs(x) > 40) nx(x < 0 ? 1 : -1)
              }}
            />
            <span className="cnt">
              {i + 1} / {l.imgs.length}
            </span>
          </div>
          <div className="th">
            {l.imgs.map((m, k) => (
              <img
                key={k}
                src={m}
                alt={'Photo ' + (k + 1)}
                className={k === i ? 'on' : ''}
                onClick={() => setI(k)}
              />
            ))}
          </div>
          <h1 style={{ marginTop: 18 }}>{l.title}</h1>
          <span className={'st ' + l.status}>{l.status}</span>
          <h2>Details</h2>
          <dl className="at">
            <dt>Category</dt>
            <dd>{l.cat}</dd>
            <dt>Condition</dt>
            <dd>{l.cond}</dd>
            {l.brand && (
              <>
                <dt>Brand</dt>
                <dd>{l.brand}</dd>
              </>
            )}
            {l.size && (
              <>
                <dt>Size</dt>
                <dd>{l.size}</dd>
              </>
            )}
            {l.color && (
              <>
                <dt>Color</dt>
                <dd>{l.color}</dd>
              </>
            )}
            <dt>Location</dt>
            <dd>{l.city} (approximate)</dd>
            <dt>Shipping</dt>
            <dd>{l.ship ? 'Available' : 'Pickup only'}</dd>
          </dl>
          <h2>Description</h2>
          <p style={{ whiteSpace: 'pre-line' }}>{long && !more ? d.slice(0, 220) + '…' : d}</p>
          {long && (
            <button className="btn o sm" onClick={() => setMore(!more)}>
              {more ? 'Show less' : 'Show more'}
            </button>
          )}
        </div>
        <aside className="stick card pad">
          <div className="pr" style={{ fontSize: 30 }}>
            {eur(l.price)}
          </div>
          {l.neg && <div className="mu">Price negotiable</div>}
          <div className="row" style={{ margin: '14px 0' }}>
            <a href={'#/seller/' + l.seller} className="row">
              <span style={{ fontSize: 30 }}>👤</span>
              <span>
                <b>{s.name}</b>
                <br />
                <span className="mu">
                  {s.type === 'Pro' ? 'Professional' : 'Private'} · since {s.since || '2026'} ·{' '}
                  {s.rating ? `★ ${s.rating} (${s.reviews})` : 'New seller'}
                </span>
              </span>
            </a>
          </div>
          {own || adm ? (
            <div className="row">
              <a className="btn s sm" href={'#/edit/' + l.id}>
                Edit
              </a>
              {own && (
                <>
                  <button
                    className="btn o sm"
                    onClick={() =>
                      set((x) => {
                        x.status = x.status === 'paused' ? 'active' : 'paused'
                      })
                    }
                  >
                    {l.status === 'paused' ? 'Reactivate' : 'Pause'}
                  </button>
                  <button
                    className="btn o sm"
                    onClick={() => {
                      set((x) => {
                        x.status = 'sold'
                      })
                      toast('Marked as sold')
                    }}
                  >
                    Mark sold
                  </button>
                </>
              )}
              <button
                className="btn d sm"
                onClick={() => {
                  if (confirm('Delete this listing?')) {
                    upd((d) => {
                      d.listings = d.listings.filter((x) => x.id !== l.id)
                    })
                    toast('Listing deleted')
                    go('/me')
                  }
                }}
              >
                Delete
              </button>
            </div>
          ) : (
            <div className="hide-m">
              <button className="btn w" disabled={!live} onClick={contact}>
                ✉ Contact seller
              </button>
              <button
                className="btn s w"
                style={{ marginTop: 8 }}
                disabled={!live}
                onClick={() => need(() => setBuy(true))}
              >
                Buy now
              </button>
            </div>
          )}
          <div className="row" style={{ marginTop: 12 }}>
            <button className="btn o sm" onClick={tog}>
              {fav ? '❤️ Saved' : '🤍 Save'}
            </button>
            <button className="btn o sm" onClick={share}>
              Share
            </button>
            {!own && (
              <button className="btn o sm" onClick={() => need(() => setRep(true))}>
                Report
              </button>
            )}
          </div>
        </aside>
      </div>
      {!own && !adm && (
        <div className="bar">
          <button className="btn" disabled={!live} onClick={contact}>
            Contact
          </button>
          <button className="btn s" disabled={!live} onClick={() => need(() => setBuy(true))}>
            Buy now
          </button>
        </div>
      )}
      {sim.length > 0 && (
        <>
          <h2 style={{ marginTop: 30 }}>Similar listings</h2>
          <div className="grid">
            {sim.map((x) => (
              <Card key={x.id} l={x} />
            ))}
          </div>
        </>
      )}
      {fs && (
        <div
          className="lb"
          onClick={() => setFs(false)}
          onTouchStart={(e) => (tx.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            const x = e.changedTouches[0].clientX - tx.current
            if (Math.abs(x) > 40) nx(x < 0 ? 1 : -1)
          }}
        >
          <img src={l.imgs[i]} alt={l.title} onClick={(e) => e.stopPropagation()} />
          <button style={{ top: 16, right: 16 }} aria-label="Close" onClick={() => setFs(false)}>
            ✕
          </button>
          <button
            style={{ left: 16 }}
            aria-label="Previous"
            onClick={(e) => {
              e.stopPropagation()
              nx(-1)
            }}
          >
            ‹
          </button>
          <button
            style={{ right: 16 }}
            aria-label="Next"
            onClick={(e) => {
              e.stopPropagation()
              nx(1)
            }}
          >
            ›
          </button>
        </div>
      )}
      {rep && <Report l={l} close={() => setRep(false)} />}
      {buy && <Buy l={l} close={() => setBuy(false)} />}
    </>
  )
}
