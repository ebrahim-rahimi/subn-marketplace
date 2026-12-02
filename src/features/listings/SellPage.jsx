import { useState, useRef } from 'react'
import { useC } from '../../state/StoreContext.js'
import { CATS, CONDS } from '../../data/constants.js'
import { rid } from '../../shared/lib/id.js'
import { Empty } from '../../shared/ui/EmptyState.jsx'

function resizeImageToBlob(img, maxSide = 1200, quality = 0.8) {
  const k = Math.min(1, maxSide / Math.max(img.width, img.height))
  const c = document.createElement('canvas')
  c.width = Math.round(img.width * k)
  c.height = Math.round(img.height * k)
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
  return new Promise((resolve) => c.toBlob((b) => resolve(b), 'image/jpeg', quality))
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(String(r.result))
    r.onerror = () => reject(new Error('Failed to read image'))
    r.readAsDataURL(blob)
  })
}

export function Sell({ id }) {
  const { db, api, me, toast, go } = useC(),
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
    [er, setEr] = useState({}),
    [busy, setBusy] = useState(false)

  if (id && !ex) return <Empty t="Listing not found" />
  const s = (k, v) => setF((x) => ({ ...x, [k]: v }))

  const add = async (e) => {
    const files = [...(e.target.files || [])]
    e.target.value = ''
    if (!files.length) return

    setBusy(true)
    try {
      for (const file of files) {
        if (!file.type.startsWith('image/') || file.size > 8e6) {
          toast('Only image files under 8 MB')
          continue
        }
        const url = URL.createObjectURL(file)
        const img = await new Promise((r) => {
          const i = new Image()
          i.onload = () => r(i)
          i.onerror = () => r(null)
          i.src = url
        })
        URL.revokeObjectURL(url)
        if (!img) {
          toast('Not a valid image')
          continue
        }

        const blob = await resizeImageToBlob(img)
        if (!blob) {
          toast('Could not process image')
          continue
        }

        const uploadFile = new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', {
          type: 'image/jpeg',
        })
        const res =
          typeof api.uploadImage === 'function'
            ? await api.uploadImage(uploadFile)
            : { url: await blobToDataUrl(blob) }

        if (res?.url) {
          setF((x) => ({ ...x, imgs: [...x.imgs, res.url].slice(0, 10) }))
        }
      }
    } catch (err) {
      toast(err?.message || 'Image upload failed')
    } finally {
      setBusy(false)
    }
  }

  const mv = (a, b) =>
    setF((x) => {
      if (b < 0 || b >= x.imgs.length) return x
      const m = [...x.imgs],
        [p] = m.splice(a, 1)
      m.splice(b, 0, p)
      return { ...x, imgs: m }
    })

  const save = async (draft) => {
    if (busy) return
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

    setBusy(true)
    try {
      if (ex) {
        await api.updateListing(ex.id, l)
      } else {
        await api.createListing(l)
      }
      toast(draft ? 'Draft saved' : fl ? 'Sent for review' : 'Published')
      go(draft ? '/me' : '/ad/' + l.id)
    } catch (err) {
      toast(err?.message || 'Could not save listing')
    } finally {
      setBusy(false)
    }
  }

  const E = (k) => (er[k] ? 'er' : '')
  return (
    <div className="sell-wrap">
      <h1>{ex ? 'Edit listing' : 'Create a listing'}</h1>
      <div className={'card pad ' + E('imgs')}>
        <b>Photos ({f.imgs.length}/10)</b>{' '}
        <span className="mu">Drag or use arrows to reorder. First photo is the cover.</span>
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
                type="button"
                aria-label={'Delete photo ' + (k + 1)}
                disabled={busy}
                onClick={() => setF((x) => ({ ...x, imgs: x.imgs.filter((_, j) => j !== k) }))}
              >
                ✕
              </button>
              <span className="l">
                <button
                  type="button"
                  className="mv-btn"
                  aria-label={'Move photo ' + (k + 1) + ' left'}
                  disabled={busy || k === 0}
                  onClick={() => mv(k, k - 1)}
                >
                  ‹
                </button>{' '}
                {k + 1}{' '}
                <button
                  type="button"
                  className="mv-btn"
                  aria-label={'Move photo ' + (k + 1) + ' right'}
                  disabled={busy || k === f.imgs.length - 1}
                  onClick={() => mv(k, k + 1)}
                >
                  ›
                </button>
              </span>
            </div>
          ))}
        </div>
        <input
          id="sell-photos"
          type="file"
          accept="image/*"
          multiple
          onChange={add}
          disabled={busy}
          aria-label="Add photos"
        />
        {er.imgs && <div className="err">Add at least one photo</div>}
      </div>
      <div className={E('title')}>
        <label htmlFor="sell-title">Title *</label>
        <input
          id="sell-title"
          maxLength="80"
          value={f.title}
          aria-invalid={!!er.title}
          onChange={(e) => s('title', e.target.value)}
          disabled={busy}
        />
      </div>
      <div className={E('desc')}>
        <label htmlFor="sell-desc">Description *</label>
        <textarea
          id="sell-desc"
          rows="5"
          value={f.desc}
          aria-invalid={!!er.desc}
          onChange={(e) => s('desc', e.target.value)}
          disabled={busy}
        />
      </div>
      <div className="row">
        <div className={'sp ' + E('cat')}>
          <label htmlFor="sell-cat">Category *</label>
          <select
            id="sell-cat"
            value={f.cat}
            aria-invalid={!!er.cat}
            onChange={(e) => s('cat', e.target.value)}
            disabled={busy}
          >
            <option value="">Select</option>
            {CATS.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className={'sp ' + E('cond')}>
          <label htmlFor="sell-cond">Condition *</label>
          <select
            id="sell-cond"
            value={f.cond}
            aria-invalid={!!er.cond}
            onChange={(e) => s('cond', e.target.value)}
            disabled={busy}
          >
            <option value="">Select</option>
            {CONDS.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="row">
        <div className={'sp ' + E('price')}>
          <label htmlFor="sell-price">Price (€) *</label>
          <input
            id="sell-price"
            type="number"
            min="0"
            step="0.01"
            value={f.price}
            aria-invalid={!!er.price}
            onChange={(e) => s('price', e.target.value)}
            disabled={busy}
          />
        </div>
        <div className={'sp ' + E('city')}>
          <label htmlFor="sell-city">City *</label>
          <input
            id="sell-city"
            value={f.city}
            aria-invalid={!!er.city}
            onChange={(e) => s('city', e.target.value)}
            disabled={busy}
          />
        </div>
      </div>
      <div className="row">
        <div className="sp">
          <label htmlFor="sell-brand">Brand</label>
          <input
            id="sell-brand"
            value={f.brand}
            onChange={(e) => s('brand', e.target.value)}
            disabled={busy}
          />
        </div>
        <div className="sp">
          <label htmlFor="sell-size">Size</label>
          <input
            id="sell-size"
            value={f.size}
            onChange={(e) => s('size', e.target.value)}
            disabled={busy}
          />
        </div>
        <div className="sp">
          <label htmlFor="sell-color">Color</label>
          <input
            id="sell-color"
            value={f.color}
            onChange={(e) => s('color', e.target.value)}
            disabled={busy}
          />
        </div>
      </div>
      <label className="row" htmlFor="sell-ship">
        <input
          id="sell-ship"
          type="checkbox"
          checked={f.ship}
          onChange={(e) => s('ship', e.target.checked)}
          disabled={busy}
        />{' '}
        Shipping available
      </label>
      <label className="row" htmlFor="sell-neg">
        <input
          id="sell-neg"
          type="checkbox"
          checked={f.neg}
          onChange={(e) => s('neg', e.target.checked)}
          disabled={busy}
        />{' '}
        Price negotiable
      </label>
      <div className="row sell-actions">
        <button type="button" className="btn" onClick={() => save(false)} disabled={busy}>
          {busy ? 'Saving...' : ex && ex.status !== 'draft' ? 'Save changes' : 'Publish'}
        </button>
        <button type="button" className="btn o" onClick={() => save(true)} disabled={busy}>
          Save draft
        </button>
      </div>
    </div>
  )
}