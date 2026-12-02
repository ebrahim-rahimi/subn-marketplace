# SUBN marketplace: handover for the next developer or AI

Give this file together with the project folder (zip) to the next person or AI. Read it fully before changing anything.

## 1. Paste-ready prompt for another AI
> You are continuing an existing React + Vite marketplace front end called SUBN (a classifieds site like Kleinanzeigen/OLX). Read HANDOFF.md in the project root completely, then SMOKE_TEST.md and README.md. Work through section 6 ("Remaining work") in order, one phase at a time. Rules: keep every existing feature working, do not change the visual design unless the phase says so, add no new runtime dependencies without asking me, keep the project building after every change, and run `npm run lint`, `npm test` and `npm run build` after each phase and commit with git. Ask me before any decision listed in section 7. After each phase, report what changed and what is left.

## 2. What this project is
- A front-end-only demo of a second-hand marketplace. There is NO backend: all data lives in the browser (`localStorage`, key `subn.v1`). Passwords are stored in plain text, which is acceptable only for the demo.
- Stack: React 18, Vite 5, plain CSS, vite-plugin-pwa (installable app/offline cache). Dev tools: ESLint 9, Prettier, Vitest.
- Language: English. Currency: EUR. Brand colours: orange `#EC5C27`, dark teal `#284843`, cream `#F9EFE5` (tokens in `src/styles/tokens.css`). Font: Montserrat, self-hosted in `public/fonts` (no Google requests, for GDPR).
- Original product requirements: the owner's file `marketplace_clone_product_requirements.docx` (not included here; ask the owner for it).

## 3. Commands
```
npm install
npm run dev      # http://localhost:5173
npm run build    # output in dist/
npm run lint     # must report no errors or warnings
npm test         # 31 tests: state logic + render of every route as guest/user/admin
npm run format   # Prettier
```
Demo logins: `anna@demo.app` / `demo123` (private seller), `shop@demo.app` / `demo123` (professional seller), `admin@subn.app` / `admin123` (admin).

## 4. Structure
```
src/
  app/        App.jsx (state owner, hash router, intro video, toast), routes.smoke.test.jsx
  state/      StoreContext (useC), storage.js, selectors.js, actions.js, state.test.js
  data/       constants.js (categories, conditions, report reasons, static page text), seed.js (demo data)
  features/   auth, listings (Home, Search, Listing page, Sell form, ListingCard), favorites (+useFavorite),
              messaging, orders (CheckoutModal), account, sellers, moderation (ReportModal), admin, content
  shared/     ui (Logo, EmptyState, Modal, ErrorBoundary), layout (Header, Footer), lib (id, format)
  styles/     14 CSS files imported in cascade order by index.js (do not reorder)
public/       fonts, images (logo-SUBN.png), icons (PWA), animations (SUBN-Intro.mp4, 3 s)
```
Routing is hash-based (`#/search?q=bike`). Routes: `/`, `/search`, `/ad/:id`, `/seller/:id`, `/new`, `/edit/:id`, `/favs`, `/msgs[/:id]`, `/me?tab=listings|orders|saved|profile`, `/admin`, `/login`, `/register`, `/page/:about|help|terms|privacy|rules`. Protected: new, edit, favs, msgs, me, admin (guests see the sign-in form and return afterwards).

## 5. Data model (what a backend will need to provide)
- **user**: id, name, email, pw, role (`user`|`admin`), type (`Private`|`Pro`), city, since, rating, reviews, status (`ok`|`banned`)
- **listing**: id, title, desc, cat, price, cond (`New`|`Like new`|`Good`|`Fair`), brand, size, color, city, ship (bool), neg (bool), imgs[] (data URLs now), seller (user id), status (`active`|`paused`|`sold`|`reserved`|`draft`|`review`|`removed`), date
- **conversation**: id, lid, buyer, seller, arch, msgs[{from, text, t, read}]
- **order**: id, lid, title, buyer, seller, amount, fee (5%), ship (5.90 or 0), total, del (`pickup`|`ship`), status (`paid`|`shipped`|`delivered`|`cancelled`), date
- **report**: id, lid, by, reason, text, status (`open`|`dismissed`|`actioned`), date
- **saved search**: id, uid, qs (query string), label; **favorites**: map userId -> [listingId]; **me**: current user id
- Business rules currently in the UI: listings containing weapon/gun/counterfeit/fake go to status `review`; buying sets the listing `reserved`; delivery confirmation sets `sold`; cancelling an order re-activates the listing; banned users cannot sign in.

