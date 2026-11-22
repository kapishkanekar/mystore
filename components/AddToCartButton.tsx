"use client";

import { useCart } from "@/components/CartProvider";

export default function AddToCartButton({
  productId,
  stock,
}: {
  productId: number;
  stock: number;
}) {
  const { addToCart, items } = useCart();
  const inCart = items.find((item) => item.id === productId)?.quantity ?? 0;
  const outOfStock = stock <= 0;
  const atMax = inCart >= stock;

  return (
    <button
      type="button"
      onClick={() => addToCart(productId)}
      disabled={outOfStock || atMax}
      className="mt-4 w-full rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background transition-colors hover:bg-[#383838] disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-[#ccc]"
    >
      {outOfStock ? "Out of stock" : atMax ? "Max in cart" : "Add to cart"}
    </button>
  );
}
