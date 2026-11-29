export type SortOption = "newest" | "inStock" | "price-desc" | "price-asc";

export type SortableProduct = {
  id: number;
  name: string;
  price: number;
  description: string;
  stock: number;
  addedAt: string;
};

export const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "newest", label: "Newest addition" },
  { value: "inStock", label: "In stock" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "price-asc", label: "Price: low to high" },
];

function newestFirst(a: SortableProduct, b: SortableProduct): number {
  return new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime();
}

export function sortProducts<T extends SortableProduct>(
  products: T[],
  option: SortOption,
): T[] {
  const sorted = [...products];

  switch (option) {
    case "inStock":
      return sorted.sort((a, b) => {
        const aInStock = a.stock > 0 ? 1 : 0;
        const bInStock = b.stock > 0 ? 1 : 0;
        if (aInStock !== bInStock) return bInStock - aInStock;
        return newestFirst(a, b);
      });
    case "price-desc":
      return sorted.sort((a, b) => b.price - a.price);
    case "price-asc":
      return sorted.sort((a, b) => a.price - b.price);
    case "newest":
    default:
      return sorted.sort(newestFirst);
  }
}