## 6. Remaining work (do in this order)
**Phase A: API boundary (most important).** Many pages still change data directly with `upd(d => ...)` (Sell, Account, Messages, Listing, Auth, Admin). Create `src/api/` with one function per operation (`login`, `register`, `logout`, `searchListings`, `getListing`, `createListing`, `updateListing`, `setListingStatus`, `deleteListing`, `toggleFavorite`, `sendMessage`, `markRead`, `placeOrder`, `advanceOrder`, `cancelOrder`, `createReport`, `saveSearch`, `updateProfile`, `exportData`, `deleteAccount`, admin actions). All must return Promises. Implement them on the current localStorage store (`localApi`). Pages must call only this layer. Behaviour must stay identical; extend the tests.
**Phase B: loading and error states.** Add a reusable spinner/skeleton, error message with "Try again", and use them on every async call (buttons disabled while saving, failed saves show a toast). Keep existing look.
**Phase C: visual and accessibility fixes (owner has approved the list, but show before/after screenshots):**
- Tablet breakpoint (about 600 to 1000 px); mobile filter sheet for the Search filters; Account and Admin tables must not overflow on phones (card layout or horizontal scroll).
- Colour contrast to WCAG AA: white text on orange buttons (about 3.6:1 now), grey `.mu` text, small orange text.
- Manual dark-mode toggle (currently follows the system only).
- Link every `<label>` to its input (`htmlFor`/`id`); keyboard support for the search suggestions and photo reorder arrows; focus trap and focus return in `Modal`, lightbox and intro.
- Replace the 50 inline `style={{...}}` objects with CSS classes.
**Phase D: API contract.** Write `docs/API.md` (or OpenAPI) from the Phase A functions: endpoints, request/response JSON, errors, auth, pagination, image upload, rate limits. This is what the backend engineers implement.
**Phase E: QA.** Run SMOKE_TEST.md on a real phone and in Chrome, Firefox, Safari; fix findings. Check the PWA install and that the intro plays once per session.
**Handover checklist (front end is "complete" when all are true):** Phases A to E done; lint, tests and build clean; no direct `upd(...)` calls outside `src/api/`; owner has signed off the decisions in section 7; `docs/API.md` exists.

## 7. Decisions still open (ask the owner)
1. Keep hash routes or switch to real URLs (`/ad/123`)? Real URLs need the `react-router-dom` dependency and server-side fallback; they matter for SEO.
2. English only, or add German? Euro only?
3. Payment provider and whether email verification is required (the demo only simulates checkout; no card data must ever be stored in the front end).
4. Real listing photos: emoji placeholders are used in the seed data; real images need backend storage.
5. Legal texts (terms, privacy) are placeholders and must be replaced after legal review.
6. Vector (SVG) logo: the current PNG was cut out of a JPG.

## 8. Known issues and notes
- Images are saved as base64 in `localStorage` (about 5 MB limit); the app shows a warning when storage is full. A backend removes this limit.
- The Fashion category emoji can be missing in some headless/Linux browsers; it renders on Windows/macOS.
- The intro video (3 s, `public/animations/SUBN-Intro.mp4`) is shortened from the owner's 10 s original; it plays once per browser session and can be skipped.
- Git history is included (`git log`); each phase is a separate commit and can be reverted.
- `dist/` and `node_modules/` are not part of the handover; run `npm install` and `npm run build`.
