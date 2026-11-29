import { useC } from '../../state/StoreContext.js'
import { Empty } from '../../shared/ui/EmptyState.jsx'
import { Card } from '../listings/components/ListingCard.jsx'

export function Favs() {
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
