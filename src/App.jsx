import { useState, useEffect, useRef, createContext, useContext } from 'react'
import { CATS, IC, CONDS, REASONS, KEY, TXT } from './data/constants.js'
import { rid } from './shared/lib/id.js'
import { eur } from './shared/lib/format.js'
import { seed } from './data/seed.js'
const load = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY))
  } catch {
    return null
  }
}
const C = createContext(),
  useC = () => useContext(C)
const Logo = ({ s = 34 }) => (
  <span className="logo">
    <svg width={s} height={s} viewBox="0 0 40 40" aria-hidden>
      <rect width="40" height="40" rx="10" fill="#EC5C27" />
      <path
        d="M27 13c-2-2-10-3-11 2-1 5 11 2 10 8-1 5-9 4-12 1"
        stroke="#F9EFE5"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
    <b>SUBN</b>
  </span>
)
const Empty = ({ t, a }) => (
  <div className="emp">
    <h2>{t}</h2>
    {a || (
      <a className="btn" href="#/">
        Back to home
      </a>
    )}
  </div>
)

export default function App() {
  const [db, setDb] = useState(() => load() || seed()),
    [h, setH] = useState(location.hash.slice(1) || '/'),
    [tt, setTt] = useState('')
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(db))
    } catch {}
  }, [db])
  useEffect(() => {
    const f = () => {
      setH(location.hash.slice(1) || '/')
      scrollTo(0, 0)
    }
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])
  const upd = (fn) =>
    setDb((d) => {
      const n = structuredClone(d)
      fn(n)
      return n
    })
  const toast = (m) => {
    setTt(m)
    setTimeout(() => setTt(''), 2600)
  }
  const go = (p, r) => (r ? location.replace('#' + p) : (location.hash = p))
  const me = db.users.find((u) => u.id === db.me) || null
  const [path, qs] = h.split('?'),
    q = new URLSearchParams(qs || ''),
    P = path.split('/').filter(Boolean)
  const prot = ['new', 'edit', 'favs', 'msgs', 'me', 'admin'].includes(P[0])
  let v
  if (prot && !me) v = <Auth mode="in" next={h} />
  else
    switch (P[0]) {
      case undefined:
        v = <Home />
        break
      case 'search':
        v = <Search q={q} />
        break
      case 'ad':
        v = <Ad id={P[1]} />
        break
      case 'seller':
        v = <Seller id={P[1]} />
        break
      case 'new':
        v = <Sell key="n" />
        break
      case 'edit':
        v = <Sell key={P[1]} id={P[1]} />
        break
      case 'favs':
        v = <Favs />
        break
      case 'msgs':
        v = <Msgs id={P[1]} />
        break
      case 'me':
        v = <Account q={q} />
        break
      case 'admin':
        v = <Admin />
        break
      case 'login':
        v = <Auth mode="in" next={q.get('next') || '/'} />
        break
      case 'register':
        v = <Auth mode="reg" next={q.get('next') || '/'} />
        break
      case 'page':
        v = <Page k={P[1]} />
        break
      default:
        v = <Empty t="Page not found" />
    }
  return (
    <C.Provider value={{ db, upd, me, toast, go, h }}>
      <Header />
      <main className="wrap" style={{ minHeight: '70vh' }}>
        {v}
      </main>
      <Footer />
      {tt && (
        <div className="toast" role="status">
          {tt}
        </div>
      )}
    </C.Provider>
  )
}

