import { createContext, useContext, useState, useCallback } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cartData, setCartData] = useState({
    concert: null,
    tier: null,
    quantity: 1
  });

  const setCart = useCallback((concert, tier, quantity = 1) => {
    setCartData({ concert, tier, quantity });
  }, []);

  const updateQuantity = useCallback((qty) => {
    setCartData(prev => ({ ...prev, quantity: qty }));
  }, []);

  const clearCart = useCallback(() => {
    setCartData({ concert: null, tier: null, quantity: 1 });
  }, []);

  const subtotal = cartData.tier ? parseFloat(cartData.tier.price) * cartData.quantity : 0;
  const convenienceFee = Math.round(subtotal * 0.05 * 100) / 100;
  const total = subtotal + convenienceFee;

  return (
    <CartContext.Provider value={{ ...cartData, setCart, updateQuantity, clearCart, subtotal, convenienceFee, total }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
