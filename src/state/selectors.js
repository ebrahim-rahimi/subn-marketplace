export const userById = (db, id) => db.users.find((u) => u.id === id)
export const sellerType = (db, listing) => userById(db, listing.seller)?.type
export const isFavorite = (db, uid, lid) => !!uid && (db.favs[uid] || []).includes(lid)
export const unreadIn = (conv, uid) => conv.msgs.filter((m) => m.from !== uid && !m.read).length
export const unreadTotal = (db, uid) =>
  db.convs
    .filter((c) => c.buyer === uid || c.seller === uid)
    .reduce((sum, c) => sum + unreadIn(c, uid), 0)
