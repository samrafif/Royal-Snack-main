import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getDb } from '../db/database.js';
import { requireAdmin } from '../middleware/auth.js';

const router = express.Router();

const allowedStatuses = [
  'MENUNGGU_BUKTI',
  'MENUNGGU_KONFIRMASI',
  'DIBAYAR',
  'DIPROSES',
  'DIKIRIM',
  'SELESAI',
  'DIBATALKAN',
];

async function getOrderWithItems(id) {
  const db = await getDb();
  const order = await db.get('SELECT * FROM orders WHERE id = ?', [id]);
  if (!order) return null;
  const items = await db.all('SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC', [id]);
  return { ...order, items };
}

router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const db = await getDb();
    const admin = await db.get('SELECT * FROM admins WHERE username = ?', [username]);

    if (!admin || !(await bcrypt.compare(password || '', admin.password_hash))) {
      return res.status(401).json({ message: 'Username atau password admin salah.' });
    }

    const token = jwt.sign(
      { id: admin.id, username: admin.username },
      process.env.JWT_SECRET || 'dev-secret',
      { expiresIn: '8h' }
    );

    return res.json({ token, admin: { id: admin.id, username: admin.username } });
  } catch (error) {
    return next(error);
  }
});

router.use(requireAdmin);

router.get('/me', (req, res) => {
  res.json({ admin: req.admin });
});

router.get('/dashboard', async (_req, res, next) => {
  try {
    const db = await getDb();
    const summary = await db.get(`
      SELECT
        COUNT(*) as totalOrders,
        COALESCE(SUM(CASE WHEN status = 'MENUNGGU_KONFIRMASI' THEN 1 ELSE 0 END), 0) as pendingConfirmations,
        COALESCE(SUM(CASE WHEN status IN ('DIBAYAR', 'DIPROSES', 'DIKIRIM', 'SELESAI') THEN total ELSE 0 END), 0) as revenue,
        COALESCE(SUM(CASE WHEN status = 'MENUNGGU_BUKTI' THEN 1 ELSE 0 END), 0) as waitingProof
      FROM orders
    `);
    res.json({ summary });
  } catch (error) {
    next(error);
  }
});

router.get('/orders', async (_req, res, next) => {
  try {
    const db = await getDb();
    const orders = await db.all('SELECT * FROM orders ORDER BY created_at DESC');
    res.json({ orders });
  } catch (error) {
    next(error);
  }
});

router.get('/orders/:id', async (req, res, next) => {
  try {
    const order = await getOrderWithItems(req.params.id);
    if (!order) return res.status(404).json({ message: 'Pesanan tidak ditemukan.' });
    return res.json({ order });
  } catch (error) {
    return next(error);
  }
});

router.patch('/orders/:id/status', async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Status pesanan tidak valid.' });
    }

    const db = await getDb();
    await db.run(
      `UPDATE orders
       SET status = ?, confirmed_at = CASE WHEN ? = 'DIBAYAR' THEN CURRENT_TIMESTAMP ELSE confirmed_at END, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [status, status, req.params.id]
    );

    const order = await getOrderWithItems(req.params.id);
    if (!order) return res.status(404).json({ message: 'Pesanan tidak ditemukan.' });
    return res.json({ order });
  } catch (error) {
    return next(error);
  }
});

router.get('/products', async (_req, res, next) => {
  try {
    const db = await getDb();
    const products = await db.all('SELECT * FROM products ORDER BY id DESC');
    res.json({ products });
  } catch (error) {
    next(error);
  }
});

router.post('/products', async (req, res, next) => {
  try {
    const { nama, harga, kategori, deskripsi, src, alt, stock, active = 1 } = req.body;
    if (!nama || !harga || !kategori || !deskripsi || !src) {
      return res.status(400).json({ message: 'Nama, harga, kategori, deskripsi, dan gambar wajib diisi.' });
    }

    const db = await getDb();
    const result = await db.run(
      `INSERT INTO products (nama, harga, kategori, deskripsi, src, alt, stock, active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [nama, Number(harga), kategori, deskripsi, src, alt || nama, Number(stock) || 0, active ? 1 : 0]
    );
    const product = await db.get('SELECT * FROM products WHERE id = ?', [result.lastID]);
    return res.status(201).json({ product });
  } catch (error) {
    return next(error);
  }
});

router.patch('/products/:id', async (req, res, next) => {
  try {
    const { nama, harga, kategori, deskripsi, src, alt, stock, active } = req.body;
    const db = await getDb();
    await db.run(
      `UPDATE products
       SET nama = ?, harga = ?, kategori = ?, deskripsi = ?, src = ?, alt = ?, stock = ?, active = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [nama, Number(harga), kategori, deskripsi, src, alt || nama, Number(stock) || 0, active ? 1 : 0, req.params.id]
    );
    const product = await db.get('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if (!product) return res.status(404).json({ message: 'Produk tidak ditemukan.' });
    return res.json({ product });
  } catch (error) {
    return next(error);
  }
});

router.delete('/products/:id', async (req, res, next) => {
  try {
    const db = await getDb();
    await db.run('UPDATE products SET active = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

export default router;