function Header() {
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
const Footer = () => (
  <footer>
    <div className="in">
      <div>
        <Logo />
        <p className="mu" style={{ color: '#F9EFE5aa' }}>
          Buy and sell near you.
        </p>
      </div>
      <div>
        <b>SUBN</b>
        <a href="#/page/about">About us</a>
        <a href="#/page/help">Help center</a>
      </div>
      <div>
        <b>Legal</b>
        <a href="#/page/terms">Terms of service</a>
        <a href="#/page/privacy">Privacy policy</a>
        <a href="#/page/rules">Prohibited items</a>
      </div>
    </div>
  </footer>
)
const Page = ({ k }) => {
  const t = TXT[k]
  return t ? (
    <div style={{ maxWidth: 680 }}>
      <h1>{t[0]}</h1>
      <p>{t[1]}</p>
    </div>
  ) : (
    <Empty t="Page not found" />
  )
}

function Card({ l }) {
  const { db, upd, me, go, toast } = useC(),
    f = me && (db.favs[me.id] || []).includes(l.id)
  const tog = (e) => {
    e.preventDefault()
    if (!me) {
      toast('Sign in to save favorites')
      return go('/login?next=' + encodeURIComponent('/ad/' + l.id))
    }
    upd((d) => {
      const a = d.favs[me.id] || (d.favs[me.id] = [])
      const i = a.indexOf(l.id)
      i < 0 ? a.push(l.id) : a.splice(i, 1)
    })
  }
  return (
    <div className="card">
      <a href={'#/ad/' + l.id}>
        <img src={l.imgs[0]} alt="" loading="lazy" />
        <div className="b">
          <div className="pr">{eur(l.price)}</div>
          <div style={{ fontWeight: 600 }}>{l.title}</div>
          <div className="mu">
            {l.city} · {l.cond}
          </div>
        </div>
      </a>
      <button
        className="hrt"
        aria-label={f ? 'Remove favorite' : 'Add favorite'}
        aria-pressed={!!f}
        onClick={tog}
      >
        {f ? '❤️' : '🤍'}
      </button>
    </div>
  )
}

function Home() {
  const { db } = useC(),
    [v, setV] = useState(''),
    a = db.listings.filter((l) => l.status === 'active').sort((x, y) => y.date - x.date)
  return (
    <>
      <div className="hero">
        <h1>Find it. Sell it. Near you.</h1>
        <p>Thousands of second-hand deals from people in your city.</p>
        <form
          className="sb"
          style={{ maxWidth: 560 }}
          onSubmit={(e) => {
            e.preventDefault()
            location.hash = '/search?q=' + encodeURIComponent(v)
          }}
        >
          <input
            aria-label="Search"
            placeholder="Try “bike” or “iPhone”"
            value={v}
            onChange={(e) => setV(e.target.value)}
          />
          <button className="btn">Search</button>
        </form>
      </div>
      <div className="cg">
        {CATS.map((c) => (
          <a key={c} href={'#/search?cat=' + encodeURIComponent(c)}>
            <span>{IC[c]}</span>
            {c}
          </a>
        ))}
      </div>
      <h2>Latest listings</h2>
      <div className="grid">
        {a.slice(0, 8).map((l) => (
          <Card key={l.id} l={l} />
        ))}
      </div>
      <div className="hero" style={{ marginTop: 24, background: 'var(--or)' }}>
        <h2>Have something to sell?</h2>
        <p>Publish a listing in two minutes. It’s free.</p>
        <a className="btn s" href="#/new">
          Create a listing
        </a>
      </div>
    </>
  )
}

function Search({ q }) {
  const { db, upd, me, go, toast, h } = useC(),
    [n, setN] = useState(12),
    g = (k) => q.get(k) || ''
  const set = (k, v) => {
    const u = new URLSearchParams(q)
    v ? u.set(k, v) : u.delete(k)
    go('/search?' + u, 1)
  }
  const st = (l) => db.users.find((u) => u.id === l.seller)?.type
  let r = db.listings.filter(
    (l) =>
      l.status === 'active' &&
      (!g('q') ||
        (l.title + l.desc + l.brand + l.color).toLowerCase().includes(g('q').toLowerCase())) &&
      (!g('cat') || l.cat === g('cat')) &&
      (!g('min') || l.price >= +g('min')) &&
      (!g('max') || l.price <= +g('max')) &&
      (!g('cond') || l.cond === g('cond')) &&
      (!g('city') || l.city.toLowerCase().includes(g('city').toLowerCase())) &&
      (!g('ship') || l.ship) &&
      (!g('st') || st(l) === g('st'))
  )
  const so = g('sort') || 'new'
  r.sort((a, b) =>
    so === 'lo' ? a.price - b.price : so === 'hi' ? b.price - a.price : b.date - a.date
  )
  const save = () => {
    if (!me) {
      toast('Sign in to save searches')
      return go('/login?next=' + encodeURIComponent(h))
    }
    upd((d) =>
      d.saved.push({
        id: rid(),
        uid: me.id,
        qs: q.toString(),
        label: g('q') || g('cat') || 'All listings',
      })
    )
    toast('Search saved')
  }
  return (
    <div className="flt">
      <aside className="card pad">
        <h3>Filters</h3>
        <label>Category</label>
        <select value={g('cat')} onChange={(e) => set('cat', e.target.value)}>
          <option value="">All</option>
          {CATS.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <label>Price (€)</label>
        <div className="row">
          <input
            aria-label="Min price"
            type="number"
            min="0"
            placeholder="Min"
            style={{ width: 90 }}
            value={g('min')}
            onChange={(e) => set('min', e.target.value)}
          />
          <input
            aria-label="Max price"
            type="number"
            min="0"
            placeholder="Max"
            style={{ width: 90 }}
            value={g('max')}
            onChange={(e) => set('max', e.target.value)}
          />
        </div>
        <label>Condition</label>
        <select value={g('cond')} onChange={(e) => set('cond', e.target.value)}>
          <option value="">Any</option>
          {CONDS.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <label>Seller type</label>
        <select value={g('st')} onChange={(e) => set('st', e.target.value)}>
          <option value="">Any</option>
          <option>Private</option>
          <option>Pro</option>
        </select>
        <label>City</label>
        <input
          value={g('city')}
          onChange={(e) => set('city', e.target.value)}
          placeholder="e.g. Berlin"
        />
        <label className="row">
          <input
            type="checkbox"
            style={{ width: 'auto' }}
            checked={!!g('ship')}
            onChange={(e) => set('ship', e.target.checked ? '1' : '')}
          />{' '}
          Shipping available
        </label>
        <button
          className="btn o w"
          style={{ marginTop: 12 }}
          onClick={() => go('/search?q=' + encodeURIComponent(g('q')), 1)}
        >
          Reset filters
        </button>
      </aside>
      <section>
        <div className="row">
          <h2 className="sp">
            {r.length} result{r.length !== 1 && 's'}
            {g('q') && ` for “${g('q')}”`}
          </h2>
          <button className="btn o sm" onClick={save}>
            🔔 Save search
          </button>
          <select
            style={{ width: 'auto' }}
            aria-label="Sort"
            value={so}
            onChange={(e) => set('sort', e.target.value)}
          >
            <option value="new">Newest</option>
            <option value="lo">Price: low to high</option>
            <option value="hi">Price: high to low</option>
          </select>
        </div>
        {r.length ? (
          <>
            <div className="grid" style={{ marginTop: 12 }}>
              {r.slice(0, n).map((l) => (
                <Card key={l.id} l={l} />
              ))}
            </div>
            {n < r.length && (
              <p style={{ textAlign: 'center' }}>
                <button className="btn o" onClick={() => setN(n + 12)}>
                  Load more
                </button>
              </p>
            )}
          </>
        ) : (
          <Empty t="No results" a={<p>Try fewer filters or a different keyword.</p>} />
        )}
      </section>
    </div>
  )
}

function Ad({ id }) {
  const { db, upd, me, toast, go, h } = useC(),
    [i, setI] = useState(0),
    [fs, setFs] = useState(false),
    [more, setMore] = useState(false),
    [rep, setRep] = useState(false),
    [buy, setBuy] = useState(false)
  const l = db.listings.find((x) => x.id === id),
    tx = useRef(0)
  useEffect(() => {
    setI(0)
  }, [id])
  useEffect(() => {
    if (!fs) return
    const k = (e) => {
      if (e.key === 'Escape') setFs(false)
      if (e.key === 'ArrowRight') nx(1)
      if (e.key === 'ArrowLeft') nx(-1)
    }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  })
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
  const fav = me && (db.favs[me.id] || []).includes(l.id),
    live = l.status === 'active'
  const tog = () =>
    need(() =>
      upd((d) => {
        const a = d.favs[me.id] || (d.favs[me.id] = [])
        const k = a.indexOf(l.id)
        k < 0 ? a.push(l.id) : a.splice(k, 1)
      })
    )
  const share = async () => {
    const u = location.href
    try {
      if (navigator.share) await navigator.share({ title: l.title, url: u })
      else {
        await navigator.clipboard.writeText(u)
        toast('Link copied')
      }
    } catch {}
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

function Report({ l, close }) {
  const { upd, me, toast } = useC(),
    [r, setR] = useState(REASONS[0]),
    [t, setT] = useState('')
  return (
    <div className="mod" onClick={close}>
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault()
          upd((d) =>
            d.reports.push({
              id: rid(),
              lid: l.id,
              by: me.id,
              reason: r,
              text: t,
              status: 'open',
              date: Date.now(),
            })
          )
          toast('Report sent to moderators')
          close()
        }}
        role="dialog"
        aria-label="Report listing"
      >
        <h2>Report this listing</h2>
        <label>Reason</label>
        <select value={r} onChange={(e) => setR(e.target.value)}>
          {REASONS.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <label>Details</label>
        <textarea rows="3" value={t} onChange={(e) => setT(e.target.value)} />
        <div className="row" style={{ marginTop: 14 }}>
          <button className="btn">Send report</button>
          <button type="button" className="btn o" onClick={close}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}

function Buy({ l, close }) {
  const { upd, me, toast, go } = useC(),
    [dl, setDl] = useState('pickup'),
    sh = dl === 'ship' ? 5.9 : 0,
    fee = +(l.price * 0.05).toFixed(2),
    tot = l.price + sh + fee
  const pay = () => {
    upd((d) => {
      d.orders.push({
        id: rid(),
        lid: l.id,
        title: l.title,
        buyer: me.id,
        seller: l.seller,
        amount: l.price,
        fee,
        ship: sh,
        total: tot,
        status: 'paid',
        del: dl,
        date: Date.now(),
      })
      d.listings.find((x) => x.id === l.id).status = 'reserved'
    })
    toast('Order placed (demo payment)')
    go('/me?tab=orders')
  }
  return (
    <div className="mod" onClick={close}>
      <div onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Checkout">
        <h2>Checkout</h2>
        <b>{l.title}</b>
        <label>Delivery</label>
        <select value={dl} onChange={(e) => setDl(e.target.value)}>
          <option value="pickup">Local pickup (free)</option>
          {l.ship && <option value="ship">Shipping (+€5.90)</option>}
        </select>
        <table>
          <tbody>
            <tr>
              <td>Item</td>
              <td>{eur(l.price)}</td>
            </tr>
            <tr>
              <td>Buyer protection (5%)</td>
              <td>{eur(fee)}</td>
            </tr>
            <tr>
              <td>Delivery</td>
              <td>{eur(sh)}</td>
            </tr>
            <tr>
              <td>
                <b>Total</b>
              </td>
              <td>
                <b>{eur(tot)}</b>
              </td>
            </tr>
          </tbody>
        </table>
        <p className="mu">Demo checkout: no real payment is taken and no card data is stored.</p>
        <div className="row">
          <button className="btn" onClick={pay}>
            Pay {eur(tot)}
          </button>
          <button className="btn o" onClick={close}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}

function Seller({ id }) {
  const { db } = useC(),
    s = db.users.find((u) => u.id === id)
  if (!s) return <Empty t="Seller not found" />
  const a = db.listings.filter((l) => l.seller === id && l.status === 'active')
  return (
    <>
      <div className="card pad row">
        <span style={{ fontSize: 50 }}>👤</span>
        <div>
          <h1 style={{ margin: 0 }}>{s.name}</h1>
          <div className="mu">
            {s.type === 'Pro' ? 'Professional seller' : 'Private seller'} · member since{' '}
            {s.since || 2026} · {s.city || 'Germany'} ·{' '}
            {s.rating ? `★ ${s.rating} (${s.reviews} reviews)` : 'No reviews yet'}
          </div>
        </div>
      </div>
      <h2>
        {a.length} active listing{a.length !== 1 && 's'}
      </h2>
      <div className="grid">
        {a.map((l) => (
          <Card key={l.id} l={l} />
        ))}
      </div>
    </>
  )
}

function Favs() {
  const { db, me } = useC(),
    a = (db.favs[me.id] || []).map((i) => db.listings.find((l) => l.id === i)).filter(Boolean)
  return (
    <>
      <h1>Favorites</h1>
      {a.length ? (
        <div className="grid">
          {a.map((l) => (
            <div key={l.id}>
              {l.status !== 'active' && <span className={'st ' + l.status}>{l.status}</span>}
              <Card l={l} />
            </div>
          ))}
        </div>
      ) : (
        <Empty
          t="No favorites yet"
          a={
            <a className="btn" href="#/">
              Browse listings
            </a>
          }
        />
      )}
    </>
  )
}

function Msgs({ id }) {
  const { db, upd, me } = useC(),
    [t, setT] = useState('')
  const mine = db.convs.filter((c) => (c.buyer === me.id || c.seller === me.id) && !c.arch),
    c = mine.find((x) => x.id === id)
  useEffect(() => {
    if (c && c.msgs.some((x) => x.from !== me.id && !x.read))
      upd((d) =>
        d.convs
          .find((x) => x.id === id)
          .msgs.forEach((x) => {
            if (x.from !== me.id) x.read = 1
          })
      )
  }, [id, c?.msgs.length])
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
                u = k.msgs.filter((x) => x.from !== me.id && !x.read).length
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

function Sell({ id }) {
  const { db, upd, me, toast, go } = useC(),
    ex = db.listings.find((l) => l.id === id && (l.seller === me.id || me.role === 'admin')),
    dr = useRef(null)
  const [f, setF] = useState(
      ex || {
        title: '',
        desc: '',
        cat: '',
        price: '',
        cond: '',
        brand: '',
        size: '',
        color: '',
        city: me.city || '',
        ship: false,
        neg: false,
        imgs: [],
      }
    ),
    [er, setEr] = useState({})
  if (id && !ex) return <Empty t="Listing not found" />
  const s = (k, v) => setF((x) => ({ ...x, [k]: v }))
  const add = async (e) => {
    for (const file of e.target.files) {
      if (!file.type.startsWith('image/') || file.size > 8e6) {
        toast('Only image files under 8 MB')
        continue
      }
      const img = await new Promise((r) => {
        const i = new Image()
        i.onload = () => r(i)
        i.onerror = () => r(null)
        i.src = URL.createObjectURL(file)
      })
      if (!img) {
        toast('Not a valid image')
        continue
      }
      const k = Math.min(1, 1200 / Math.max(img.width, img.height)),
        c = document.createElement('canvas')
      c.width = img.width * k
      c.height = img.height * k
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      setF((x) => ({ ...x, imgs: [...x.imgs, c.toDataURL('image/jpeg', 0.8)].slice(0, 10) }))
    }
    e.target.value = ''
  }
  const mv = (a, b) =>
    setF((x) => {
      if (b < 0 || b >= x.imgs.length) return x
      const m = [...x.imgs],
        [p] = m.splice(a, 1)
      m.splice(b, 0, p)
      return { ...x, imgs: m }
    })
  const save = (draft) => {
    const e = {}
    if (!f.title.trim()) e.title = 1
    if (!f.desc.trim()) e.desc = 1
    if (!f.cat) e.cat = 1
    if (f.price === '' || +f.price < 0) e.price = 1
    if (!f.cond) e.cond = 1
    if (!f.city.trim()) e.city = 1
    if (!f.imgs.length) e.imgs = 1
    setEr(draft ? {} : e)
    if (!draft && Object.keys(e).length) return toast('Please fix the highlighted fields')
    const fl = /weapon|gun|counterfeit|fake/i.test(f.title + f.desc),
      l = {
        ...f,
        price: +f.price || 0,
        status: draft ? 'draft' : fl ? 'review' : 'active',
        seller: ex?.seller || me.id,
        id: ex?.id || rid(),
        date: ex?.date || Date.now(),
      }
    upd((d) => {
      const i = d.listings.findIndex((x) => x.id === l.id)
      i < 0 ? d.listings.unshift(l) : (d.listings[i] = l)
    })
    toast(draft ? 'Draft saved' : fl ? 'Sent for review' : 'Published')
    go(draft ? '/me' : '/ad/' + l.id)
  }
  const E = (k) => (er[k] ? 'er' : '')
  return (
    <div style={{ maxWidth: 680 }}>
      <h1>{ex ? 'Edit listing' : 'Create a listing'}</h1>
      <div className={'card pad ' + E('imgs')}>
        <b>Photos ({f.imgs.length}/10)</b>{' '}
        <span className="mu">Drag to reorder. First photo is the cover.</span>
        <div className="ups">
          {f.imgs.map((m, k) => (
            <div
              key={k}
              draggable
              onDragStart={() => (dr.current = k)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => mv(dr.current, k)}
            >
              <img src={m} alt={'Photo ' + (k + 1)} />
              <button
                aria-label="Delete photo"
                onClick={() => setF((x) => ({ ...x, imgs: x.imgs.filter((_, j) => j !== k) }))}
              >
                ✕
              </button>
              <span className="l">
                <a onClick={() => mv(k, k - 1)} style={{ cursor: 'pointer' }}>
                  ‹
                </a>{' '}
                {k + 1}{' '}
                <a onClick={() => mv(k, k + 1)} style={{ cursor: 'pointer' }}>
                  ›
                </a>
              </span>
            </div>
          ))}
        </div>
        <input type="file" accept="image/*" multiple onChange={add} aria-label="Add photos" />
        {er.imgs && <div className="err">Add at least one photo</div>}
      </div>
      <div className={E('title')}>
        <label>Title *</label>
        <input maxLength="80" value={f.title} onChange={(e) => s('title', e.target.value)} />
      </div>
      <div className={E('desc')}>
        <label>Description *</label>
        <textarea rows="5" value={f.desc} onChange={(e) => s('desc', e.target.value)} />
      </div>
      <div className="row">
        <div className={'sp ' + E('cat')}>
          <label>Category *</label>
          <select value={f.cat} onChange={(e) => s('cat', e.target.value)}>
            <option value="">Select</option>
            {CATS.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className={'sp ' + E('cond')}>
          <label>Condition *</label>
          <select value={f.cond} onChange={(e) => s('cond', e.target.value)}>
            <option value="">Select</option>
            {CONDS.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="row">
        <div className={'sp ' + E('price')}>
          <label>Price (€) *</label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={f.price}
            onChange={(e) => s('price', e.target.value)}
          />
        </div>
        <div className={'sp ' + E('city')}>
          <label>City *</label>
          <input value={f.city} onChange={(e) => s('city', e.target.value)} />
        </div>
      </div>
      <div className="row">
        <div className="sp">
          <label>Brand</label>
          <input value={f.brand} onChange={(e) => s('brand', e.target.value)} />
        </div>
        <div className="sp">
          <label>Size</label>
          <input value={f.size} onChange={(e) => s('size', e.target.value)} />
        </div>
        <div className="sp">
          <label>Color</label>
          <input value={f.color} onChange={(e) => s('color', e.target.value)} />
        </div>
      </div>
      <label className="row">
        <input
          type="checkbox"
          style={{ width: 'auto' }}
          checked={f.ship}
          onChange={(e) => s('ship', e.target.checked)}
        />{' '}
        Shipping available
      </label>
      <label className="row">
        <input
          type="checkbox"
          style={{ width: 'auto' }}
          checked={f.neg}
          onChange={(e) => s('neg', e.target.checked)}
        />{' '}
        Price negotiable
      </label>
      <div className="row" style={{ marginTop: 18 }}>
        <button className="btn" onClick={() => save(false)}>
          {ex && ex.status !== 'draft' ? 'Save changes' : 'Publish'}
        </button>
        <button className="btn o" onClick={() => save(true)}>
          Save draft
        </button>
      </div>
    </div>
  )
}

function Account({ q }) {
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

function Auth({ mode, next }) {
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

function Admin() {
  const { db, upd, me, toast } = useC(),
    [t, setT] = useState('stats')
  if (me.role !== 'admin') return <Empty t="Admins only" />
  const sl = (id, s) =>
    upd((d) => {
      d.listings.find((l) => l.id === id).status = s
    })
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
          <Empty t="No reports" a={<span />} />
        ))}
    </>
  )
}
