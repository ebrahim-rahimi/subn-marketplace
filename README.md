# SUBN marketplace (front-end demo)

React + Vite. Data is kept in the browser (`localStorage`), so this is a demo without a server.

```
npm install     # once
npm run dev     # http://localhost:5173
npm run build   # production files in dist/
npm run lint    # ESLint
npm test        # Vitest unit tests
npm run format  # Prettier
```

## Install on mobile

SUBN is configured as an installable PWA. For a production-like install test, run `npm run build` and `npm run preview`, then open the preview URL in a supported browser. In Chrome or Edge, use the install icon in the address bar or the browser menu. On iPhone or iPad, open the site in Safari and choose **Share → Add to Home Screen**.

To install on a phone during development, run `npm run dev -- --host 0.0.0.0` and open the Network URL shown by Vite on a device connected to the same Wi-Fi. Browser installation requires HTTPS, except when testing on `localhost`; use the production preview over HTTPS to check installation on another device.

## Structure
- `src/app` – application shell and routing
- `src/features/<name>` – pages and components per feature (auth, listings, favorites, messaging, orders, account, sellers, moderation, admin, content)
- `src/state` – store context, storage, selectors and actions (shared data rules)
- `src/shared` – reusable UI (`ui`), layout (`layout`) and helpers (`lib`)
- `src/data` – constants and demo seed data
- `src/styles` – CSS files, imported in cascade order by `index.js`

Demo logins: anna@demo.app / demo123, admin@subn.app / admin123.
