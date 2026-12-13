"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type CartLine = { id: number; quantity: number };

type CartContextValue = {
  lines: CartLine[];
  totalCount: number;
  addItem: (id: number) => void;
  setQuantity: (id: number, quantity: number) => void;
  removeItem: (id: number) => void;
  clear: () => void;
  loaded: boolean;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "restaurant-cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Load the saved cart once, after the page appears in the browser.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setLines(JSON.parse(saved));
    } catch {
      // Corrupt data? Start with an empty cart.
    }
    setLoaded(true);
  }, []);

  // Save whenever the cart changes (but not before the first load).
  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines, loaded]);

  function addItem(id: number) {
    setLines((current) => {
      const existing = current.find((l) => l.id === id);
      if (existing) {
        return current.map((l) =>
          l.id === id ? { ...l, quantity: Math.min(l.quantity + 1, 20) } : l,
        );
      }
      return [...current, { id, quantity: 1 }];
    });
  }

  function setQuantity(id: number, quantity: number) {
    if (quantity <= 0) return removeItem(id);
    setLines((current) =>
      current.map((l) =>
        l.id === id ? { ...l, quantity: Math.min(quantity, 20) } : l,
      ),
    );
  }

  function removeItem(id: number) {
    setLines((current) => current.filter((l) => l.id !== id));
  }

  function clear() {
    setLines([]);
  }

  const totalCount = lines.reduce((sum, l) => sum + l.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        lines,
        totalCount,
        addItem,
        setQuantity,
        removeItem,
        clear,
        loaded,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
