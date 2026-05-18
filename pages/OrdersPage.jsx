import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import { apiFetch, formatRupiah } from '../utils/api';
import { getClientFingerprint } from '../utils/clientFingerprint';

const statusCopy = {
  MENUNGGU_BUKTI: 'Menunggu Bukti',
  MENUNGGU_KONFIRMASI: 'Menunggu Konfirmasi',
  DIBAYAR: 'Dibayar',
  DIPROSES: 'Diproses',
  DIKIRIM: 'Dikirim',
  SELESAI: 'Selesai',
  DIBATALKAN: 'Dibatalkan',
};

function formatDate(value) {
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const clientFingerprint = getClientFingerprint();
    apiFetch(`/api/orders?clientFingerprint=${encodeURIComponent(clientFingerprint)}`)
      .then(data => {
        setOrders(data.orders || []);
        setError('');
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <PageHeader title="Pesanan Saya" subtitle="Riwayat pesanan di browser ini tanpa login. Gunakan halaman detail untuk upload bukti pembayaran." breadcrumb="Orders" />

      <section style={{ background: '#FDF6F0', padding: '60px 24px 80px' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <div style={{ background: '#FFF3D8', border: '1px solid #E8C57D', color: '#8A6323', borderRadius: 14, padding: '14px 16px', marginBottom: 24, fontSize: 13, fontWeight: 700 }}>
            Riwayat ini tersimpan berdasarkan cookie browser. Jika cookie dibersihkan atau memakai perangkat lain, riwayat tidak akan muncul otomatis.
          </div>

          {loading && <div style={{ color: '#A07860', textAlign: 'center', padding: 40 }}>Memuat riwayat pesanan...</div>}
          {error && <div style={{ background: '#FDECEC', border: '1px solid #F3B7B7', color: '#9F3838', borderRadius: 12, padding: 16, marginBottom: 18, fontWeight: 700 }}>{error}</div>}

          {!loading && !error && orders.length === 0 && (
            <div style={{ background: 'white', borderRadius: 20, padding: '50px 28px', textAlign: 'center', boxShadow: '0 8px 40px rgba(107,76,59,0.08)' }}>
              <div style={{ fontSize: 46, marginBottom: 12 }}>🧾</div>
              <h2 style={{ color: '#6B4C3B', marginBottom: 8 }}>Belum ada pesanan di browser ini</h2>
              <p style={{ color: '#A07860', marginBottom: 20 }}>Pesanan baru akan otomatis masuk ke halaman ini setelah checkout.</p>
              <Link to="/products" style={{ display: 'inline-block', background: '#D4956A', color: 'white', padding: '12px 22px', borderRadius: 50, textDecoration: 'none', fontWeight: 800 }}>
                Mulai Belanja
              </Link>
            </div>
          )}

          {orders.length > 0 && (
            <div style={{ display: 'grid', gap: 16 }}>
              {orders.map(order => (
                <Link key={order.id} to={`/orders/${order.order_code}`} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', gap: 18, alignItems: 'center', background: 'white', borderRadius: 18, padding: 20, textDecoration: 'none', boxShadow: '0 8px 34px rgba(107,76,59,0.08)', border: '1px solid #F0E6DC' }} className="order-history-card">
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 8 }}>
                      <h2 style={{ color: '#6B4C3B', fontSize: 22, margin: 0 }}>{order.order_code}</h2>
                      <span style={{ background: '#FDF0E4', color: '#D4956A', borderRadius: 50, padding: '4px 10px', fontSize: 12, fontWeight: 900 }}>
                        {statusCopy[order.status] || order.status}
                      </span>
                    </div>
                    <p style={{ color: '#A07860', margin: '0 0 6px' }}>{formatDate(order.created_at)} - {order.customer_name}</p>
                    <p style={{ color: '#6B4C3B', margin: 0, fontWeight: 700 }}>
                      {order.item_names || `${order.item_count} produk`}
                    </p>
                    {!order.proof_path && order.status === 'MENUNGGU_BUKTI' && (
                      <p style={{ color: '#D4956A', margin: '8px 0 0', fontWeight: 800 }}>Bukti pembayaran belum diupload</p>
                    )}
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <strong style={{ color: '#D4956A', fontSize: 20 }}>{formatRupiah(order.total)}</strong>
                    <p style={{ color: '#A07860', margin: '6px 0 0', fontWeight: 800 }}>Lihat detail</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
