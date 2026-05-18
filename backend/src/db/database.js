import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import { productsSeed } from './productsSeed.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let dbPromise;

function databaseFile() {
  const configured = process.env.DATABASE_URL || './data/royal-snack.sqlite';
  return path.isAbsolute(configured)
    ? configured
    : path.resolve(__dirname, '..', '..', configured);
}

export function getPaymentInfo() {
  return {
    bankName: process.env.BANK_NAME || 'Bank Royal Snack',
    bankAccountNumber: process.env.BANK_ACCOUNT_NUMBER || '0000000000',
    bankAccountHolder: process.env.BANK_ACCOUNT_HOLDER || 'Royal Snack',
  };
}

export async function getDb() {
  if (!dbPromise) {
    dbPromise = open({ filename: databaseFile(), driver: sqlite3.Database });
  }

  return dbPromise;
}

export async function migrateAndSeed() {
  if ((process.env.DATABASE_CLIENT || 'sqlite') !== 'sqlite') {
    throw new Error('Only DATABASE_CLIENT=sqlite is implemented for now.');
  }

  const db = await getDb();
  await db.exec('PRAGMA foreign_keys = ON');
  await db.exec(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nama TEXT NOT NULL,
      harga INTEGER NOT NULL,
      kategori TEXT NOT NULL,
      deskripsi TEXT NOT NULL,
      src TEXT NOT NULL,
      alt TEXT NOT NULL,
      stock INTEGER NOT NULL DEFAULT 0,
      active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_code TEXT NOT NULL UNIQUE,
      customer_name TEXT NOT NULL,
      customer_email TEXT,
      customer_phone TEXT NOT NULL,
      shipping_address TEXT NOT NULL,
      client_fingerprint TEXT,
      notes TEXT,
      total INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'MENUNGGU_BUKTI',
      proof_path TEXT,
      proof_uploaded_at TEXT,
      confirmed_at TEXT,
      bank_name TEXT NOT NULL,
      bank_account_number TEXT NOT NULL,
      bank_account_holder TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      nama TEXT NOT NULL,
      harga INTEGER NOT NULL,
      qty INTEGER NOT NULL,
      subtotal INTEGER NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    );
  `);

  const orderColumns = await db.all('PRAGMA table_info(orders)');
  if (!orderColumns.some(column => column.name === 'client_fingerprint')) {
    await db.run('ALTER TABLE orders ADD COLUMN client_fingerprint TEXT');
  }

  const productCount = await db.get('SELECT COUNT(*) as count FROM products');
  if (productCount.count === 0) {
    for (const product of productsSeed) {
      await db.run(
        `INSERT INTO products (nama, harga, kategori, deskripsi, src, alt, stock, active)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
        [product.nama, product.harga, product.kategori, product.deskripsi, product.src, product.alt, product.stock]
      );
    }
  }

  const adminCount = await db.get('SELECT COUNT(*) as count FROM admins');
  if (adminCount.count === 0) {
    const username = process.env.ADMIN_USERNAME || 'admin';
    const password = process.env.ADMIN_PASSWORD || 'admin123';
    const passwordHash = await bcrypt.hash(password, 10);
    await db.run('INSERT INTO admins (username, password_hash) VALUES (?, ?)', [username, passwordHash]);
  }
}
