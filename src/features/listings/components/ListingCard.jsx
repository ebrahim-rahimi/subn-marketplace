import { useC } from '../../../state/StoreContext.js'
import { eur } from '../../../shared/lib/format.js'

export function Card({ l }) {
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
