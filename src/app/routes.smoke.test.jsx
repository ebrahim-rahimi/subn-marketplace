import { describe, it, expect, beforeEach } from 'vitest'
import { renderToString } from 'react-dom/server'
import App from './App.jsx'
import { seed } from '../data/seed.js'
import { KEY } from '../data/constants.js'

const db = seed()
const ad = db.listings[0]
const html = (route, me = null) => {
  const store = JSON.stringify({ ...db, me })
  globalThis.localStorage = { getItem: (k) => (k === KEY ? store : null), setItem() {} }
  globalThis.location = { hash: '#' + route }
  return renderToString(<App />)
}

describe('every route renders without errors', () => {
  beforeEach(() => {
    globalThis.document = { title: '' }
  })
  const pub = [
    ['/', 'Latest listings'],
    ['/search?q=bike', 'result'],
    ['/search?cat=Fashion&min=10&max=100&sort=lo', 'Filters'],
    ['/search?q=zzzz', 'No results'],
    ['/ad/' + ad.id, ad.title],
    ['/ad/nope', 'Listing not found'],
    ['/seller/u1', 'Anna K.'],
    ['/page/terms', 'Terms of service'],
    ['/page/unknown', 'Page not found'],
    ['/login', 'Sign in'],
    ['/register', 'Create account'],
    ['/nowhere', 'Page not found'],
  ]
  it.each(pub)('guest %s', (route, text) => expect(html(route)).toContain(text))

  it.each(['/new', '/favs', '/msgs', '/me', '/admin'])('guest is asked to sign in on %s', (r) =>
    expect(html(r)).toContain('Sign in')
  )

  const priv = [
    ['/new', 'Create a listing'],
    ['/edit/' + ad.id, 'Edit listing'],
    ['/favs', 'Favorites'],
    ['/msgs', 'Messages'],
    ['/me', 'My account'],
    ['/me?tab=orders', 'No orders yet'],
    ['/me?tab=saved', 'No saved searches'],
    ['/me?tab=profile', 'Display name'],
  ]
  it.each(priv)('user u1 %s', (route, text) => expect(html(route, 'u1')).toContain(text))

  it('admin sees the dashboard, normal users do not', () => {
    expect(html('/admin', 'admin')).toContain('Admin dashboard')
    expect(html('/admin', 'u1')).toContain('Admins only')
  })
})
