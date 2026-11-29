import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { reduceStock, type StockItem } from "@/lib/stock";

export type ProductRecord = {
  id: number;
  name: string;
  price: number;
  description: string;
  stock: number;
  addedAt: string;
};

const PRODUCTS_FILE = path.join(process.cwd(), "data", "products.json");

let writeQueue: Promise<unknown> = Promise.resolve();

export async function readProducts(): Promise<ProductRecord[]> {
  const raw = await readFile(PRODUCTS_FILE, "utf8");
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? (parsed as ProductRecord[]) : [];
}

export function applyStockReduction(items: StockItem[]): Promise<{
  products: ProductRecord[];
  lowStock: ProductRecord[];
}> {
  const task = writeQueue.then(async () => {
    const products = await readProducts();
    const updated = reduceStock(products, items);

    await writeFile(
      PRODUCTS_FILE,
      `${JSON.stringify(updated, null, 2)}\n`,
      "utf8",
    );

    const lowStock = updated.filter(
      (product) =>
        product.stock < 5 && items.some((item) => item.id === product.id),
    );

    return { products: updated, lowStock };
  });

  writeQueue = task.catch(() => undefined);
  return task;
}
