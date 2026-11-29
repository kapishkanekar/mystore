"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/components/CartProvider";

export default function Header() {
  const { itemCount } = useCart();
  const [popping, setPopping] = useState(false);
  const previousCount = useRef(itemCount);

  useEffect(() => {
    const previous = previousCount.current;
    previousCount.current = itemCount;

    if (itemCount <= previous) return;

    const frame = requestAnimationFrame(() => setPopping(true));
    const timeout = window.setTimeout(() => setPopping(false), 150);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timeout);
    };
  }, [itemCount]);

  return (
    <header className="border-b border-black/[.08] dark:border-white/[.145]">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <Link
          href="/"
          className="text-3xl font-semibold tracking-tight sm:text-4xl"
        >
          MyStore
        </Link>
        <Link
          href="/cart"
          className="flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-black/[.04] dark:hover:bg-white/[.08]"
        >
          Cart
          <span
            className={`flex h-6 min-w-6 items-center justify-center rounded-full bg-foreground px-1.5 text-xs font-semibold text-background transition-transform duration-150 ease-out ${
              popping ? "scale-125" : "scale-100"
            }`}
          >
            {itemCount}
          </span>
        </Link>
      </div>
    </header>
  );
}
