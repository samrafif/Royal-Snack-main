import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import { useCart } from '../context/CartContext';
import { apiFetch, formatRupiah } from '../utils/api';
import { getClientFingerprint } from '../utils/clientFingerprint';

const inputStyle = {
  width: '100%',
  padding: '12px 14px',
  borderRadius: 12,
  border: '2px solid #DEC9B2',
  outline: 'none',
  color: '#6B4C3B',
};

export default function CheckoutPage() {
  const { keranjang, totalHarga, kosongkanKeranjang } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '', notes: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const updateForm = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const data = await apiFetch('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          customer: {
            name: form.name,
            phone: form.phone,
            email: form.email,
            address: form.address,
          },
          notes: form.notes,
          clientFingerprint: getClientFingerprint(),
          items: keranjang.map(item => ({ id: item.id, qty: item.qty })),
        }),
      });

      kosongkanKeranjang();
      navigate(`/orders/${data.order.order_code}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHeader title="Checkout" subtitle="Lengkapi data pengiriman lalu transfer sesuai instruksi pesanan." breadcrumb="Checkout" />

      <section style={{ background: '#FDF6F0', padding: '60px 24px 80px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(280px, 0.8fr)', gap: 28 }} className="checkout-grid">
          <form onSubmit={handleSubmit} style={{ background: 'white', borderRadius: 20, padding: 28, boxShadow: '0 8px 40px rgba(107,76,59,0.08)' }}>
            <h2 style={{ color: '#6B4C3B', fontSize: 24, marginBottom: 18 }}>Data Pembeli</h2>

            {error && <div style={{ background: '#FDECEC', border: '1px solid #F3B7B7', color: '#9F3838', borderRadius: 12, padding: '12px 14px', marginBottom: 16, fontWeight: 700, fontSize: 13 }}>{error}</div>}

            <div style={{ display: 'grid', gap: 16 }}>
              <label style={{ display: 'grid', gap: 7, color: '#6B4C3B', fontWeight: 700, fontSize: 13 }}>
                Nama Lengkap
                <input required value={form.name} onChange={e => updateForm('name', e.target.value)} style={inputStyle} />
              </label>
              <label style={{ display: 'grid', gap: 7, color: '#6B4C3B', fontWeight: 700, fontSize: 13 }}>
                Nomor HP / WhatsApp
                <input required value={form.phone} onChange={e => updateForm('phone', e.target.value)} style={inputStyle} />
              </label>
              <label style={{ display: 'grid', gap: 7, color: '#6B4C3B', fontWeight: 700, fontSize: 13 }}>
                Email
                <input type="email" value={form.email} onChange={e => updateForm('email', e.target.value)} style={inputStyle} />
              </label>
              <label style={{ display: 'grid', gap: 7, color: '#6B4C3B', fontWeight: 700, fontSize: 13 }}>
                Alamat Pengiriman
                <textarea required rows={4} value={form.address} onChange={e => updateForm('address', e.target.value)} style={inputStyle} />
              </label>
              <label style={{ display: 'grid', gap: 7, color: '#6B4C3B', fontWeight: 700, fontSize: 13 }}>
                Catatan Pesanan
                <textarea rows={3} value={form.notes} onChange={e => updateForm('notes', e.target.value)} style={inputStyle} placeholder="Opsional" />
              </label>
            </div>

            <button disabled={loading || keranjang.length === 0} style={{ width: '100%', marginTop: 22, background: loading || keranjang.length === 0 ? '#A9A09A' : '#D4956A', color: 'white', border: 'none', borderRadius: 50, padding: '14px 20px', fontWeight: 800, cursor: loading || keranjang.length === 0 ? 'not-allowed' : 'pointer' }}>
              {loading ? 'Membuat pesanan...' : 'Buat Pesanan Transfer Bank'}
            </button>
          </form>

          <aside style={{ background: '#6B4C3B', color: 'white', borderRadius: 20, padding: 24, height: 'fit-content', boxShadow: '0 16px 45px rgba(107,76,59,0.18)' }}>
            <h2 style={{ fontSize: 22, marginBottom: 16 }}>Ringkasan</h2>
            {keranjang.length === 0 ? (
              <div style={{ color: '#F5D5BC' }}>
                <p>Keranjang kosong.</p>
                <Link to="/products" style={{ color: 'white', fontWeight: 800 }}>Pilih produk</Link>
              </div>
            ) : (
              <>
                <div style={{ display: 'grid', gap: 12 }}>
                  {keranjang.map(item => (
                    <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, borderBottom: '1px solid rgba(255,255,255,0.12)', paddingBottom: 10 }}>
                      <span>{item.nama} x{item.qty}</span>
                      <strong>{formatRupiah(item.harga * item.qty)}</strong>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 18, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.2)' }}>
                  <span style={{ color: '#F5D5BC' }}>Total</span>
                  <strong style={{ fontSize: 22, color: '#F5D5BC' }}>{formatRupiah(totalHarga)}</strong>
                </div>
                <p style={{ marginTop: 16, color: '#F8E5D4', fontSize: 13 }}>Setelah pesanan dibuat, upload bukti pembayaran dan admin akan mengonfirmasi status pesanan.</p>
              </>
            )}
          </aside>
        </div>
      </section>
    </div>
  );
}
