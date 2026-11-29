"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { formatINR } from "@/lib/format";
import type { Order } from "@/lib/orders";

type LoadState = "loading" | "ready" | "error";

function OrderConfirmation() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("id");
  const [order, setOrder] = useState<Order | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (!orderId) return;

    const id = orderId;
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch(
          `/api/orders?id=${encodeURIComponent(id)}`,
        );

        if (!response.ok) throw new Error("Order not found");

        const data = (await response.json()) as Order;
        if (!cancelled) {
          setOrder(data);
        }
      } catch {
        if (!cancelled) setLoadError(true);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [orderId]);

  const state: LoadState = !orderId || loadError ? "error" : order ? "ready" : "loading";

  if (state === "loading") {
    return (
      <p className="text-zinc-600 dark:text-zinc-400">Loading your order...</p>
    );
  }

  if (state === "error" || !order) {
    return (
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">
          Order not found
        </h1>
        <p className="mt-4 text-zinc-600 dark:text-zinc-400">
          We could not find that order. If you just placed it, check the link in
          your confirmation.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background transition-colors hover:bg-[#383838] dark:hover:bg-[#ccc]"
        >
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight">
        Thank you, {order.customer.name}!
      </h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">
        Your order has been placed and is now{" "}
        <span className="font-medium text-amber-600 dark:text-amber-400">
          {order.status}
        </span>
        . A confirmation would normally be sent to {order.customer.email}.
      </p>

      <div className="mt-6 rounded-xl border border-black/[.08] bg-white p-5 shadow-sm dark:border-white/[.145] dark:bg-zinc-900">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-zinc-600 dark:text-zinc-400">
          <span>
            Order <span className="font-medium">{order.id}</span>
          </span>
          <span>{new Date(order.createdAt).toLocaleString("en-IN")}</span>
        </div>

        <ul className="mt-4 flex flex-col gap-3">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-3 text-sm">
              <span className="min-w-0">
                <span className="font-medium">{item.name}</span>
                <span className="block text-zinc-500 dark:text-zinc-400">
                  {item.quantity} x {formatINR(item.price)}
                </span>
              </span>
              <span className="whitespace-nowrap font-medium">
                {formatINR(item.price * item.quantity)}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex items-center justify-between border-t border-black/[.08] pt-4 dark:border-white/[.145]">
          <span className="font-medium">Total</span>
          <span className="font-semibold">{formatINR(order.total)}</span>
        </div>
      </div>

      <div className="mt-6 text-sm text-zinc-600 dark:text-zinc-400">
        Delivering to {order.customer.address}
      </div>

      <Link
        href="/"
        className="mt-6 inline-block rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background transition-colors hover:bg-[#383838] dark:hover:bg-[#ccc]"
      >
        Continue shopping
      </Link>
    </div>
  );
}

export default function OrderConfirmationPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <p className="text-zinc-600 dark:text-zinc-400">
            Loading your order...
          </p>
        }
      >
        <OrderConfirmation />
      </Suspense>
    </main>
  );
}
