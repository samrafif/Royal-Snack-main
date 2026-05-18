import React, { useState } from 'react';
import { useCart } from '../context/CartContext';

const loadSnapScript = () => {
  return new Promise((resolve) => {
    if (window.snap) { resolve(); return; }
    const s = document.createElement('script');
    s.src = 'https://app.sandbox.midtrans.com/snap/snap.js';
    s.setAttribute('data-client-key', import.meta.env.VITE_MIDTRANS_CLIENT_KEY);
    s.onload = resolve;
    document.head.appendChild(s);
  });
};

export default function TombolBayar() {
  const { keranjang, totalHarga, kosongkanKeranjang } = useCart();
  const [loading, setLoading] = useState(false);

  const handleBayar = async () => {
    if (keranjang.length === 0) {
      alert('Keranjang masih kosong!');
      return;
    }

    setLoading(true);

    try {
      await loadSnapScript();

      const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/bayar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: 'ORDER-' + Date.now(),
          total: totalHarga,
          nama: 'Pelanggan',
          email: 'pelanggan@email.com',
          items: keranjang.map(p => ({
            id: String(p.id),
            name: p.nama,
            price: p.harga,
            quantity: p.qty,
          })),
        }),
      });

      const data = await res.json();

      if (!data.success) throw new Error(data.pesan);

      window.snap.pay(data.token, {
        onSuccess: () => {
          alert('✅ Pembayaran berhasil! Terima kasih sudah belanja.');
          kosongkanKeranjang();
        },
        onPending: () => {
          alert('⏳ Selesaikan pembayaranmu sebelum expired!');
        },
        onError: () => {
          alert('❌ Pembayaran gagal. Silakan coba lagi.');
        },
        onClose: () => {
          console.log('Popup ditutup tanpa bayar');
        },
      });

    } catch (err) {
      alert('Terjadi error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleBayar}
      disabled={loading || keranjang.length === 0}
      style={{
        width: '100%',
        padding: '14px',
        borderRadius: 50,
        border: 'none',
        background: keranjang.length === 0 ? '#ccc' : (loading ? '#A07860' : '#D4956A'),
        color: 'white',
        fontSize: 15,
        fontWeight: 700,
        cursor: keranjang.length === 0 || loading ? 'not-allowed' : 'pointer',
        transition: 'background 0.3s',
        letterSpacing: '0.03em',
      }}
    >
      {loading ? '⏳ Memproses...' : '💳 Bayar Sekarang'}
    </button>
  );
}
