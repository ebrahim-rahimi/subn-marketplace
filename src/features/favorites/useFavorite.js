import { useC } from '../../state/StoreContext.js'
import { isFavorite } from '../../state/selectors.js'
import { toggleFavorite } from '../../state/actions.js'

// Shared favorite toggle. Guests are sent to sign-in and returned to `next` afterwards.
export function useFavorite(listingId, next, guestMessage = 'Please sign in first') {
  const { db, upd, me, toast, go } = useC()
  const isFav = isFavorite(db, me?.id, listingId)
  const toggle = () => {
    if (!me) {
      toast(guestMessage)
      go('/login?next=' + encodeURIComponent(next))
      return
    }
    upd((d) => toggleFavorite(d, me.id, listingId))
  }
  return { isFav, toggle }
}
