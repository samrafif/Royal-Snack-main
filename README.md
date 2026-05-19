# Royal Snack Ecommerce

Royal Snack is a full-stack ecommerce application for snack products. It uses a Vite React frontend and a separate Express backend with SQLite. The checkout flow uses bank transfer payment, customer proof upload (`bukti pembayaran`), and admin-side confirmation.

Royal Snack adalah aplikasi ecommerce full-stack untuk produk camilan. Aplikasi ini menggunakan frontend Vite React dan backend Express terpisah dengan SQLite. Alur checkout menggunakan pembayaran transfer bank, upload bukti pembayaran oleh pelanggan, dan konfirmasi dari panel admin.

---

## Bahasa Indonesia

### Fitur

- Storefront publik dengan gaya visual Royal Snacks berwarna coklat hangat dan krem.
- Katalog produk dimuat dari backend, dengan fallback data statis jika backend belum berjalan.
- Keranjang belanja client-side dengan kontrol jumlah dan penyimpanan `localStorage`.
- Checkout transfer bank tanpa ketergantungan payment gateway.
- Pembuatan pesanan dengan validasi harga dan stok dari server.
- Halaman detail pesanan dengan instruksi rekening transfer.
- Upload bukti pembayaran berupa gambar atau PDF.
- Dashboard admin untuk review pesanan dan konfirmasi pembayaran.
- Manajemen produk admin untuk tambah, edit, nonaktifkan, stok, dan status aktif produk.
- Riwayat pesanan pelanggan di `/orders` menggunakan ID acak pada cookie browser, tanpa login.
- Database SQLite yang dapat dikonfigurasi melalui environment backend.
- Dependency frontend dan backend dipisah.

### Teknologi

- Frontend: React 18, Vite, React Router DOM, React Icons.
- Backend: Express, SQLite, JWT, bcryptjs, multer, CORS, dotenv.
- Database: SQLite secara default, disimpan di `backend/data/`.
- Styling: mayoritas inline style React ditambah helper global di `index.css`.

### Struktur Proyek

```text
Royal-Snack-main/
  App.jsx
  index.jsx
  index.html
  index.css
  package.json
  .env.example
  AGENTS.md
  README.md
  components/
    Footer.jsx
    Keranjang.jsx
    Navbar.jsx
    PageHeader.jsx
    ProductCard.jsx
    TombolBayar.jsx
  context/
    CartContext.jsx
  data/
    galleryData.js
    productsData.js
  pages/
    AboutPage.jsx
    CheckoutPage.jsx
    ContactPage.jsx
    GalleryPage.jsx
    HomePage.jsx
    OrdersPage.jsx
    OrderStatusPage.jsx
    ProductsPage.jsx
    admin/
      AdminDashboardPage.jsx
      AdminLoginPage.jsx
  public/
    Royal.jpeg
  utils/
    api.js
    clientFingerprint.js
  backend/
    package.json
    .env.example
    src/
      server.js
      db/
        database.js
        productsSeed.js
      middleware/
        auth.js
      routes/
        admin.js
        public.js
    data/
      .gitkeep
    uploads/
      .gitkeep
```

### Kebutuhan Sistem

- Node.js sudah terinstall.
- npm sudah terinstall.
- Terminal Windows, macOS, atau Linux.

Proyek ini memiliki lockfile frontend dan backend terpisah. Proyek ini bukan npm workspace.

### Instalasi

Install dependency frontend:

```bash
npm install
```

Install dependency backend:

```bash
npm --prefix backend install
```

### Konfigurasi Environment

Buat file `.env` frontend dari `.env.example`:

```bash
cp .env.example .env
```

Isi `.env` frontend:

```env
VITE_API_URL=http://localhost:4000
```

Buat file `.env` backend dari `backend/.env.example`:

```bash
cp backend/.env.example backend/.env
```

Isi `backend/.env`:

```env
PORT=4000
FRONTEND_ORIGIN=http://localhost:5173
DATABASE_CLIENT=sqlite
DATABASE_URL=./data/royal-snack.sqlite
JWT_SECRET=change-this-secret
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
BANK_NAME=Bank Royal Snack
BANK_ACCOUNT_NUMBER=0000000000
BANK_ACCOUNT_HOLDER=Royal Snack
```

Catatan penting untuk production:

- Ubah `JWT_SECRET` sebelum deploy.
- Ubah `ADMIN_PASSWORD` sebelum deploy.
- Ganti detail rekening bank dengan rekening bisnis asli.
- Jangan commit file `.env` asli.

### Menjalankan Aplikasi

Jalankan backend:

```bash
npm run backend:dev
```

Jalankan frontend di terminal lain:

```bash
npm run dev
```

URL default local:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:4000`
- Login admin: `http://localhost:5173/admin/login`

### Build Dan Preview

Build frontend:

```bash
npm run build
```

Preview hasil build frontend:

```bash
npm run preview
```

Jalankan backend tanpa watch mode:

```bash
npm run backend:start
```

### Route Publik

- `/`: halaman utama.
- `/about`: halaman tentang bisnis.
- `/products`: katalog produk.
- `/gallery`: halaman galeri.
- `/contact`: halaman kontak.
- `/checkout`: form checkout untuk isi keranjang saat ini.
- `/orders`: riwayat pesanan untuk cookie browser saat ini.
- `/orders/:orderCode`: detail status pesanan, instruksi transfer, dan upload bukti pembayaran.

### Route Admin

- `/admin/login`: halaman login admin.
- `/admin`: dashboard admin, manajemen pesanan, konfirmasi pembayaran, dan manajemen produk.

Credential admin default dibuat dari env backend saat database pertama kali dibuat:

```text
Username: admin
Password: admin123
```

Ubah nilai tersebut di `backend/.env` sebelum aplikasi digunakan di luar development lokal.

### Alur Pelanggan

1. Pelanggan membuka `/products`.
2. Pelanggan menambahkan produk ke keranjang.
3. Keranjang disimpan di `localStorage` browser.
4. Pelanggan menekan tombol checkout dari panel keranjang.
5. Pelanggan mengisi nama, nomor HP, email, alamat, dan catatan opsional.
6. Frontend mengirim ID produk dan jumlah ke backend.
7. Backend memvalidasi produk aktif, stok, dan harga terbaru.
8. Backend membuat pesanan dengan status `MENUNGGU_BUKTI`.
9. Pelanggan diarahkan ke `/orders/:orderCode`.
10. Pelanggan melakukan transfer ke rekening bank yang dikonfigurasi.
11. Pelanggan mengupload `bukti pembayaran`.
12. Status pesanan berubah menjadi `MENUNGGU_KONFIRMASI`.
13. Admin memeriksa bukti pembayaran dan mengonfirmasi pembayaran.

### Alur Admin

1. Admin membuka `/admin/login`.
2. Admin login menggunakan credential dari env backend.
3. Dashboard admin menampilkan total pesanan, jumlah menunggu bukti, jumlah perlu konfirmasi, dan omzet terkonfirmasi.
4. Admin membuka pesanan dan memeriksa bukti pembayaran.
5. Admin dapat mengonfirmasi pembayaran dengan mengubah status ke `DIBAYAR`.
6. Admin dapat memperbarui status pesanan ke `DIPROSES`, `DIKIRIM`, `SELESAI`, atau `DIBATALKAN`.
7. Admin dapat membuat, mengedit, menonaktifkan, dan mengatur stok produk.

### Status Pesanan

- `MENUNGGU_BUKTI`: pesanan dibuat, pelanggan belum upload bukti.
- `MENUNGGU_KONFIRMASI`: bukti sudah diupload, menunggu review admin.
- `DIBAYAR`: pembayaran sudah dikonfirmasi admin.
- `DIPROSES`: pesanan sedang disiapkan.
- `DIKIRIM`: pesanan sudah dikirim.
- `SELESAI`: pesanan selesai.
- `DIBATALKAN`: pesanan dibatalkan.

### Riwayat Pesanan Client-Side

Halaman `/orders` menampilkan pesanan yang terkait dengan browser saat ini. Fitur ini tidak memerlukan login.

Cara kerjanya:

- `utils/clientFingerprint.js` membaca cookie `royal_client_id`.
- Jika cookie belum ada, frontend membuat ID acak menggunakan `crypto.randomUUID()`.
- Cookie disimpan dengan `SameSite=Lax`, `Path=/`, dan masa aktif panjang.
- Checkout mengirim ID acak ini sebagai `clientFingerprint`.
- Backend menyimpannya di kolom `orders.client_fingerprint`.
- `/api/orders?clientFingerprint=...` hanya mengembalikan pesanan yang cocok dengan ID tersebut.

