import React, { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [keranjang, setKeranjang] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('royal_keranjang')) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('royal_keranjang', JSON.stringify(keranjang));
  }, [keranjang]);

  const tambahProduk = (produk) => {
    setKeranjang(prev => {
      const ada = prev.find(p => p.id === produk.id);
      if (ada) {
        return prev.map(p => p.id === produk.id ? { ...p, qty: p.qty + 1 } : p);
      }
      return [...prev, { ...produk, qty: 1 }];
    });
  };

  const hapusProduk = (id) => {
    setKeranjang(prev => prev.filter(p => p.id !== id));
  };

  const kurangiProduk = (id) => {
    setKeranjang(prev => {
      const item = prev.find(p => p.id === id);
      if (item.qty === 1) return prev.filter(p => p.id !== id);
      return prev.map(p => p.id === id ? { ...p, qty: p.qty - 1 } : p);
    });
  };

  const kosongkanKeranjang = () => setKeranjang([]);

  const totalItem = keranjang.reduce((sum, p) => sum + p.qty, 0);
  const totalHarga = keranjang.reduce((sum, p) => sum + p.harga * p.qty, 0);

  return (
    <CartContext.Provider value={{
      keranjang, tambahProduk, hapusProduk, kurangiProduk,
      kosongkanKeranjang, totalItem, totalHarga
    }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
