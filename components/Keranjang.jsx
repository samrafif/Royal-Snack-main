import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import TombolBayar from './TombolBayar';

const formatHarga = (h) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(h);

export default function Keranjang() {
  const { keranjang, tambahProduk, kurangiProduk, hapusProduk, totalItem, totalHarga } = useCart();
  const [buka, setBuka] = useState(false);

  return (
    <>
      {/* Tombol keranjang mengambang */}
      <button
        onClick={() => setBuka(true)}
        style={{
          position: 'fixed', bottom: 28, right: 28, zIndex: 1000,
          background: '#6B4C3B', color: 'white',
          width: 58, height: 58, borderRadius: '50%',
          border: 'none', fontSize: 22, cursor: 'pointer',
          boxShadow: '0 4px 20px rgba(107,76,59,0.35)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'transform 0.2s',
        }}
        onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
        onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
      >
        🛒
        {totalItem > 0 && (
          <span style={{
            position: 'absolute', top: -4, right: -4,
            background: '#D4956A', color: 'white',
            borderRadius: '50%', width: 22, height: 22,
            fontSize: 11, fontWeight: 700,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {totalItem}
          </span>
        )}
      </button>

      {/* Overlay */}
      {buka && (
        <div
          onClick={() => setBuka(false)}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)',
            zIndex: 1001,
          }}
        />
      )}

      {/* Panel keranjang */}
      <div style={{
        position: 'fixed', top: 0, right: 0, height: '100vh', width: 360,
        background: 'white', zIndex: 1002,
        transform: buka ? 'translateX(0)' : 'translateX(100%)',
        transition: 'transform 0.35s cubic-bezier(0.4,0,0.2,1)',
        display: 'flex', flexDirection: 'column',
        boxShadow: '-4px 0 30px rgba(0,0,0,0.12)',
      }}>
        {/* Header */}
        <div style={{
          padding: '20px 24px', borderBottom: '1px solid #F0E6DC',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, color: '#6B4C3B', margin: 0 }}>
            🛒 Keranjang ({totalItem})
          </h2>
          <button onClick={() => setBuka(false)} style={{
            background: 'none', border: 'none', fontSize: 22,
            cursor: 'pointer', color: '#A07860', lineHeight: 1,
          }}>✕</button>
        </div>

        {/* Isi keranjang */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 24px' }}>
          {keranjang.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: '#A07860' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🛒</div>
              <p style={{ fontSize: 14 }}>Keranjang masih kosong.<br />Yuk tambah produk dulu!</p>
            </div>
          ) : (
            keranjang.map(p => (
              <div key={p.id} style={{
                display: 'flex', gap: 12, marginBottom: 16,
                padding: '12px', borderRadius: 12,
                background: '#FDF6F0', border: '1px solid #F0E6DC',
              }}>
                <img src={p.src} alt={p.alt} style={{
                  width: 60, height: 60, borderRadius: 8, objectFit: 'cover', flexShrink: 0,
                }} />
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 13, fontWeight: 700, color: '#6B4C3B', margin: '0 0 4px' }}>{p.nama}</p>
                  <p style={{ fontSize: 13, color: '#D4956A', fontWeight: 700, margin: '0 0 8px' }}>
                    {formatHarga(p.harga)}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button onClick={() => kurangiProduk(p.id)} style={{
                      width: 26, height: 26, borderRadius: '50%', border: '1.5px solid #D4956A',
                      background: 'white', color: '#D4956A', fontWeight: 700, cursor: 'pointer', fontSize: 14,
                    }}>−</button>
                    <span style={{ fontWeight: 700, fontSize: 14, color: '#6B4C3B', minWidth: 20, textAlign: 'center' }}>
                      {p.qty}
                    </span>
                    <button onClick={() => tambahProduk(p)} style={{
                      width: 26, height: 26, borderRadius: '50%', border: '1.5px solid #D4956A',
                      background: '#D4956A', color: 'white', fontWeight: 700, cursor: 'pointer', fontSize: 14,
                    }}>+</button>
                    <button onClick={() => hapusProduk(p.id)} style={{
                      marginLeft: 'auto', background: 'none', border: 'none',
                      color: '#A07860', cursor: 'pointer', fontSize: 16,
                    }}>🗑</button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer total + bayar */}
        {keranjang.length > 0 && (
          <div style={{ padding: '16px 24px', borderTop: '1px solid #F0E6DC', background: 'white' }}>
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14,
            }}>
              <span style={{ fontSize: 14, color: '#A07860' }}>Total</span>
              <span style={{ fontSize: 18, fontWeight: 700, color: '#6B4C3B', fontFamily: "'Playfair Display', serif" }}>
                {formatHarga(totalHarga)}
              </span>
            </div>
            <TombolBayar />
          </div>
        )}
      </div>
    </>
  );
}
