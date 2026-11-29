import ProductList from "@/components/ProductList";
import products from "@/data/products.json";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">Products</h1>
        <p className="mt-1 text-zinc-600 dark:text-zinc-400">
          Browse our latest gear.
        </p>
      </div>

      <ProductList products={products} />
    </main>
  );
}
