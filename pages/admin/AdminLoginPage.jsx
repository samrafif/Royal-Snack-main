import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch } from '../../utils/api';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const data = await apiFetch('/api/admin/login', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      localStorage.setItem('royal_admin_token', data.token);
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #6B4C3B, #3B2A1A)', display: 'grid', placeItems: 'center', padding: 24 }}>
      <form onSubmit={submit} style={{ width: '100%', maxWidth: 430, background: '#FDF6F0', borderRadius: 24, padding: 32, boxShadow: '0 30px 80px rgba(0,0,0,0.28)' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#6B4C3B', textDecoration: 'none', marginBottom: 24 }}>
          <img src="/Royal.jpeg" alt="Royal Snacks" style={{ width: 46, height: 46, borderRadius: '50%', objectFit: 'cover', border: '2px solid #D4956A' }} />
          <strong style={{ fontFamily: "'Fraunces', serif", fontSize: 21 }}>Royal Snacks Admin</strong>
        </Link>

        <h1 style={{ color: '#6B4C3B', fontSize: 30, marginBottom: 8 }}>Masuk Admin</h1>
        <p style={{ color: '#A07860', marginBottom: 22 }}>Kelola pesanan, konfirmasi pembayaran, dan update katalog produk.</p>

        {error && <div style={{ background: '#FDECEC', border: '1px solid #F3B7B7', color: '#9F3838', borderRadius: 12, padding: 12, marginBottom: 16, fontWeight: 700 }}>{error}</div>}

        <label style={{ display: 'grid', gap: 7, color: '#6B4C3B', fontWeight: 800, marginBottom: 14 }}>
          Username
          <input value={form.username} onChange={e => setForm(prev => ({ ...prev, username: e.target.value }))} required style={{ padding: '13px 14px', border: '2px solid #DEC9B2', borderRadius: 12, outline: 'none' }} />
        </label>
        <label style={{ display: 'grid', gap: 7, color: '#6B4C3B', fontWeight: 800, marginBottom: 20 }}>
          Password
          <input type="password" value={form.password} onChange={e => setForm(prev => ({ ...prev, password: e.target.value }))} required style={{ padding: '13px 14px', border: '2px solid #DEC9B2', borderRadius: 12, outline: 'none' }} />
        </label>

        <button disabled={loading} style={{ width: '100%', background: loading ? '#A07860' : '#D4956A', color: 'white', border: 'none', borderRadius: 50, padding: '14px 18px', fontWeight: 900, cursor: loading ? 'not-allowed' : 'pointer' }}>
          {loading ? 'Memeriksa...' : 'Masuk Panel'}
        </button>
      </form>
    </main>
  );
}