Privasi dan batasan:

- Ini bukan device fingerprinting invasif.
- Ini hanya ID acak di cookie browser.
- Siapa pun yang memakai profil browser yang sama dapat melihat riwayat pesanan browser tersebut.
- Jika cookie dihapus, asosiasi riwayat pesanan otomatis akan hilang.
- URL detail `/orders/:orderCode` tetap dapat digunakan jika pelanggan menyimpan kode pesanan.

### API Backend

Base URL saat development:

```text
http://localhost:4000
```

Endpoint publik:

```text
GET    /api/health
GET    /api/products
GET    /api/products/:id
GET    /api/payment-info
POST   /api/orders
GET    /api/orders?clientFingerprint=<client-id>
GET    /api/orders/:orderCode
POST   /api/orders/:orderCode/payment-proof
```

Endpoint admin:

```text
POST   /api/admin/login
GET    /api/admin/me
GET    /api/admin/dashboard
GET    /api/admin/orders
GET    /api/admin/orders/:id
PATCH  /api/admin/orders/:id/status
GET    /api/admin/products
POST   /api/admin/products
PATCH  /api/admin/products/:id
DELETE /api/admin/products/:id
```

### Contoh Request API

Cek health backend:

```bash
curl http://localhost:4000/api/health
```

List produk:

```bash
curl http://localhost:4000/api/products
```

Buat pesanan:

```bash
curl -X POST http://localhost:4000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customer": {
      "name": "Nama Customer",
      "phone": "08123456789",
      "email": "customer@example.com",
      "address": "Alamat customer"
    },
    "clientFingerprint": "browser-cookie-id",
    "items": [
      { "id": 2, "qty": 1 }
    ],
    "notes": "Catatan opsional"
  }'
```

List riwayat pesanan untuk browser client:

```bash
curl "http://localhost:4000/api/orders?clientFingerprint=browser-cookie-id"
```

Login admin:

```bash
curl -X POST http://localhost:4000/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{ "username": "admin", "password": "admin123" }'
```

Update status pesanan dengan JWT:

```bash
curl -X PATCH http://localhost:4000/api/admin/orders/1/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{ "status": "DIBAYAR" }'
```

### Database

SQLite dikonfigurasi melalui `backend/.env`:

```env
DATABASE_CLIENT=sqlite
DATABASE_URL=./data/royal-snack.sqlite
```

Backend membuat tabel secara otomatis saat startup. Backend juga melakukan seed produk awal dan admin pertama jika database masih kosong.

Tabel utama:

- `admins`: akun admin dengan password hash bcrypt.
- `products`: katalog produk, URL gambar, harga, stok, dan status aktif.
- `orders`: data pelanggan, snapshot rekening pembayaran, status, path bukti pembayaran, dan ID browser client.
- `order_items`: snapshot produk pada setiap item pesanan.

File database hasil generate diabaikan oleh git:

```text
backend/data/*.sqlite
backend/data/*.sqlite-*
```

### Upload

File bukti pembayaran diupload ke:

```text
backend/uploads/
```

Tipe file yang diterima:

- JPEG
- PNG
- WEBP
- PDF

Ukuran maksimal file:

```text
5 MB
```

File upload disajikan oleh backend melalui:

```text
/uploads/<filename>
```

File upload diabaikan oleh git kecuali `backend/uploads/.gitkeep`.

### State Frontend

Keranjang dikelola oleh `context/CartContext.jsx` dan disimpan di:

```text
localStorage key: royal_keranjang
```

Cookie riwayat pesanan client:

```text
cookie: royal_client_id
```

Token auth admin disimpan di:

```text
localStorage key: royal_admin_token
```

### Catatan Styling

- Aplikasi menggunakan warna coklat hangat, krem, dan karamel.
- Sebagian besar style berada langsung di komponen React.
- Helper responsive global berada di `index.css`.
- `.desktop-only` dan `.mobile-only` memakai breakpoint 768px.
- Grid tambahan collapse di bawah 860px.
- Font dimuat di `index.html`: `Fraunces` untuk heading dan `DM Sans` untuk body text.

### Verifikasi

Pemeriksaan yang direkomendasikan setelah perubahan:

```bash
npm run build
npm audit --omit=dev
npm --prefix backend audit --omit=dev
```

Pemeriksaan manual:

