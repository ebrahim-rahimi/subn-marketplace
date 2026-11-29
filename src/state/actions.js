// Pure mutators: they receive a draft copy of the database and change it in place.
export function toggleFavorite(d, uid, lid) {
  const list = d.favs[uid] || (d.favs[uid] = [])
  const i = list.indexOf(lid)
  if (i < 0) list.push(lid)
  else list.splice(i, 1)
}

export function setListingStatus(d, id, status) {
  const l = d.listings.find((x) => x.id === id)
  if (l) l.status = status
}
