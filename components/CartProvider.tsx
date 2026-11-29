"use client";

import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import products from "@/data/products.json";
import {
  addItem,
  calculateItemCount,
  calculateTotal,
  getCartLines,
  removeItem,
  setQuantity,
  type CartItem,
} from "@/lib/cart";
import {
  getCartSnapshot,
  getServerCartSnapshot,
  subscribeToCart,
  writeCart,
} from "@/lib/cart-store";

type CartContextValue = {
  items: CartItem[];
  itemCount: number;
  total: number;
  addToCart: (productId: number) => void;
  increment: (productId: number) => void;
  decrement: (productId: number) => void;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function stockOf(productId: number): number {
  return products.find((product) => product.id === productId)?.stock ?? 0;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(
    subscribeToCart,
    getCartSnapshot,
    getServerCartSnapshot,
  );

  const value = useMemo<CartContextValue>(() => {
    const update = (next: (current: CartItem[]) => CartItem[]) => {
      writeCart(next(items));
    };

    return {
      items,
      itemCount: calculateItemCount(items),
      total: calculateTotal(getCartLines(items, products)),
      addToCart: (productId) =>
        update((current) => addItem(current, productId, stockOf(productId))),
      increment: (productId) =>
        update((current) => addItem(current, productId, stockOf(productId))),
      decrement: (productId) =>
        update((current) => {
          const item = current.find((entry) => entry.id === productId);
          if (!item) return current;
          return setQuantity(
            current,
            productId,
            item.quantity - 1,
            stockOf(productId),
          );
        }),
      removeFromCart: (productId) =>
        update((current) => removeItem(current, productId)),
      clearCart: () => writeCart([]),
    };
  }, [items]);

  return <CartContext value={value}>{children}</CartContext>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
