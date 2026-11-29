# Smoke test (run after every refactor step)
1. `npm run build` succeeds; `npm run dev` opens the site without console errors.
2. Home: hero search works, category tiles open Search, "Create a listing" opens login when signed out.
3. Search: keyword, each filter, sorting, Reset filters, Load more, Save search (signed in).
4. Listing: gallery thumbnails, fullscreen (arrows/Esc/swipe), Show more, favorite, share, report, similar listings.
5. Sign in anna@demo.app / demo123 -> Contact seller (auto-reply after 1.5 s) -> Messages unread count, archive.
6. Buy now -> checkout -> Account > Orders: mark shipped / confirm delivery / cancel.
7. Sell: add photos, reorder, delete, validation errors, Save draft, Publish, Edit, Pause, Sold, Duplicate, Delete.
8. Account: Saved searches, Profile save, Export data. Register a new user; sign out; sign in again.
9. Admin (admin@subn.app / admin123): stats, suspend user (login blocked), approve/remove listing, handle report.
10. Reload the page: data persists. Dark mode follows the system setting.
