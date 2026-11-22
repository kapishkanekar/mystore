export type Product = {
  id: number;
  name: string;
  price: number;
  description: string;
  stock: number;
};

export type CartItem = {
  id: number;
  quantity: number;
};

export type CartLine = {
  product: Product;
  quantity: number;
};

export function getCartLines(
  items: CartItem[],
  products: Product[],
): CartLine[] {
  return items.flatMap((item) => {
    const product = products.find((p) => p.id === item.id);
    return product ? [{ product, quantity: item.quantity }] : [];
  });
}

export function calculateTotal(lines: CartLine[]): number {
  return lines.reduce(
    (total, line) => total + line.product.price * line.quantity,
    0,
  );
}

export function calculateItemCount(items: CartItem[]): number {
  return items.reduce((count, item) => count + item.quantity, 0);
}

export function addItem(
  items: CartItem[],
  id: number,
  stock: number,
): CartItem[] {
  if (stock <= 0) return items;

  const existing = items.find((item) => item.id === id);
  if (!existing) return [...items, { id, quantity: 1 }];
  if (existing.quantity >= stock) return items;

  return items.map((item) =>
    item.id === id ? { ...item, quantity: item.quantity + 1 } : item,
  );
}

export function setQuantity(
  items: CartItem[],
  id: number,
  quantity: number,
  stock: number,
): CartItem[] {
  if (quantity <= 0) return items.filter((item) => item.id !== id);

  const clamped = Math.min(quantity, stock);
  return items.map((item) =>
    item.id === id ? { ...item, quantity: clamped } : item,
  );
}

export function removeItem(items: CartItem[], id: number): CartItem[] {
  return items.filter((item) => item.id !== id);
}

export function parseCart(value: unknown, products: Product[]): CartItem[] {
  if (!Array.isArray(value)) return [];

  const items: CartItem[] = [];

  for (const entry of value) {
    if (typeof entry !== "object" || entry === null) continue;

    const { id, quantity } = entry as Partial<CartItem>;
    if (typeof id !== "number" || !Number.isInteger(id)) continue;
    if (typeof quantity !== "number" || !Number.isInteger(quantity)) continue;
    if (items.some((item) => item.id === id)) continue;

    const product = products.find((p) => p.id === id);
    if (!product) continue;

    const clamped = Math.min(Math.max(quantity, 1), product.stock);
    if (clamped < 1) continue;

    items.push({ id, quantity: clamped });
  }

  return items;
}