- Jalankan backend dan frontend.
- Buka `/products` dan tambahkan produk ke keranjang.
- Checkout dan buat pesanan.
- Pastikan redirect ke `/orders/:orderCode`.
- Upload bukti pembayaran.
- Login sebagai admin dan konfirmasi pembayaran.
- Buka `/orders` di browser yang sama dan pastikan pesanan muncul.
- Buka `/orders` di profil browser lain atau setelah menghapus cookie dan pastikan pesanan tidak muncul otomatis.

### Troubleshooting

Backend belum berjalan:

```text
Halaman produk akan menampilkan produk fallback statis, tetapi checkout dan aksi pesanan membutuhkan backend.
```

Login admin gagal:

```text
Cek ADMIN_USERNAME dan ADMIN_PASSWORD di backend/.env. Jika database sudah dibuat, mengubah env tidak otomatis mengubah admin yang sudah diseed.
```

Database SQLite berisi data lama:

```text
Stop backend lalu hapus backend/data/royal-snack.sqlite. Backend akan membuat ulang dan melakukan seed saat start berikutnya.
```

Upload bukti pembayaran gagal:

```text
Cek tipe dan ukuran file. Hanya JPEG, PNG, WEBP, dan PDF hingga 5 MB yang diterima.
```

Riwayat pesanan kosong:

```text
Halaman /orders bergantung pada cookie royal_client_id. Jika cookie dihapus atau memakai browser/perangkat lain, pesanan sebelumnya tidak muncul otomatis.
```

Frontend tidak bisa menghubungi backend:

```text
Cek VITE_API_URL di .env dan FRONTEND_ORIGIN di backend/.env.
```
---

## English

### Features

- Public storefront with warm brown/cream Royal Snacks visual style.
- Product catalog loaded from the backend, with static fallback data if the backend is not running.
- Client-side cart with quantity controls and `localStorage` persistence.
- Bank transfer checkout, no payment gateway dependency.
- Order creation with server-side price and stock validation.
- Customer order detail page with bank account instructions.
- Payment proof upload for image or PDF files.
- Admin dashboard for order review and payment confirmation.
- Admin product management with create, edit, deactivate, stock, and active status controls.
- Client-side order history at `/orders` using a random browser cookie ID, without login.
- SQLite database configurable through backend environment variables.
- Separate frontend and backend dependency trees.

### Tech Stack

- Frontend: React 18, Vite, React Router DOM, React Icons.
- Backend: Express, SQLite, JWT, bcryptjs, multer, CORS, dotenv.
- Database: SQLite by default, stored under `backend/data/`.
- Styling: mostly inline React styles plus global helpers in `index.css`.

### Project Structure

```text
Royal-Snack-main/
  App.jsx
  index.jsx
  index.html
  index.css
  package.json
  .env.example
  AGENTS.md
  README.md
  components/
    Footer.jsx
    Keranjang.jsx
    Navbar.jsx
    PageHeader.jsx
    ProductCard.jsx
    TombolBayar.jsx
  context/
    CartContext.jsx
  data/
    galleryData.js
    productsData.js
  pages/
    AboutPage.jsx
    CheckoutPage.jsx
    ContactPage.jsx
    GalleryPage.jsx
    HomePage.jsx
    OrdersPage.jsx
    OrderStatusPage.jsx
    ProductsPage.jsx
    admin/
      AdminDashboardPage.jsx
      AdminLoginPage.jsx
  public/
    Royal.jpeg
  utils/
    api.js
    clientFingerprint.js
  backend/
    package.json
    .env.example
    src/
      server.js
      db/
        database.js
        productsSeed.js
      middleware/
        auth.js
      routes/
        admin.js
        public.js
    data/
      .gitkeep
    uploads/
      .gitkeep
```

### Requirements

- Node.js installed.
- npm installed.
- Windows, macOS, or Linux terminal.

This project has separate frontend and backend lockfiles. It is not configured as an npm workspace.

### Installation

Install frontend dependencies:

```bash
npm install
```

Install backend dependencies:

```bash
npm --prefix backend install
```

### Environment Configuration

Create a frontend `.env` file from `.env.example`:

```bash
cp .env.example .env
```

Frontend `.env`:

```env
VITE_API_URL=http://localhost:4000
```

Create a backend `.env` file from `backend/.env.example`:

```bash
cp backend/.env.example backend/.env
```

Backend `.env`:

