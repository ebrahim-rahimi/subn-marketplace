import { useC } from '../../state/StoreContext.js'
import { Empty } from '../../shared/ui/EmptyState.jsx'
import { Card } from '../listings/components/ListingCard.jsx'

export function Seller({ id }) {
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
