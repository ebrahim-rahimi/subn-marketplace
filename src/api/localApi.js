// src/api/localApi.js
const REVIEW_WORDS = ['weapon', 'gun', 'counterfeit', 'fake']

function needsReview(title = '', desc = '') {
  const hay = `${title} ${desc}`.toLowerCase()
  return REVIEW_WORDS.some((w) => hay.includes(w))
}

export function createLocalApi({ getDb, upd }) {
  const runMutate = (fn) =>
    new Promise((resolve, reject) => {
      try {
        let result
        upd((d) => {
          result = fn(d)
        })
        resolve(result)
      } catch (err) {
        reject(err instanceof Error ? err : new Error(String(err)))
      }
    })

  return {
    async login({ email, pw }) {
      const db = getDb()
      const user = db.users.find(
        (u) => u.email.toLowerCase() === String(email || '').trim().toLowerCase() && u.pw === pw
      )
      if (!user) throw new Error('Invalid email or password.')
      if (user.status === 'banned') throw new Error('This account has been suspended.')
      return runMutate((d) => {
        d.me = user.id
        return d.users.find((u) => u.id === user.id)
      })
    },

    async register(newUser) {
      return runMutate((d) => {
        const exists = d.users.some(
          (u) => u.email.toLowerCase() === String(newUser.email || '').trim().toLowerCase()
        )
        if (exists) throw new Error('An account with this email already exists.')
        d.users.push(newUser)
        d.me = newUser.id
        return newUser
      })
    },

    async logout() {
      return runMutate((d) => {
        d.me = null
      })
    },

    async searchListings(filterFn) {
      const db = getDb()
      return typeof filterFn === 'function' ? db.listings.filter(filterFn) : [...db.listings]
    },

    async getListing(id) {
      const db = getDb()
      return db.listings.find((l) => l.id === id) || null
    },

    async createListing(listing) {
      return runMutate((d) => {
        const status =
          listing.status === 'draft'
            ? 'draft'
            : needsReview(listing.title, listing.desc)
              ? 'review'
              : listing.status || 'active'
        const item = { ...listing, status }
        d.listings.unshift(item)
        return item
      })
    },

    async updateListing(id, patch) {
      return runMutate((d) => {
        const idx = d.listings.findIndex((l) => l.id === id)
        if (idx < 0) throw new Error('Listing not found.')
        const merged = { ...d.listings[idx], ...patch }
        if (merged.status !== 'draft' && needsReview(merged.title, merged.desc)) {
          merged.status = 'review'
        }
        d.listings[idx] = merged
        return merged
      })
    },

    async setListingStatus(id, status) {
      return runMutate((d) => {
        const l = d.listings.find((x) => x.id === id)
        if (!l) throw new Error('Listing not found.')
        l.status = status
        return l
      })
    },

    async deleteListing(id) {
      return runMutate((d) => {
        d.listings = d.listings.filter((l) => l.id !== id)
      })
    },

    async uploadImage(file) {
      if (typeof file === 'string') return { url: file }
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve({ url: String(reader.result) })
        reader.onerror = () => reject(new Error('Failed to read image file'))
        reader.readAsDataURL(file)
      })
    },

    async toggleFavorite(uid, lid) {
      return runMutate((d) => {
        const list = d.favs[uid] || (d.favs[uid] = [])
        const i = list.indexOf(lid)
        if (i < 0) list.push(lid)
        else list.splice(i, 1)
        return [...list]
      })
    },

    async sendMessage({ convId, newConv, msg }) {
      return runMutate((d) => {
        let conv = convId ? d.convs.find((c) => c.id === convId) : null
        if (!conv && newConv) {
          conv = { ...newConv, msgs: [] }
          d.convs.unshift(conv)
        }
        if (!conv) throw new Error('Conversation not found.')
        conv.msgs.push(msg)
        return conv
      })
    },

    async markRead(convId, uid) {
      return runMutate((d) => {
        const conv = d.convs.find((c) => c.id === convId)
        if (!conv) return
        conv.msgs.forEach((m) => {
          if (m.from !== uid) m.read = true
        })
      })
    },

    async archiveConversation(convId) {
      return runMutate((d) => {
        const conv = d.convs.find((x) => x.id === convId)
        if (!conv) throw new Error('Conversation not found.')
        conv.arch = 1
        return conv
      })
    },

    async placeOrder(order) {
      return runMutate((d) => {
        const listing = d.listings.find((l) => l.id === order.lid)
        if (!listing) throw new Error('Listing not found.')
        d.orders.unshift(order)
        listing.status = 'reserved'
        return order
      })
    },

    async advanceOrder(orderId, nextStatus) {
      return runMutate((d) => {
        const order = d.orders.find((o) => o.id === orderId)
        if (!order) throw new Error('Order not found.')
        order.status = nextStatus
        if (nextStatus === 'delivered') {
          const listing = d.listings.find((l) => l.id === order.lid)
          if (listing) listing.status = 'sold'
        }
        return order
      })
    },

    async cancelOrder(orderId) {
      return runMutate((d) => {
        const order = d.orders.find((o) => o.id === orderId)
        if (!order) throw new Error('Order not found.')
        order.status = 'cancelled'
        const listing = d.listings.find((l) => l.id === order.lid)
        if (listing && listing.status === 'reserved') listing.status = 'active'
        return order
      })
    },

    async createReport(report) {
      return runMutate((d) => {
        d.reports.unshift(report)
        return report
      })
    },

    async saveSearch(savedSearch) {
      return runMutate((d) => {
        d.saved = d.saved || []
        d.saved.unshift(savedSearch)
        return savedSearch
      })
    },

    async updateProfile(uid, patch) {
      return runMutate((d) => {
        const u = d.users.find((x) => x.id === uid)
        if (!u) throw new Error('User not found.')
        Object.assign(u, patch)
        return u
      })
    },

    async exportData(uid) {
      const db = getDb()
      return {
        user: db.users.find((u) => u.id === uid) || null,
        listings: db.listings.filter((l) => l.seller === uid),
        orders: db.orders.filter((o) => o.buyer === uid || o.seller === uid),
        favs: db.favs[uid] || [],
      }
    },

    async deleteAccount(uid) {
      return runMutate((d) => {
        d.users = d.users.filter((u) => u.id !== uid)
        d.listings = d.listings.filter((l) => l.seller !== uid)
        delete d.favs[uid]
        if (d.me === uid) d.me = null
      })
    },

    // Admin helpers
    async setUserStatus(uid, status) {
      return runMutate((d) => {
        const u = d.users.find((x) => x.id === uid)
        if (!u) throw new Error('User not found.')
        u.status = status
        if (status === 'banned' && d.me === uid) d.me = null
        return u
      })
    },

    async resolveReport(reportId, status) {
      return runMutate((d) => {
        const r = d.reports.find((x) => x.id === reportId)
        if (!r) throw new Error('Report not found.')
        r.status = status
        return r
      })
    },
  }
}