```env
PORT=4000
FRONTEND_ORIGIN=http://localhost:5173
DATABASE_CLIENT=sqlite
DATABASE_URL=./data/royal-snack.sqlite
JWT_SECRET=change-this-secret
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
BANK_NAME=Bank Royal Snack
BANK_ACCOUNT_NUMBER=0000000000
BANK_ACCOUNT_HOLDER=Royal Snack
```

Important production notes:

- Change `JWT_SECRET` before deployment.
- Change `ADMIN_PASSWORD` before deployment.
- Replace the bank details with real business bank account information.
- Do not commit real `.env` files.

### Running The App

Start the backend:

```bash
npm run backend:dev
```

Start the frontend in another terminal:

```bash
npm run dev
```

Default local URLs:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:4000`
- Admin login: `http://localhost:5173/admin/login`

### Build And Preview

Build the frontend:

```bash
npm run build
```

Preview the built frontend:

```bash
npm run preview
```

Start the backend in non-watch mode:

```bash
npm run backend:start
```

### Public Routes

- `/`: homepage.
- `/about`: business/about page.
- `/products`: product catalog.
- `/gallery`: gallery page.
- `/contact`: contact page.
- `/checkout`: checkout form for the current cart.
- `/orders`: order history for the current browser cookie.
- `/orders/:orderCode`: detailed order status, transfer instructions, and proof upload.

### Admin Routes

- `/admin/login`: admin login page.
- `/admin`: admin dashboard, order management, payment confirmation, and product management.

Default admin credentials are created from backend env values on first database initialization:

```text
Username: admin
Password: admin123
```

Change those values in `backend/.env` before using the app outside local development.

### Customer Flow

1. Customer opens `/products`.
2. Customer adds products to the cart.
3. Cart is stored in browser `localStorage`.
4. Customer clicks checkout from the cart panel.
5. Customer fills name, phone, email, address, and optional notes.
6. Frontend sends cart item IDs and quantities to the backend.
7. Backend validates active products, stock, and current prices.
8. Backend creates an order with status `MENUNGGU_BUKTI`.
9. Customer is redirected to `/orders/:orderCode`.
10. Customer transfers to the configured bank account.
11. Customer uploads `bukti pembayaran`.
12. Order status changes to `MENUNGGU_KONFIRMASI`.
13. Admin reviews proof and confirms payment.

### Admin Flow

1. Admin opens `/admin/login`.
2. Admin logs in using credentials seeded from backend env.
3. Admin dashboard displays total orders, waiting proof count, pending confirmation count, and confirmed revenue.
4. Admin opens an order and reviews uploaded proof.
5. Admin can confirm payment by setting status to `DIBAYAR`.
6. Admin can update order status to `DIPROSES`, `DIKIRIM`, `SELESAI`, or `DIBATALKAN`.
7. Admin can create, edit, deactivate, and restock products.

### Order Statuses

- `MENUNGGU_BUKTI`: order created, customer has not uploaded proof.
- `MENUNGGU_KONFIRMASI`: proof uploaded, waiting for admin review.
- `DIBAYAR`: admin confirmed payment.
- `DIPROSES`: order is being prepared.
- `DIKIRIM`: order has been shipped.
- `SELESAI`: order is complete.
- `DIBATALKAN`: order is cancelled.

### Client-Side Order History

The `/orders` page shows orders associated with the current browser. It does not require login.

How it works:

- `utils/clientFingerprint.js` reads the `royal_client_id` cookie.
- If the cookie does not exist, the frontend creates a random ID with `crypto.randomUUID()`.
- The cookie is saved with `SameSite=Lax`, `Path=/`, and a long max age.
- Checkout sends this random ID as `clientFingerprint`.
- Backend stores it in the `orders.client_fingerprint` column.
- `/api/orders?clientFingerprint=...` returns only orders matching that ID.

Privacy and limitations:

- This is not invasive device fingerprinting.
- It is a random browser cookie only.
- Anyone using the same browser profile can see that browser's order history.
- If cookies are cleared, the automatic order history association is lost.
- The direct order status URL `/orders/:orderCode` can still be used if the customer saved the order code.

### Backend API

Base URL in development:

```text
http://localhost:4000
```

Public endpoints:

```text
GET    /api/health
GET    /api/products
GET    /api/products/:id
GET    /api/payment-info
POST   /api/orders
GET    /api/orders?clientFingerprint=<client-id>
GET    /api/orders/:orderCode
POST   /api/orders/:orderCode/payment-proof
```

