"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type CartLine = {
  key: string;
  id: number;
  toppingIds: number[];
  quantity: number;
};

export function makeKey(id: number, toppingIds: number[]): string {
  return `${id}:${[...toppingIds].sort((a, b) => a - b).join(",")}`;
}

// Saved carts come from localStorage, which the user can edit and which
// may be in an older format. Rebuild every line instead of trusting it.
function cleanLines(raw: unknown): CartLine[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((l) => typeof l?.id === "number" && typeof l?.quantity === "number")
    .map((l) => {
      const toppingIds: number[] = Array.isArray(l.toppingIds)
        ? ([
            ...new Set(
              l.toppingIds.filter((t: unknown) => typeof t === "number"),
            ),
          ] as number[])
        : [];
      return {
        key: makeKey(l.id, toppingIds),
        id: l.id,
        toppingIds,
        quantity: Math.min(Math.max(l.quantity, 1), 20),
      };
    });
}

type CartContextValue = {
  lines: CartLine[];
  totalCount: number;
  addItem: (id: number, toppingIds?: number[]) => void;
  setQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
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
      if (saved) setLines(cleanLines(JSON.parse(saved)));
    } catch {
      // Corrupt data? Start with an empty cart.
    }
    setLoaded(true);
  }, []);

  // Save whenever the cart changes (but not before the first load).
  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines, loaded]);

  function addItem(id: number, toppingIds: number[] = []) {
    const key = makeKey(id, toppingIds);
    setLines((current) => {
      const existing = current.find((l) => l.key === key);
      if (existing) {
        return current.map((l) =>
          l.key === key ? { ...l, quantity: Math.min(l.quantity + 1, 20) } : l,
        );
      }
      return [...current, { key, id, toppingIds, quantity: 1 }];
    });
  }

  function setQuantity(key: string, quantity: number) {
    if (quantity <= 0) return removeItem(key);
    setLines((current) =>
      current.map((l) =>
        l.key === key ? { ...l, quantity: Math.min(quantity, 20) } : l,
      ),
    );
  }

  function removeItem(key: string) {
    setLines((current) => current.filter((l) => l.key !== key));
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

export function useOptionalCart() {
  return useContext(CartContext);
}
