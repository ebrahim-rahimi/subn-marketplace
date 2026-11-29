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

## Structure
- `src/app` – application shell and routing
- `src/features/<name>` – pages and components per feature (auth, listings, favorites, messaging, orders, account, sellers, moderation, admin, content)
- `src/state` – store context, storage, selectors and actions (shared data rules)
- `src/shared` – reusable UI (`ui`), layout (`layout`) and helpers (`lib`)
- `src/data` – constants and demo seed data
- `src/styles` – CSS files, imported in cascade order by `index.js`

Demo logins: anna@demo.app / demo123, admin@subn.app / admin123.
