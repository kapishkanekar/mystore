import products from "@/data/products.json";
import { parseCart, type CartItem } from "@/lib/cart";

const STORAGE_KEY = "mystore.cart";
const EMPTY_CART: CartItem[] = [];

let cache: CartItem[] | null = null;
let cacheRaw: string | null | undefined = undefined;
const listeners = new Set<() => void>();

function readRaw(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function getCartSnapshot(): CartItem[] {
  const raw = readRaw();
  if (raw === cacheRaw && cache) return cache;

  let items: CartItem[] = [];
  if (raw) {
    try {
      items = parseCart(JSON.parse(raw), products);
    } catch {
      items = [];
    }
  }

  cacheRaw = raw;
  cache = items;
  return items;
}

export function getServerCartSnapshot(): CartItem[] {
  return EMPTY_CART;
}

export function subscribeToCart(listener: () => void): () => void {
  listeners.add(listener);

  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      cache = null;
      cacheRaw = undefined;
      listener();
    }
  };
  window.addEventListener("storage", handleStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

export function writeCart(items: CartItem[]): void {
  const raw = JSON.stringify(items);

  try {
    localStorage.setItem(STORAGE_KEY, raw);
  } catch {
    // Keep the in-memory cart working even if storage is unavailable.
  }

  cacheRaw = raw;
  cache = items;
  listeners.forEach((listener) => listener());
}
