import { NextResponse } from "next/server";
import { calculateTotal, getCartLines, type CartItem } from "@/lib/cart";
import { notifyDiscord } from "@/lib/notify";
import {
  addOrder,
  appendOrderLog,
  createOrderId,
  getOrderById,
  type Order,
} from "@/lib/orders";
import {
  applyStockReduction,
  readProducts,
  type ProductRecord,
} from "@/lib/product-store";
import {
  normalizeOrderInput,
  validateOrder,
  type OrderField,
} from "@/lib/validateOrder";

function badRequest(body: Record<string, unknown>) {
  return NextResponse.json(body, { status: 400 });
}

export async function POST(request: Request) {
  let payload: { customer?: unknown; items?: unknown };

  try {
    payload = (await request.json()) as { customer?: unknown; items?: unknown };
  } catch {
    return badRequest({ error: "Invalid JSON body." });
  }

  const customer = normalizeOrderInput(
    (payload.customer ?? {}) as Partial<Record<OrderField, unknown>>,
  );

  const fieldErrors = validateOrder(customer);
  if (Object.keys(fieldErrors).length > 0) {
    return badRequest({
      error: "Please fix the highlighted fields.",
      errors: fieldErrors,
    });
  }

  let products: ProductRecord[];

  try {
    products = await readProducts();
  } catch (error) {
    console.error("[orders] Failed to read products.", error);
    return NextResponse.json(
      { error: "Could not load products. Please try again." },
      { status: 500 },
    );
  }

  if (!Array.isArray(payload.items) || payload.items.length === 0) {
    return badRequest({ error: "Your cart is empty." });
  }

  const cartItems: CartItem[] = [];

  for (const entry of payload.items) {
    if (typeof entry !== "object" || entry === null) {
      return badRequest({ error: "Invalid cart item." });
    }

    const { id, quantity } = entry as Partial<CartItem>;

    if (typeof id !== "number" || !Number.isInteger(id)) {
      return badRequest({ error: "Invalid cart item id." });
    }

    if (
      typeof quantity !== "number" ||
      !Number.isInteger(quantity) ||
      quantity < 1
    ) {
      return badRequest({ error: "Invalid cart item quantity." });
    }

    if (cartItems.some((item) => item.id === id)) {
      return badRequest({ error: "Duplicate cart item." });
    }

    const product = products.find((item) => item.id === id);
    if (!product) {
      return badRequest({ error: `Product ${id} no longer exists.` });
    }

    if (quantity > product.stock) {
      return badRequest({
        error: `Only ${product.stock} of ${product.name} left in stock.`,
      });
    }

    cartItems.push({ id, quantity });
  }

  const lines = getCartLines(cartItems, products);

  const order: Order = {
    id: createOrderId(),
    createdAt: new Date().toISOString(),
    status: "pending",
    customer,
    items: lines.map(({ product, quantity }) => ({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity,
    })),
    total: calculateTotal(lines),
  };

  await addOrder(order);

  let lowStock: ProductRecord[] = [];

  try {
    const result = await applyStockReduction(cartItems);
    lowStock = result.lowStock;
  } catch (error) {
    console.error("[orders] Failed to reduce stock.", error);
  }

  try {
    await appendOrderLog(order);
  } catch (error) {
    console.error("[orders] Failed to append order log.", error);
  }

  await notifyDiscord(order, lowStock);

  return NextResponse.json({ id: order.id }, { status: 201 });
}

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id");

  if (!id) {
    return badRequest({ error: "Missing order id." });
  }

  const order = await getOrderById(id);

  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  return NextResponse.json(order);
}
