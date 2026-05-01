/**
 * Cart Context - Manages shopping cart state
 */
import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cart') || '[]');
    } catch { return []; }
  });

  // Persist cart
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(items));
  }, [items]);

  const addItem = useCallback((product, quantity = 1) => {
    setItems(prev => {
      const existing = prev.find(i => i.productId === product._id);
      if (existing) {
        const newQty = existing.quantity + quantity;
        if (newQty > product.stock) {
          toast.error(`Only ${product.stock} units available`);
          return prev;
        }
        toast.success('Quantity updated');
        return prev.map(i => i.productId === product._id ? { ...i, quantity: newQty } : i);
      }
      if (quantity > product.stock) {
        toast.error(`Only ${product.stock} units available`);
        return prev;
      }
      toast.success(`${product.name} added to cart`);
      return [...prev, {
        productId: product._id,
        name: product.name,
        composition: product.composition,
        manufacturer: product.manufacturer,
        packSize: product.packSize,
        price: product.price,
        gstRate: product.gstRate,
        stock: product.stock,
        minOrderQty: product.minOrderQty || 1,
        quantity
      }];
    });
  }, []);

  const updateQty = useCallback((productId, quantity) => {
    setItems(prev => {
      const item = prev.find(i => i.productId === productId);
      if (!item) return prev;
      if (quantity > item.stock) {
        toast.error(`Only ${item.stock} units available`);
        return prev;
      }
      if (quantity < item.minOrderQty) {
        toast.error(`Minimum order is ${item.minOrderQty} units`);
        return prev;
      }
      return prev.map(i => i.productId === productId ? { ...i, quantity } : i);
    });
  }, []);

  const removeItem = useCallback((productId) => {
    setItems(prev => prev.filter(i => i.productId !== productId));
    toast.success('Item removed');
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const gstTotal = items.reduce((sum, i) => sum + (i.price * i.quantity * i.gstRate / 100), 0);
  const total = subtotal + gstTotal;
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addItem, updateQty, removeItem, clearCart, subtotal, gstTotal, total, itemCount }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
