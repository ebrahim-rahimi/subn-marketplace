import { useState, useEffect, useCallback } from 'react'
import { C } from '../state/StoreContext.js'
import { loadDb, saveDb } from '../state/storage.js'
import { seed } from '../data/seed.js'
import { Empty } from '../shared/ui/EmptyState.jsx'
import { Header } from '../shared/layout/Header.jsx'
import { Footer } from '../shared/layout/Footer.jsx'
import { Page } from '../features/content/StaticPage.jsx'
import { Home } from '../features/listings/HomePage.jsx'
import { Search } from '../features/listings/SearchPage.jsx'
import { Ad } from '../features/listings/ListingPage.jsx'
import { Sell } from '../features/listings/SellPage.jsx'
import { Seller } from '../features/sellers/SellerPage.jsx'
import { Favs } from '../features/favorites/FavoritesPage.jsx'
import { Msgs } from '../features/messaging/MessagesPage.jsx'
import { Account } from '../features/account/AccountPage.jsx'
import { Auth } from '../features/auth/AuthPage.jsx'
import { Admin } from '../features/admin/AdminPage.jsx'

export default function App() {
  const [db, setDb] = useState(() => loadDb() || seed()),
    [h, setH] = useState(location.hash.slice(1) || '/'),
    [tt, setTt] = useState('')
  useEffect(() => {
    if (!saveDb(db)) {
      setTt('Storage is full: your latest changes may not be saved. Remove photos or old listings.')
      setTimeout(() => setTt(''), 6000)
    }
  }, [db])
  useEffect(() => {
    const f = () => {
      setH(location.hash.slice(1) || '/')
      scrollTo(0, 0)
    }
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])
  const upd = useCallback(
    (fn) =>
      setDb((d) => {
        const n = structuredClone(d)
        fn(n)
        return n
      }),
    []
  )
  const toast = (m) => {
    setTt(m)
    setTimeout(() => setTt(''), 2600)
  }
  const go = (p, r) => (r ? location.replace('#' + p) : (location.hash = p))
  const me = db.users.find((u) => u.id === db.me) || null
  const [path, qs] = h.split('?'),
    q = new URLSearchParams(qs || ''),
    P = path.split('/').filter(Boolean)
  const prot = ['new', 'edit', 'favs', 'msgs', 'me', 'admin'].includes(P[0])
  useEffect(() => {
    const names = {
      search: 'Search',
      new: 'Sell an item',
      edit: 'Edit listing',
      favs: 'Favorites',
      msgs: 'Messages',
      me: 'My account',
      admin: 'Admin',
      login: 'Sign in',
      register: 'Create account',
      seller: 'Seller',
      page: 'Information',
    }
    const seg = h.split('?')[0].split('/').filter(Boolean)
    const title = seg[0] === 'ad' ? db.listings.find((l) => l.id === seg[1])?.title : names[seg[0]]
    document.title = title ? title + ' · SUBN' : 'SUBN – Buy and sell near you'
  }, [h, db.listings])
  let v
  if (prot && !me) v = <Auth mode="in" next={h} />
  else
    switch (P[0]) {
      case undefined:
        v = <Home />
        break
      case 'search':
        v = <Search q={q} />
        break
      case 'ad':
        v = <Ad id={P[1]} />
        break
      case 'seller':
        v = <Seller id={P[1]} />
        break
      case 'new':
        v = <Sell key="n" />
        break
      case 'edit':
        v = <Sell key={P[1]} id={P[1]} />
        break
      case 'favs':
        v = <Favs />
        break
      case 'msgs':
        v = <Msgs id={P[1]} />
        break
      case 'me':
        v = <Account q={q} />
        break
      case 'admin':
        v = <Admin />
        break
      case 'login':
        v = <Auth mode="in" next={q.get('next') || '/'} />
        break
      case 'register':
        v = <Auth mode="reg" next={q.get('next') || '/'} />
        break
      case 'page':
        v = <Page k={P[1]} />
        break
      default:
        v = <Empty t="Page not found" />
    }
  return (
    <C.Provider value={{ db, upd, me, toast, go, h }}>
      <Header />
      <main className="wrap" style={{ minHeight: '70vh' }}>
        {v}
      </main>
      <Footer />
      {tt && (
        <div className="toast" role="status">
          {tt}
        </div>
      )}
    </C.Provider>
  )
}
