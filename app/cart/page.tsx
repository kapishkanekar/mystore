"use client";

import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import products from "@/data/products.json";
import { getCartLines } from "@/lib/cart";
import { formatINR } from "@/lib/format";

export default function CartPage() {
  const { items, total, increment, decrement, removeFromCart } = useCart();
  const lines = getCartLines(items, products);

  if (lines.length === 0) {
    return (
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-semibold tracking-tight">Your cart</h1>
        <p className="mt-4 text-zinc-600 dark:text-zinc-400">
          Your cart is empty.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background transition-colors hover:bg-[#383838] dark:hover:bg-[#ccc]"
        >
          Continue shopping
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold tracking-tight">Your cart</h1>

      <ul className="mt-8 flex flex-col gap-4">
        {lines.map(({ product, quantity }) => (
          <li
            key={product.id}
            className="flex flex-col gap-4 rounded-xl border border-black/[.08] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-white/[.145] dark:bg-zinc-900"
          >
            <div className="min-w-0">
              <h2 className="font-medium">{product.name}</h2>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                {formatINR(product.price)} each
                {quantity >= product.stock && (
                  <span className="ml-2 text-amber-600 dark:text-amber-400">
                    (max stock reached)
                  </span>
                )}
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => decrement(product.id)}
                  disabled={quantity <= 1}
                  aria-label={`Decrease quantity of ${product.name}`}
                  className="h-8 w-8 rounded-lg border border-black/[.12] text-sm font-medium transition-colors hover:bg-black/[.04] disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/[.2] dark:hover:bg-white/[.08]"
                >
                  -
                </button>
                <span className="w-8 text-center text-sm font-medium">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => increment(product.id)}
                  disabled={quantity >= product.stock}
                  aria-label={`Increase quantity of ${product.name}`}
                  className="h-8 w-8 rounded-lg border border-black/[.12] text-sm font-medium transition-colors hover:bg-black/[.04] disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/[.2] dark:hover:bg-white/[.08]"
                >
                  +
                </button>
              </div>

              <span className="w-24 text-right text-sm font-semibold">
                {formatINR(product.price * quantity)}
              </span>

              <button
                type="button"
                onClick={() => removeFromCart(product.id)}
                className="text-sm text-red-600 transition-colors hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
              >
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-8 flex items-center justify-between border-t border-black/[.08] pt-6 dark:border-white/[.145]">
        <span className="text-lg font-medium">Total</span>
        <span className="text-lg font-semibold">{formatINR(total)}</span>
      </div>

      <Link
        href="/checkout"
        className="mt-6 block w-full rounded-lg bg-foreground px-4 py-3 text-center text-sm font-medium text-background transition-colors hover:bg-[#383838] dark:hover:bg-[#ccc]"
      >
        Proceed to checkout
      </Link>
    </main>
  );
}
