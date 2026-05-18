import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import { API_BASE_URL, apiFetch, formatRupiah } from '../utils/api';

const statusCopy = {
  MENUNGGU_BUKTI: 'Menunggu Bukti Pembayaran',
  MENUNGGU_KONFIRMASI: 'Menunggu Konfirmasi Admin',
  DIBAYAR: 'Pembayaran Dikonfirmasi',
  DIPROSES: 'Pesanan Diproses',
  DIKIRIM: 'Pesanan Dikirim',
  SELESAI: 'Selesai',
  DIBATALKAN: 'Dibatalkan',
};

export default function OrderStatusPage() {
  const { orderCode } = useParams();
  const [order, setOrder] = useState(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const loadOrder = () => {
    setLoading(true);
    apiFetch(`/api/orders/${orderCode}`)
      .then(data => {
        setOrder(data.order);
        setError('');
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrder();
  }, [orderCode]);

  const uploadProof = async (event) => {
    event.preventDefault();
    if (!file) return;

    const formData = new FormData();
    formData.append('buktiPembayaran', file);
    setUploading(true);
    setError('');

    try {
      const data = await apiFetch(`/api/orders/${orderCode}/payment-proof`, {
        method: 'POST',
        body: formData,
      });
      setOrder(data.order);
      setFile(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const proofUrl = order?.proof_path ? `${API_BASE_URL}${order.proof_path}` : '';
  const canUpload = order && !['DIBAYAR', 'DIPROSES', 'DIKIRIM', 'SELESAI', 'DIBATALKAN'].includes(order.status);

  return (
    <div>
      <PageHeader title="Status Pesanan" subtitle="Cek instruksi transfer, upload bukti pembayaran, dan pantau konfirmasi admin." breadcrumb="Orders" />

      <section style={{ background: '#FDF6F0', padding: '60px 24px 80px' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          {loading && <div style={{ color: '#A07860', textAlign: 'center' }}>Memuat pesanan...</div>}
          {error && <div style={{ background: '#FDECEC', border: '1px solid #F3B7B7', color: '#9F3838', borderRadius: 12, padding: 16, marginBottom: 18, fontWeight: 700 }}>{error}</div>}

          {order && (
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 330px', gap: 24 }} className="checkout-grid">
              <div style={{ background: 'white', borderRadius: 20, padding: 28, boxShadow: '0 8px 40px rgba(107,76,59,0.08)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: 22 }}>
                  <div>
                    <p style={{ color: '#A07860', fontWeight: 700, marginBottom: 4 }}>Kode Pesanan</p>
                    <h2 style={{ color: '#6B4C3B', fontSize: 26 }}>{order.order_code}</h2>
                  </div>
                  <div style={{ background: '#FDF0E4', color: '#D4956A', borderRadius: 50, padding: '8px 16px', height: 'fit-content', fontWeight: 800 }}>
                    {statusCopy[order.status] || order.status}
                  </div>
                </div>

                <div style={{ display: 'grid', gap: 10, marginBottom: 24 }}>
                  {order.items.map(item => (
                    <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F0E6DC', paddingBottom: 10 }}>
                      <span style={{ color: '#6B4C3B', fontWeight: 700 }}>{item.nama} x{item.qty}</span>
                      <span style={{ color: '#D4956A', fontWeight: 800 }}>{formatRupiah(item.subtotal)}</span>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '2px solid #F0E6DC', paddingTop: 16 }}>
                  <span style={{ color: '#A07860', fontWeight: 700 }}>Total Transfer</span>
                  <strong style={{ color: '#6B4C3B', fontSize: 24 }}>{formatRupiah(order.total)}</strong>
                </div>
              </div>

              <aside style={{ background: '#6B4C3B', color: 'white', borderRadius: 20, padding: 24, height: 'fit-content', boxShadow: '0 16px 45px rgba(107,76,59,0.18)' }}>
                <h2 style={{ fontSize: 21, marginBottom: 14 }}>Transfer Bank</h2>
                <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 14, padding: 16, marginBottom: 18 }}>
                  <p style={{ color: '#F5D5BC', fontWeight: 700 }}>Bank</p>
                  <h3 style={{ margin: '2px 0 10px' }}>{order.bank_name}</h3>
                  <p style={{ color: '#F5D5BC', fontWeight: 700 }}>Nomor Rekening</p>
                  <h3 style={{ margin: '2px 0 10px' }}>{order.bank_account_number}</h3>
                  <p style={{ color: '#F5D5BC', fontWeight: 700 }}>Atas Nama</p>
                  <h3 style={{ margin: '2px 0 0' }}>{order.bank_account_holder}</h3>
                </div>

                {proofUrl && (
                  <a href={proofUrl} target="_blank" rel="noreferrer" style={{ display: 'block', color: 'white', fontWeight: 800, marginBottom: 14 }}>
                    Lihat bukti pembayaran
                  </a>
                )}

                {canUpload ? (
                  <form onSubmit={uploadProof} style={{ display: 'grid', gap: 12 }}>
                    <label style={{ color: '#F8E5D4', fontWeight: 700, fontSize: 13 }}>
                      Upload Bukti Pembayaran
                      <input type="file" accept="image/*,.pdf" onChange={e => setFile(e.target.files?.[0] || null)} style={{ display: 'block', marginTop: 8, width: '100%' }} />
                    </label>
                    <button disabled={!file || uploading} style={{ background: !file || uploading ? '#A9A09A' : '#D4956A', color: 'white', border: 'none', borderRadius: 50, padding: '12px 16px', fontWeight: 800, cursor: !file || uploading ? 'not-allowed' : 'pointer' }}>
                      {uploading ? 'Mengupload...' : 'Upload Bukti'}
                    </button>
                  </form>
                ) : (
                  <p style={{ color: '#F8E5D4' }}>Bukti pembayaran sudah dikonfirmasi atau pesanan telah selesai.</p>
                )}
              </aside>
            </div>
          )}

          {!loading && !order && <Link to="/products" style={{ color: '#D4956A', fontWeight: 800 }}>Kembali belanja</Link>}
        </div>
      </section>
    </div>
  );
}
