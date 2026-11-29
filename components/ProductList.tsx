"use client";

import { useMemo, useState } from "react";
import AddToCartButton from "@/components/AddToCartButton";
import { formatINR } from "@/lib/format";
import {
  SORT_OPTIONS,
  sortProducts,
  type SortOption,
  type SortableProduct,
} from "@/lib/sortProducts";

export default function ProductList({
  products,
}: {
  products: SortableProduct[];
}) {
  const [option, setOption] = useState<SortOption>("newest");
  const sorted = useMemo(
    () => sortProducts(products, option),
    [products, option],
  );

  return (
    <>
      <div className="mb-6 flex justify-end">
        <label className="flex items-center gap-2 text-sm">
          <span className="text-zinc-600 dark:text-zinc-400">Sort by</span>
          <select
            value={option}
            onChange={(event) => setOption(event.target.value as SortOption)}
            className="rounded-lg border border-black/[.12] bg-white px-3 py-2 text-sm text-foreground shadow-sm outline-none transition-colors focus:border-zinc-500 dark:border-white/[.2] dark:bg-zinc-900 dark:focus:border-zinc-400"
          >
            {SORT_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {sorted.map((product) => (
          <li
            key={product.id}
            className="flex flex-col rounded-xl border border-black/[.08] bg-white p-5 shadow-sm dark:border-white/[.145] dark:bg-zinc-900"
          >
            <h2 className="text-lg font-medium">{product.name}</h2>
            <p className="mt-2 flex-1 text-sm text-zinc-600 dark:text-zinc-400">
              {product.description}
            </p>
            <div className="mt-4 flex items-center justify-between gap-3">
              <span className="text-xl font-semibold">
                {formatINR(product.price)}
              </span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
              </span>
            </div>
            <AddToCartButton productId={product.id} stock={product.stock} />
          </li>
        ))}
      </ul>
    </>
  );
}
