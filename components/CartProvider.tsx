"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

// Cart state (ECC frontend-patterns: Context for shared client state).
// Only the cart lives in localStorage — the auth token never does
// (ECC security-review: httpOnly cookie only).
export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  price: number;
  imageUrl: string;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeItem: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);
const STORAGE_KEY = "mount-cart";
const LEGACY_STORAGE_KEY = "daraz-clone-cart"; // pre-MOUNT rename; migrated once

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    try {
      const saved =
        localStorage.getItem(STORAGE_KEY) ??
        localStorage.getItem(LEGACY_STORAGE_KEY);
      if (saved) setItems(JSON.parse(saved) as CartItem[]);
      localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      // Corrupt cart storage should never break the shop.
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = useCallback(
    (item: Omit<CartItem, "quantity">, quantity = 1) => {
      setItems((previousItems) => {
        const existingItem = previousItems.find(
          (cartItem) => cartItem.productId === item.productId,
        );
        if (existingItem) {
          return previousItems.map((cartItem) =>
            cartItem.productId === item.productId
              ? { ...cartItem, quantity: Math.min(cartItem.quantity + quantity, 20) }
              : cartItem,
          );
        }
        return [...previousItems, { ...item, quantity }];
      });
    },
    [],
  );

  const removeItem = useCallback((productId: string) => {
    setItems((previousItems) =>
      previousItems.filter((cartItem) => cartItem.productId !== productId),
    );
  }, []);

  const setQuantity = useCallback((productId: string, quantity: number) => {
    setItems((previousItems) =>
      quantity <= 0
        ? previousItems.filter((cartItem) => cartItem.productId !== productId)
        : previousItems.map((cartItem) =>
            cartItem.productId === productId
              ? { ...cartItem, quantity: Math.min(quantity, 20) }
              : cartItem,
          ),
    );
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
      addItem,
      removeItem,
      setQuantity,
      clearCart,
    }),
    [items, addItem, removeItem, setQuantity, clearCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
}
