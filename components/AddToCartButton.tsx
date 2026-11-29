"use client";

import { useEffect, useRef, useState } from "react";
import { useCart } from "@/components/CartProvider";

export default function AddToCartButton({
  productId,
  stock,
}: {
  productId: number;
  stock: number;
}) {
  const { addToCart, items } = useCart();
  const [added, setAdded] = useState(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inCart = items.find((item) => item.id === productId)?.quantity ?? 0;
  const outOfStock = stock <= 0;
  const atMax = inCart >= stock;

  useEffect(() => {
    return () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    };
  }, []);

  function handleClick() {
    addToCart(productId);
    setAdded(true);

    if (resetTimer.current) clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => setAdded(false), 1000);
  }

  const label = added
    ? "Added ✓"
    : outOfStock
      ? "Out of stock"
      : atMax
        ? "Max in cart"
        : "Add to cart";

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={outOfStock || atMax}
      className="mt-4 w-full rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background transition-colors hover:bg-[#383838] disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-[#ccc]"
    >
      {label}
    </button>
  );
}
