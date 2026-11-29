import { useState } from 'react'
import { useC } from '../../state/StoreContext.js'
import { CATS, IC } from '../../data/constants.js'
import { Card } from './components/ListingCard.jsx'

export function Home() {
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
