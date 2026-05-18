# AGENTS.md

## Commands
- Install frontend with `npm install` and backend with `npm --prefix backend install`; this repo has separate frontend/backend lockfiles and no workspace config.
- Run the frontend with `npm run dev` (Vite) and backend with `npm run backend:dev` (Express).
- Production verification is `npm run build`; there are no configured lint, test, formatter, or typecheck scripts.
- Preview a built app with `npm run preview` after `npm run build`.

## App Wiring
- Entry is `index.html` -> `/index.jsx` -> `App.jsx`; routes are defined directly in `App.jsx` with `react-router-dom` `BrowserRouter`.
- Pages live in `pages/`; admin pages live in `pages/admin/`; shared UI lives in `components/`; product/gallery fixtures live in `data/`.
- Backend APIs live separately in `backend/src/`; SQLite data is configured through `backend/.env` and defaults to `backend/data/royal-snack.sqlite`.
- `CartProvider` from `context/CartContext.jsx` wraps the whole app in `App.jsx`; cart consumers use `useCart()` and Indonesian state/action names (`keranjang`, `tambahProduk`, `kurangiProduk`, etc.).
- `Keranjang` is mounted from `App.jsx` as a fixed cart panel on public routes; admin routes hide public navbar/footer/cart.

## Repo Quirks
- Styling is mostly inline React styles plus global rules in `index.css`; preserve the existing warm brown/cream visual language unless intentionally redesigning.
- Global responsive helpers are `.desktop-only` and `.mobile-only` in `index.css` using a 768px breakpoint.
- Fonts are loaded in `index.html`: `Fraunces` for headings and `DM Sans` for body text.
- The navbar logo expects `public/Royal.jpeg` and references it as `/Royal.jpeg`.
- Checkout uses bank transfer orders through the Express API. Customers upload `bukti pembayaran` on `/orders/:orderCode` and admins confirm it from `/admin`.
- Client-side order history lives at `/orders` and is associated by a random `royal_client_id` browser cookie, not by login or invasive device fingerprinting.
- Product prices and checkout totals are formatted for `id-ID` / `IDR`; product objects are expected to include `id`, `nama`, `harga`, `kategori`, `deskripsi`, `src`, `alt`, `stock`, and `active`.
