import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function TombolBayar() {
  const { keranjang } = useCart();
  const navigate = useNavigate();

  const handleBayar = async () => {
    if (keranjang.length === 0) {
      alert('Keranjang masih kosong!');
      return;
    }
    navigate('/checkout');
  };

  return (
    <button
      onClick={handleBayar}
      disabled={keranjang.length === 0}
      style={{
        width: '100%',
        padding: '14px',
        borderRadius: 50,
        border: 'none',
        background: keranjang.length === 0 ? '#ccc' : '#D4956A',
        color: 'white',
        fontSize: 15,
        fontWeight: 700,
        cursor: keranjang.length === 0 ? 'not-allowed' : 'pointer',
        transition: 'background 0.3s',
        letterSpacing: '0.03em',
      }}
    >
      Checkout Transfer Bank
    </button>
  );
}
