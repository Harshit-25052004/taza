# Taza me — Static Site

This is a fully static, frontend-only build of the Taza me e-commerce site.
**All backend integration has been removed.** There is no Express API, no
MongoDB, and no network calls of any kind at runtime — the entire app runs
in the browser.

## What changed

- The original app talked to a `@workspace/api-client-react` package, which
  called a real Express/MongoDB backend (`artifacts/api-server`).
- That package has been replaced with a local, in-browser mock
  (`src/lib/mock-api/`) that exposes the **exact same hooks** (`useListProducts`,
  `useGetCart`, `useLoginUser`, `useProcessCheckout`, etc.), so none of the
  page components had to change.
- Instead of `fetch()`, the mock layer reads/writes a small JSON "database"
  kept in `localStorage` (key `taza_mock_db_v1`). Products, users, carts, and
  orders all live there and persist across page reloads in the same browser.
- Authentication is simulated with a simple base64 token (no real server, so
  no real security — this is a front-end demo, not a production auth system).
- Checkout/payment is simulated exactly the way the original dummy-Stripe
  logic worked (card `4000 0000 0000 0002` simulates a decline; any other
  number "succeeds").

## Demo accounts

- **Admin:** `admin@tazame.com` / `admin123` → unlocks `/admin`
- **Customer:** `demo@tazame.com` / `demo1234`
- Or just click "Create Account" to register a new (local-only) account.

## Coupon codes

`TAZAME15` (15% off) and `WELCOME10` (10% off) work in the cart, same as before.

## Running it

```bash
npm install
npm run dev      # local dev server
npm run build    # outputs static files to dist/ — upload anywhere
npm run preview  # preview the production build locally
```

The `dist/` folder after `npm run build` is a plain static site — drop it on
Netlify, Vercel, GitHub Pages, S3, or any static host with no server required.

## Notes

- Data is per-browser (via `localStorage`), not shared between visitors/devices.
- Clearing site data / localStorage resets the catalog, accounts, and orders
  back to the seeded demo state.
