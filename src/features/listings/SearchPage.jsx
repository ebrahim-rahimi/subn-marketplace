import { useState, useEffect } from 'react'
import { sellerType } from '../../state/selectors.js'
import { useC } from '../../state/StoreContext.js'
import { CATS, CONDS } from '../../data/constants.js'
import { rid } from '../../shared/lib/id.js'
import { Empty } from '../../shared/ui/EmptyState.jsx'
import { Card } from './components/ListingCard.jsx'

export function Search({ q }) {
  const { db, upd, me, go, toast, h } = useC(),
    [n, setN] = useState(12),
    g = (k) => q.get(k) || ''
  const query = q.toString()
  useEffect(() => setN(12), [query]) // new filters start again at the first page
  const set = (k, v) => {
    const u = new URLSearchParams(q)
    v ? u.set(k, v) : u.delete(k)
    go('/search?' + u, 1)
  }
  const st = (l) => sellerType(db, l)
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
