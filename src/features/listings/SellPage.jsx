import { useState, useRef } from 'react'
import { useC } from '../../state/StoreContext.js'
import { CATS, CONDS } from '../../data/constants.js'
import { rid } from '../../shared/lib/id.js'
import { Empty } from '../../shared/ui/EmptyState.jsx'

export function Sell({ id }) {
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
