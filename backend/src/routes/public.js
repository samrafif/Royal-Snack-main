import express from 'express';
import multer from 'multer';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getDb, getPaymentInfo } from '../db/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const router = express.Router();

const uploadDir = path.resolve(__dirname, '..', '..', 'uploads');
const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (_req, file, cb) => {
      const safeExt = path.extname(file.originalname).toLowerCase();
      cb(null, `bukti-${Date.now()}-${Math.round(Math.random() * 1e9)}${safeExt}`);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    cb(null, allowed.includes(file.mimetype));
  },
});

function orderCode() {
  const date = new Date().toISOString().slice(0, 10).replaceAll('-', '');
  const random = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `RS-${date}-${random}`;
}

async function getOrderWithItems(identifier) {
  const db = await getDb();
  const order = await db.get(
    'SELECT * FROM orders WHERE order_code = ? OR id = ?',
    [identifier, Number(identifier) || 0]
  );

  if (!order) return null;

  const items = await db.all('SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC', [order.id]);
  return { ...order, items, paymentInfo: getPaymentInfo() };
}

router.get('/products', async (_req, res, next) => {
  try {
    const db = await getDb();
    const products = await db.all('SELECT * FROM products WHERE active = 1 ORDER BY id ASC');
    res.json({ products });
  } catch (error) {
    next(error);
  }
});

router.get('/products/:id', async (req, res, next) => {
  try {
    const db = await getDb();
    const product = await db.get('SELECT * FROM products WHERE id = ? AND active = 1', [req.params.id]);
    if (!product) return res.status(404).json({ message: 'Produk tidak ditemukan.' });
    return res.json({ product });
  } catch (error) {
    return next(error);
  }
});

router.get('/payment-info', (_req, res) => {
  res.json({ paymentInfo: getPaymentInfo() });
});

router.post('/orders', async (req, res, next) => {
  const { customer, items, notes, clientFingerprint } = req.body;

  if (!customer?.name || !customer?.phone || !customer?.address) {
    return res.status(400).json({ message: 'Nama, nomor HP, dan alamat wajib diisi.' });
  }

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'Keranjang masih kosong.' });
  }

  const db = await getDb();

  try {
    await db.exec('BEGIN');

    const checkedItems = [];
    for (const item of items) {
      const qty = Number(item.qty);
      if (!Number.isInteger(qty) || qty < 1) {
        throw new Error('Jumlah produk tidak valid.');
      }

      const product = await db.get('SELECT * FROM products WHERE id = ? AND active = 1', [item.id]);
      if (!product) {
        throw new Error('Salah satu produk tidak tersedia.');
      }

      if (product.stock < qty) {
        throw new Error(`Stok ${product.nama} tidak mencukupi.`);
      }

      checkedItems.push({ ...product, qty, subtotal: product.harga * qty });
    }

    const total = checkedItems.reduce((sum, item) => sum + item.subtotal, 0);
    const paymentInfo = getPaymentInfo();
    const result = await db.run(
      `INSERT INTO orders (
        order_code, customer_name, customer_email, customer_phone, shipping_address, client_fingerprint,
        notes, total, bank_name, bank_account_number, bank_account_holder
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        orderCode(),
        customer.name.trim(),
        customer.email?.trim() || null,
        customer.phone.trim(),
        customer.address.trim(),
        clientFingerprint?.trim() || null,
        notes?.trim() || null,
        total,
        paymentInfo.bankName,
        paymentInfo.bankAccountNumber,
        paymentInfo.bankAccountHolder,
      ]
    );

    for (const item of checkedItems) {
      await db.run(
        `INSERT INTO order_items (order_id, product_id, nama, harga, qty, subtotal)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [result.lastID, item.id, item.nama, item.harga, item.qty, item.subtotal]
      );
      await db.run('UPDATE products SET stock = stock - ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [item.qty, item.id]);
    }

    await db.exec('COMMIT');

    const order = await getOrderWithItems(result.lastID);
    return res.status(201).json({ order });
  } catch (error) {
    await db.exec('ROLLBACK');
    return res.status(400).json({ message: error.message });
  }
});

router.get('/orders', async (req, res, next) => {
  try {
    const clientFingerprint = req.query.clientFingerprint?.trim();
    if (!clientFingerprint) {
      return res.status(400).json({ message: 'Client fingerprint diperlukan.' });
    }

    const db = await getDb();
    const orders = await db.all(
      `SELECT
        o.id,
        o.order_code,
        o.customer_name,
        o.total,
        o.status,
        o.proof_path,
        o.created_at,
        COUNT(oi.id) as item_count,
        GROUP_CONCAT(oi.nama, ', ') as item_names
       FROM orders o
       LEFT JOIN order_items oi ON oi.order_id = o.id
       WHERE o.client_fingerprint = ?
       GROUP BY o.id
       ORDER BY o.created_at DESC`,
      [clientFingerprint]
    );

    return res.json({ orders });
  } catch (error) {
    return next(error);
  }
});

router.get('/orders/:orderCode', async (req, res, next) => {
  try {
    const order = await getOrderWithItems(req.params.orderCode);
    if (!order) return res.status(404).json({ message: 'Pesanan tidak ditemukan.' });
    return res.json({ order });
  } catch (error) {
    return next(error);
  }
});

router.post('/orders/:orderCode/payment-proof', upload.single('buktiPembayaran'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'File bukti pembayaran wajib diupload.' });
    }

    const db = await getDb();
    const order = await db.get('SELECT * FROM orders WHERE order_code = ?', [req.params.orderCode]);
    if (!order) return res.status(404).json({ message: 'Pesanan tidak ditemukan.' });

    if (['SELESAI', 'DIBATALKAN'].includes(order.status)) {
      return res.status(400).json({ message: 'Pesanan ini sudah tidak bisa diubah.' });
    }

    await db.run(
      `UPDATE orders
       SET proof_path = ?, proof_uploaded_at = CURRENT_TIMESTAMP, status = 'MENUNGGU_KONFIRMASI', updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [`/uploads/${req.file.filename}`, order.id]
    );

    const updatedOrder = await getOrderWithItems(order.id);
    return res.json({ order: updatedOrder });
  } catch (error) {
    return next(error);
  }
});

export default router;
