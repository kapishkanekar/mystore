export type StockItem = {
  id: number;
  quantity: number;
};

export function reduceStock<T extends { id: number; stock: number }>(
  products: T[],
  items: StockItem[],
): T[] {
  return products.map((product) => {
    const ordered = items.find((item) => item.id === product.id);
    if (!ordered) return product;

    return {
      ...product,
      stock: Math.max(product.stock - ordered.quantity, 0),
    };
  });
}