Admin endpoints:

```text
POST   /api/admin/login
GET    /api/admin/me
GET    /api/admin/dashboard
GET    /api/admin/orders
GET    /api/admin/orders/:id
PATCH  /api/admin/orders/:id/status
GET    /api/admin/products
POST   /api/admin/products
PATCH  /api/admin/products/:id
DELETE /api/admin/products/:id
```

### Example API Requests

Health check:

```bash
curl http://localhost:4000/api/health
```

List products:

```bash
curl http://localhost:4000/api/products
```

Create an order:

```bash
curl -X POST http://localhost:4000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customer": {
      "name": "Customer Name",
      "phone": "08123456789",
      "email": "customer@example.com",
      "address": "Customer address"
    },
    "clientFingerprint": "browser-cookie-id",
    "items": [
      { "id": 2, "qty": 1 }
    ],
    "notes": "Optional note"
  }'
```

List order history for a browser client:

```bash
curl "http://localhost:4000/api/orders?clientFingerprint=browser-cookie-id"
```

Admin login:

```bash
curl -X POST http://localhost:4000/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{ "username": "admin", "password": "admin123" }'
```

Update order status with JWT:

```bash
curl -X PATCH http://localhost:4000/api/admin/orders/1/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{ "status": "DIBAYAR" }'
```

### Database

SQLite is configured through `backend/.env`:

```env
DATABASE_CLIENT=sqlite
DATABASE_URL=./data/royal-snack.sqlite
```

The backend creates tables automatically on startup. It also seeds initial products and the first admin user if the database is empty.

Main tables:

- `admins`: admin accounts with bcrypt password hashes.
- `products`: product catalog, image URL, price, stock, and active status.
- `orders`: order customer data, payment info snapshot, status, proof path, and client browser ID.
- `order_items`: product snapshot for each order item.

Generated database files are ignored by git:

```text
backend/data/*.sqlite
backend/data/*.sqlite-*
```

### Uploads

Payment proof files are uploaded to:

```text
backend/uploads/
```

Accepted file types:

- JPEG
- PNG
- WEBP
- PDF

Maximum file size:

```text
5 MB
```

Uploaded files are served by the backend under:

```text
/uploads/<filename>
```

Uploaded files are ignored by git except `backend/uploads/.gitkeep`.

### Frontend State

The cart is managed by `context/CartContext.jsx` and persisted in:

```text
localStorage key: royal_keranjang
```

The client order history cookie is:

```text
cookie: royal_client_id
```

Admin auth token is stored in:

```text
localStorage key: royal_admin_token
```

### Styling Notes

- The app uses warm brown, cream, and caramel tones.
- Most component styles are inline.
- Global responsive helper classes are in `index.css`.
- `.desktop-only` and `.mobile-only` use a 768px breakpoint.
- Additional responsive grids collapse under 860px.
- Fonts are loaded in `index.html`: `Fraunces` for headings and `DM Sans` for body text.

### Verification

Recommended checks after changes:

```bash
npm run build
npm audit --omit=dev
npm --prefix backend audit --omit=dev
```

Manual flow checks:

- Start backend and frontend.
- Open `/products` and add products to cart.
- Checkout and create an order.
- Confirm redirect to `/orders/:orderCode`.
- Upload payment proof.
- Login as admin and confirm payment.
- Open `/orders` in the same browser and verify the order appears.
- Open `/orders` in another browser profile or after clearing cookies and verify the order does not appear automatically.

### Troubleshooting

Backend is not running:

```text
Products page will show static fallback products, but checkout/order actions require the backend.
```

Admin login fails:

```text
Check ADMIN_USERNAME and ADMIN_PASSWORD in backend/.env. If the database already exists, changing env values will not update the existing seeded admin automatically.
```

SQLite database has old data:

```text
Stop the backend and remove backend/data/royal-snack.sqlite. The backend will recreate and reseed it on next start.
```

Payment proof upload fails:

```text
Check file type and size. Only JPEG, PNG, WEBP, and PDF up to 5 MB are accepted.
```

Order history is empty:

```text
The /orders page depends on the royal_client_id cookie. If the cookie was cleared or a different browser/device is used, previous orders will not appear automatically.
```

Frontend cannot reach backend:

```text
Check VITE_API_URL in .env and FRONTEND_ORIGIN in backend/.env.
```

---