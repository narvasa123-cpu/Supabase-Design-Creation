import React, { createContext, useContext, useState, ReactNode } from 'react';

interface CartItemType {
  bouquet_id: number;
  quantity: number;
}

interface CartContextType {
  cart: CartItemType[];
  addToCart: (bouquetId: number, quantity: number) => void;
  removeFromCart: (bouquetId: number) => void;
  updateQuantity: (bouquetId: number, quantity: number) => void;
  clearCart: () => void;
  getCartTotal: () => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItemType[]>(() => {
    // Initialize from sessionStorage if available
    if (typeof window !== 'undefined') {
      const stored = sessionStorage.getItem('cart');
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch {
          return [];
        }
      }
    }
    return [];
  });

  const addToCart = (bouquetId: number, quantity: number) => {
    setCart(prev => {
      const existing = prev.find(item => item.bouquet_id === bouquetId);
      const newCart = existing
        ? prev.map(item => 
            item.bouquet_id === bouquetId 
              ? { ...item, quantity: item.quantity + quantity }
              : item
          )
        : [...prev, { bouquet_id: bouquetId, quantity }];
      
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('cart', JSON.stringify(newCart));
      }
      return newCart;
    });
  };

  const removeFromCart = (bouquetId: number) => {
    setCart(prev => {
      const newCart = prev.filter(item => item.bouquet_id !== bouquetId);
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('cart', JSON.stringify(newCart));
      }
      return newCart;
    });
  };

  const updateQuantity = (bouquetId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(bouquetId);
      return;
    }
    setCart(prev => {
      const newCart = prev.map(item => 
        item.bouquet_id === bouquetId 
          ? { ...item, quantity }
          : item
      );
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('cart', JSON.stringify(newCart));
      }
      return newCart;
    });
  };

  const clearCart = () => {
    setCart([]);
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('cart');
    }
  };

  const getCartTotal = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  return (
    <CartContext.Provider value={{ 
      cart, 
      addToCart, 
      removeFromCart, 
      updateQuantity, 
      clearCart,
      getCartTotal
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}