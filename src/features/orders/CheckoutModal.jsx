import { useState } from 'react'
import { useC } from '../../state/StoreContext.js'
import { rid } from '../../shared/lib/id.js'
import { eur } from '../../shared/lib/format.js'

export function Buy({ l, close }) {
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
