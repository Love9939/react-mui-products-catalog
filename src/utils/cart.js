import { useState, useEffect } from "react";

const CART_KEY = "cart_v1";

function readCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
function writeCart(cart) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch {}
}

export function useCart() {
  const [cart, setCart] = useState(() => readCart());

  useEffect(() => {
    writeCart(cart);
  }, [cart]);

  const addItem = (product, qty = 1) => {
    setCart((prev) => {
      const idx = prev.findIndex((p) => p.id === product.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + qty };
        return next;
      }
      return [...prev, { ...product, qty }];
    });
  };

  const updateQty = (productId, qty) => {
    setCart((prev) => {
      const next = prev
        .map((p) => (p.id === productId ? { ...p, qty } : p))
        .filter((p) => p.qty > 0);
      return next;
    });
  };

  const removeItem = (productId) => {
    setCart((prev) => prev.filter((p) => p.id !== productId));
  };

  const clearCart = () => setCart([]);

  const subtotal = cart.reduce(
    (sum, p) => sum + (Number(p.price) || 0) * (Number(p.qty) || 1),
    0
  );

  return { cart, addItem, updateQty, removeItem, clearCart, subtotal };
}
