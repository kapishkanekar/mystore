import { randomUUID } from "node:crypto";
import { appendFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { formatINR } from "@/lib/format";
import type { OrderInput } from "@/lib/validateOrder";

export type OrderStatus = "pending";

export type OrderItem = {
  id: number;
  name: string;
  price: number;
  quantity: number;
};

export type Order = {
  id: string;
  createdAt: string;
  status: OrderStatus;
  customer: OrderInput;
  items: OrderItem[];
  total: number;
};

const ORDERS_FILE = path.join(process.cwd(), "data", "orders.json");
const ORDER_LOG_FILE = path.join(process.cwd(), "data", "order-log.txt");

let writeQueue: Promise<unknown> = Promise.resolve();

async function readOrders(): Promise<Order[]> {
  try {
    const raw = await readFile(ORDERS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Order[]) : [];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

async function writeOrders(orders: Order[]): Promise<void> {
  await mkdir(path.dirname(ORDERS_FILE), { recursive: true });
  await writeFile(ORDERS_FILE, `${JSON.stringify(orders, null, 2)}\n`, "utf8");
}

export function createOrderId(): string {
  return randomUUID();
}

export async function addOrder(order: Order): Promise<Order> {
  const task = writeQueue.then(async () => {
    const orders = await readOrders();
    orders.push(order);
    await writeOrders(orders);
    return order;
  });

  writeQueue = task.catch(() => undefined);
  return task;
}

export async function getOrderById(id: string): Promise<Order | null> {
  const orders = await readOrders();
  return orders.find((order) => order.id === id) ?? null;
}

export async function appendOrderLog(order: Order): Promise<void> {
  const line = `${order.createdAt} | ${order.id} | ${order.customer.name} | ${formatINR(order.total)}\n`;

  await mkdir(path.dirname(ORDER_LOG_FILE), { recursive: true });
  await appendFile(ORDER_LOG_FILE, line, "utf8");
}
