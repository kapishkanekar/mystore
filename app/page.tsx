import AddToCartButton from "@/components/AddToCartButton";
import products from "@/data/products.json";
import { formatINR } from "@/lib/format";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">Products</h1>
        <p className="mt-1 text-zinc-600 dark:text-zinc-400">
          Browse our latest gear.
        </p>
      </div>

      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {products.map((product) => (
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
    </main>
  );
}
