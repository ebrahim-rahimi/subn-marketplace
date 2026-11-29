import { eur } from '../../../shared/lib/format.js'
import { useFavorite } from '../../favorites/useFavorite.js'

export function Card({ l }) {
  const { isFav: f, toggle } = useFavorite(l.id, '/ad/' + l.id, 'Sign in to save favorites')
  const tog = (e) => {
    e.preventDefault()
    toggle()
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
