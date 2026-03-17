import React, { createContext, useContext, useState, useCallback } from 'react';
import { CartItem, Dish } from '@/types';

interface CartContextType {
  items: CartItem[];
  addItem: (dish: Dish, quantity: number, restaurantId: string) => void;
  removeItem: (dishId: string) => void;
  updateQuantity: (dishId: string, quantity: number) => void;
  clearCart: () => void;
  total: number;
  itemCount: number;
  restaurantId: string | null;
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [restaurantId, setRestaurantId] = useState<string | null>(null);

  const addItem = useCallback((dish: Dish, qty: number, restId: string) => {
    // si on commande depuis un autre resto, on vide d'abord
    if (restaurantId && restaurantId !== restId) {
      setItems([]);
    }
    setRestaurantId(restId);

    setItems((prev) => {
      const existing = prev.find((item) => item.dish.id === dish.id);
      if (existing) {
        return prev.map((item) =>
          item.dish.id === dish.id
            ? { ...item, quantity: item.quantity + qty }
            : item
        );
      }
      return [...prev, { dish, quantity: qty }];
    });
  }, [restaurantId]);

  const removeItem = useCallback((dishId: string) => {
    setItems((prev) => {
      const filtered = prev.filter((item) => item.dish.id !== dishId);
      if (filtered.length === 0) setRestaurantId(null);
      return filtered;
    });
  }, []);

  const updateQuantity = useCallback((dishId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(dishId);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.dish.id === dishId ? { ...item, quantity } : item
      )
    );
  }, [removeItem]);

  const clearCart = useCallback(() => {
    setItems([]);
    setRestaurantId(null);
  }, []);

  const total = items.reduce((sum, item) => sum + item.dish.price * item.quantity, 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, addItem, removeItem, updateQuantity, clearCart, total, itemCount, restaurantId }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart doit être utilisé dans un CartProvider');
  return ctx;
}
