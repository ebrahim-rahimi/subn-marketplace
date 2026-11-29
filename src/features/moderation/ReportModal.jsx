import { useState } from 'react'
import { useC } from '../../state/StoreContext.js'
import { REASONS } from '../../data/constants.js'
import { rid } from '../../shared/lib/id.js'

export function Report({ l, close }) {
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
