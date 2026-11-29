import { describe, it, expect } from 'vitest'
import { seed } from '../data/seed.js'
import { toggleFavorite, setListingStatus } from './actions.js'
import { isFavorite, sellerType, unreadIn, unreadTotal } from './selectors.js'

describe('seed data', () => {
  it('has users, listings with photos and an admin', () => {
    const db = seed()
    expect(db.users.some((u) => u.role === 'admin')).toBe(true)
    expect(db.listings.length).toBeGreaterThan(5)
    expect(db.listings.every((l) => l.imgs.length > 0 && l.status === 'active')).toBe(true)
  })
})
describe('actions', () => {
  it('toggles a favorite on and off', () => {
    const db = seed()
    toggleFavorite(db, 'u1', 'x')
    expect(isFavorite(db, 'u1', 'x')).toBe(true)
    toggleFavorite(db, 'u1', 'x')
    expect(isFavorite(db, 'u1', 'x')).toBe(false)
  })
  it('changes a listing status and ignores unknown ids', () => {
    const db = seed()
    const id = db.listings[0].id
    setListingStatus(db, id, 'sold')
    setListingStatus(db, 'missing', 'sold')
    expect(db.listings[0].status).toBe('sold')
  })
})
describe('selectors', () => {
  it('counts unread messages for one user only', () => {
    const db = seed()
    db.convs.push({
      id: 'c',
      lid: 'l',
      buyer: 'u1',
      seller: 'u2',
      msgs: [{ from: 'u2', read: 0 }, { from: 'u1' }, { from: 'u2', read: 1 }],
    })
    expect(unreadIn(db.convs[0], 'u1')).toBe(1)
    expect(unreadTotal(db, 'u1')).toBe(1)
    expect(unreadTotal(db, 'u2')).toBe(1)
    expect(unreadTotal(db, 'admin')).toBe(0)
  })
  it('finds the seller type', () => {
    const db = seed()
    expect(sellerType(db, { seller: 'u2' })).toBe('Pro')
  })
})
