import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL, adminFetch, formatRupiah } from '../../utils/api';

const statuses = ['MENUNGGU_BUKTI', 'MENUNGGU_KONFIRMASI', 'DIBAYAR', 'DIPROSES', 'DIKIRIM', 'SELESAI', 'DIBATALKAN'];
const emptyProduct = { nama: '', harga: '', kategori: '', deskripsi: '', src: '', alt: '', stock: 0, active: 1 };

const panelStyle = {
  background: 'white',
  borderRadius: 20,
  padding: 22,
  boxShadow: '0 8px 36px rgba(107,76,59,0.08)',
};

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [summary, setSummary] = useState({ totalOrders: 0, pendingConfirmations: 0, revenue: 0, waitingProof: 0 });
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [productForm, setProductForm] = useState(emptyProduct);
  const [editingId, setEditingId] = useState(null);
  const [tab, setTab] = useState('orders');
  const [error, setError] = useState('');

  const logout = () => {
    localStorage.removeItem('royal_admin_token');
    navigate('/admin/login');
  };

  const guardError = (err) => {
    if (err.message.toLowerCase().includes('token')) logout();
    setError(err.message);
  };

  const loadData = () => {
    setError('');
    Promise.all([
      adminFetch('/dashboard'),
      adminFetch('/orders'),
      adminFetch('/products'),
    ])
      .then(([dashboardData, orderData, productData]) => {
        setSummary(dashboardData.summary);
        setOrders(orderData.orders);
        setProducts(productData.products);
      })
      .catch(guardError);
  };

  useEffect(() => {
    if (!localStorage.getItem('royal_admin_token')) {
      navigate('/admin/login');
      return;
    }
    loadData();
  }, []);

  const openOrder = async (id) => {
    try {
      const data = await adminFetch(`/orders/${id}`);
      setSelectedOrder(data.order);
    } catch (err) {
      guardError(err);
    }
  };

  const updateOrderStatus = async (id, status) => {
    try {
      const data = await adminFetch(`/orders/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setSelectedOrder(data.order);
      loadData();
    } catch (err) {
      guardError(err);
    }
  };

  const editProduct = (product) => {
    setEditingId(product.id);
    setProductForm({
      nama: product.nama,
      harga: product.harga,
      kategori: product.kategori,
      deskripsi: product.deskripsi,
      src: product.src,
      alt: product.alt,
      stock: product.stock,
      active: product.active,
    });
    setTab('products');
  };

  const saveProduct = async (event) => {
    event.preventDefault();
    try {
      const payload = { ...productForm, active: Number(productForm.active) };
      await adminFetch(editingId ? `/products/${editingId}` : '/products', {
        method: editingId ? 'PATCH' : 'POST',
        body: JSON.stringify(payload),
      });
      setProductForm(emptyProduct);
      setEditingId(null);
      loadData();
    } catch (err) {
      guardError(err);
    }
  };

  const deleteProduct = async (id) => {
    if (!confirm('Nonaktifkan produk ini?')) return;
    try {
      await adminFetch(`/products/${id}`, { method: 'DELETE' });
      loadData();
    } catch (err) {
      guardError(err);
    }
  };

  return (
    <main style={{ minHeight: '100vh', background: '#FDF6F0' }}>
      <header style={{ background: '#6B4C3B', color: 'white', padding: '20px 24px' }}>
        <div style={{ maxWidth: 1220, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <img src="/Royal.jpeg" alt="Royal Snacks" style={{ width: 46, height: 46, borderRadius: '50%', objectFit: 'cover', border: '2px solid #D4956A' }} />
            <div>
              <h1 style={{ fontSize: 26, margin: 0 }}>Royal Snacks Admin</h1>
              <p style={{ color: '#F5D5BC', margin: 0 }}>Pesanan transfer bank dan katalog produk</p>
            </div>
          </div>
          <button onClick={logout} style={{ background: '#D4956A', color: 'white', border: 'none', borderRadius: 50, padding: '10px 18px', fontWeight: 800, cursor: 'pointer' }}>Keluar</button>
        </div>
      </header>

      <section style={{ maxWidth: 1220, margin: '0 auto', padding: '30px 24px 70px' }}>
        {error && <div style={{ background: '#FDECEC', border: '1px solid #F3B7B7', color: '#9F3838', borderRadius: 12, padding: 14, marginBottom: 18, fontWeight: 700 }}>{error}</div>}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(160px, 1fr))', gap: 16, marginBottom: 24 }} className="admin-stats-grid">
          <StatCard label="Total Pesanan" value={summary.totalOrders} />
          <StatCard label="Menunggu Bukti" value={summary.waitingProof} />
          <StatCard label="Perlu Konfirmasi" value={summary.pendingConfirmations} highlight />
          <StatCard label="Omzet Terkonfirmasi" value={formatRupiah(summary.revenue)} />
        </div>

        <div style={{ display: 'flex', gap: 10, marginBottom: 18, flexWrap: 'wrap' }}>
          <TabButton active={tab === 'orders'} onClick={() => setTab('orders')}>Pesanan</TabButton>
          <TabButton active={tab === 'products'} onClick={() => setTab('products')}>Produk</TabButton>
        </div>

        {tab === 'orders' ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 380px', gap: 20 }} className="admin-main-grid">
            <div style={panelStyle}>
              <h2 style={{ color: '#6B4C3B', marginBottom: 16 }}>Daftar Pesanan</h2>
              <div style={{ display: 'grid', gap: 12 }}>
                {orders.map(order => (
                  <button key={order.id} onClick={() => openOrder(order.id)} style={{ textAlign: 'left', background: selectedOrder?.id === order.id ? '#FDF0E4' : '#FFFDF7', border: '1px solid #F0E6DC', borderRadius: 14, padding: 14, cursor: 'pointer' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                      <strong style={{ color: '#6B4C3B' }}>{order.order_code}</strong>
                      <span style={{ color: '#D4956A', fontWeight: 900 }}>{formatRupiah(order.total)}</span>
                    </div>
                    <p style={{ color: '#A07860', margin: '4px 0' }}>{order.customer_name} - {order.customer_phone}</p>
                    <span style={{ display: 'inline-block', background: '#6B4C3B', color: 'white', borderRadius: 50, padding: '3px 10px', fontSize: 11, fontWeight: 800 }}>{order.status}</span>
                  </button>
                ))}
                {orders.length === 0 && <p style={{ color: '#A07860' }}>Belum ada pesanan.</p>}
              </div>
            </div>

            <OrderDetail order={selectedOrder} updateStatus={updateOrderStatus} />
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '380px minmax(0, 1fr)', gap: 20 }} className="admin-main-grid">
            <form onSubmit={saveProduct} style={panelStyle}>
              <h2 style={{ color: '#6B4C3B', marginBottom: 16 }}>{editingId ? 'Edit Produk' : 'Tambah Produk'}</h2>
              <ProductInput label="Nama" value={productForm.nama} onChange={value => setProductForm(prev => ({ ...prev, nama: value }))} />
              <ProductInput label="Harga" type="number" value={productForm.harga} onChange={value => setProductForm(prev => ({ ...prev, harga: value }))} />
              <ProductInput label="Kategori" value={productForm.kategori} onChange={value => setProductForm(prev => ({ ...prev, kategori: value }))} />
              <ProductInput label="URL Gambar" value={productForm.src} onChange={value => setProductForm(prev => ({ ...prev, src: value }))} />
              <ProductInput label="Alt Gambar" value={productForm.alt} onChange={value => setProductForm(prev => ({ ...prev, alt: value }))} />
              <ProductInput label="Stok" type="number" value={productForm.stock} onChange={value => setProductForm(prev => ({ ...prev, stock: value }))} />
              <label style={{ display: 'grid', gap: 7, color: '#6B4C3B', fontWeight: 800, marginBottom: 12 }}>
                Deskripsi
                <textarea rows={4} value={productForm.deskripsi} onChange={e => setProductForm(prev => ({ ...prev, deskripsi: e.target.value }))} style={{ padding: '11px 12px', border: '2px solid #DEC9B2', borderRadius: 12, outline: 'none' }} />
              </label>
              <label style={{ display: 'grid', gap: 7, color: '#6B4C3B', fontWeight: 800, marginBottom: 16 }}>
                Status
                <select value={productForm.active} onChange={e => setProductForm(prev => ({ ...prev, active: e.target.value }))} style={{ padding: '11px 12px', border: '2px solid #DEC9B2', borderRadius: 12 }}>
                  <option value={1}>Aktif</option>
                  <option value={0}>Nonaktif</option>
                </select>
              </label>
              <button style={{ width: '100%', background: '#D4956A', color: 'white', border: 'none', borderRadius: 50, padding: '12px 16px', fontWeight: 900, cursor: 'pointer' }}>{editingId ? 'Simpan Perubahan' : 'Tambah Produk'}</button>
              {editingId && <button type="button" onClick={() => { setEditingId(null); setProductForm(emptyProduct); }} style={{ width: '100%', marginTop: 10, background: '#F0E6DC', color: '#6B4C3B', border: 'none', borderRadius: 50, padding: '12px 16px', fontWeight: 900, cursor: 'pointer' }}>Batal Edit</button>}
            </form>

            <div style={panelStyle}>
              <h2 style={{ color: '#6B4C3B', marginBottom: 16 }}>Katalog Produk</h2>
              <div style={{ display: 'grid', gap: 12 }}>
                {products.map(product => (
                  <div key={product.id} style={{ display: 'grid', gridTemplateColumns: '70px minmax(0,1fr) auto', gap: 14, alignItems: 'center', background: '#FFFDF7', border: '1px solid #F0E6DC', borderRadius: 14, padding: 12 }}>
                    <img src={product.src} alt={product.alt} style={{ width: 70, height: 70, borderRadius: 12, objectFit: 'cover' }} />
                    <div>
                      <strong style={{ color: '#6B4C3B' }}>{product.nama}</strong>
                      <p style={{ color: '#A07860', margin: '3px 0' }}>{product.kategori} - Stok {product.stock} - {product.active ? 'Aktif' : 'Nonaktif'}</p>
                      <strong style={{ color: '#D4956A' }}>{formatRupiah(product.harga)}</strong>
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <button onClick={() => editProduct(product)} style={{ background: '#6B4C3B', color: 'white', border: 'none', borderRadius: 50, padding: '8px 12px', fontWeight: 800, cursor: 'pointer' }}>Edit</button>
                      <button onClick={() => deleteProduct(product.id)} style={{ background: '#FDECEC', color: '#9F3838', border: 'none', borderRadius: 50, padding: '8px 12px', fontWeight: 800, cursor: 'pointer' }}>Nonaktifkan</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

function StatCard({ label, value, highlight }) {
  return (
    <div style={{ background: highlight ? '#6B4C3B' : 'white', color: highlight ? 'white' : '#6B4C3B', borderRadius: 18, padding: 18, boxShadow: '0 8px 30px rgba(107,76,59,0.08)' }}>
      <p style={{ color: highlight ? '#F5D5BC' : '#A07860', fontWeight: 800, marginBottom: 6 }}>{label}</p>
      <strong style={{ fontSize: 24 }}>{value}</strong>
    </div>
  );
}

function TabButton({ active, onClick, children }) {
  return <button onClick={onClick} style={{ background: active ? '#D4956A' : 'white', color: active ? 'white' : '#6B4C3B', border: '2px solid #D4956A', borderRadius: 50, padding: '9px 18px', fontWeight: 900, cursor: 'pointer' }}>{children}</button>;
}

function OrderDetail({ order, updateStatus }) {
  if (!order) {
    return <aside style={panelStyle}><p style={{ color: '#A07860' }}>Pilih pesanan untuk melihat detail dan bukti pembayaran.</p></aside>;
  }

  const proofUrl = order.proof_path ? `${API_BASE_URL}${order.proof_path}` : '';

  return (
    <aside style={panelStyle}>
      <h2 style={{ color: '#6B4C3B', marginBottom: 10 }}>{order.order_code}</h2>
      <p style={{ color: '#A07860', marginBottom: 12 }}>{order.customer_name}<br />{order.customer_phone}<br />{order.shipping_address}</p>
      <div style={{ display: 'grid', gap: 8, marginBottom: 14 }}>
        {order.items.map(item => (
          <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
            <span>{item.nama} x{item.qty}</span>
            <strong>{formatRupiah(item.subtotal)}</strong>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #F0E6DC', paddingTop: 12, marginBottom: 14 }}>
        <strong>Total</strong>
        <strong style={{ color: '#D4956A' }}>{formatRupiah(order.total)}</strong>
      </div>
      {proofUrl ? (
        <a href={proofUrl} target="_blank" rel="noreferrer" style={{ display: 'block', background: '#FDF0E4', color: '#D4956A', borderRadius: 14, padding: 12, fontWeight: 900, textAlign: 'center', marginBottom: 14 }}>Lihat Bukti Pembayaran</a>
      ) : (
        <p style={{ color: '#A07860', marginBottom: 14 }}>Belum ada bukti pembayaran.</p>
      )}
      <label style={{ display: 'grid', gap: 8, color: '#6B4C3B', fontWeight: 900 }}>
        Ubah Status
        <select value={order.status} onChange={e => updateStatus(order.id, e.target.value)} style={{ padding: '11px 12px', border: '2px solid #DEC9B2', borderRadius: 12 }}>
          {statuses.map(status => <option key={status} value={status}>{status}</option>)}
        </select>
      </label>
      {order.status === 'MENUNGGU_KONFIRMASI' && (
        <button onClick={() => updateStatus(order.id, 'DIBAYAR')} style={{ width: '100%', marginTop: 12, background: '#D4956A', color: 'white', border: 'none', borderRadius: 50, padding: '12px 16px', fontWeight: 900, cursor: 'pointer' }}>Konfirmasi Pembayaran</button>
      )}
    </aside>
  );
}

function ProductInput({ label, value, onChange, type = 'text' }) {
  return (
    <label style={{ display: 'grid', gap: 7, color: '#6B4C3B', fontWeight: 800, marginBottom: 12 }}>
      {label}
      <input type={type} value={value} onChange={e => onChange(e.target.value)} required style={{ padding: '11px 12px', border: '2px solid #DEC9B2', borderRadius: 12, outline: 'none' }} />
    </label>
  );
}
