import { formatINR } from "@/lib/format";
import type { Order } from "@/lib/orders";

export type LowStockProduct = {
  name: string;
  stock: number;
};

export function buildOrderMessage(
  order: Order,
  lowStock: LowStockProduct[] = [],
): string {
  const lines = [
    `New order ${order.id}`,
    `Customer: ${order.customer.name}`,
    "Items:",
    ...order.items.map(
      (item) =>
        `- ${item.name} x${item.quantity} (${formatINR(item.price * item.quantity)})`,
    ),
    `Total: ${formatINR(order.total)}`,
  ];

  if (lowStock.length > 0) {
    lines.push(
      `Low stock: ${lowStock
        .map((product) => `${product.name} (${product.stock} left)`)
        .join(", ")}`,
    );
  }

  return lines.join("\n");
}

export async function notifyDiscord(
  order: Order,
  lowStock: LowStockProduct[] = [],
): Promise<void> {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;

  if (!webhookUrl) {
    console.warn(
      "[notify] DISCORD_WEBHOOK_URL is not set; skipping Discord notification.",
    );
    return;
  }

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: buildOrderMessage(order, lowStock) }),
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      console.error(
        `[notify] Discord webhook returned ${response.status} ${response.statusText}.`,
      );
    }
  } catch (error) {
    console.error("[notify] Discord webhook request failed.", error);
  }
}
