# AGENTS.md

## Commands
- Install with `npm install`; this repo uses `package-lock.json` and has no workspace config.
- Run the app with `npm run dev` (Vite).
- Production verification is `npm run build`; there are no configured lint, test, formatter, or typecheck scripts.
- Preview a built app with `npm run preview` after `npm run build`.

## App Wiring
- Entry is `index.html` -> `/index.jsx` -> `App.jsx`; routes are defined directly in `App.jsx` with `react-router-dom` `BrowserRouter`.
- Pages live in `pages/`; shared UI lives in `components/`; product/gallery fixtures live in `data/`.
- `CartProvider` from `context/CartContext.jsx` wraps the whole app in `App.jsx`; cart consumers use `useCart()` and Indonesian state/action names (`keranjang`, `tambahProduk`, `kurangiProduk`, etc.).
- `Keranjang` is always mounted from `App.jsx` as a fixed cart panel, not per-page UI.

## Repo Quirks
- Styling is mostly inline React styles plus global rules in `index.css`; preserve the existing warm brown/cream visual language unless intentionally redesigning.
- Global responsive helpers are `.desktop-only` and `.mobile-only` in `index.css` using a 768px breakpoint.
- Fonts are loaded in `index.html`: `Fraunces` for headings and `DM Sans` for body text.
- The navbar logo expects `public/Royal.jpeg` and references it as `/Royal.jpeg`.
- Checkout loads Midtrans sandbox Snap from `https://app.sandbox.midtrans.com/snap/snap.js`; it requires `VITE_MIDTRANS_CLIENT_KEY` and posts to `${VITE_BACKEND_URL}/api/bayar` from `components/TombolBayar.jsx`.
- Product prices and checkout totals are formatted for `id-ID` / `IDR`; product objects are expected to include `id`, `nama`, `harga`, `kategori`, `deskripsi`, `src`, and `alt`.
