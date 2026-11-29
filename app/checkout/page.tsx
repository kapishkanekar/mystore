"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useCart } from "@/components/CartProvider";
import products from "@/data/products.json";
import { getCartLines } from "@/lib/cart";
import { formatINR } from "@/lib/format";
import {
  validateOrder,
  type OrderErrors,
  type OrderInput,
} from "@/lib/validateOrder";

const EMPTY_FORM: OrderInput = {
  name: "",
  email: "",
  phone: "",
  address: "",
};

const INPUT_CLASS =
  "w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none transition-colors focus:border-zinc-500 dark:bg-zinc-900 dark:focus:border-zinc-400";

type FieldProps = {
  id: keyof OrderInput;
  label: string;
  value: string;
  error?: string;
  placeholder: string;
  type?: "text" | "email" | "tel";
  textarea?: boolean;
  onChange: (field: keyof OrderInput, value: string) => void;
};

function Field({
  id,
  label,
  value,
  error,
  placeholder,
  type = "text",
  textarea = false,
  onChange,
}: FieldProps) {
  const describedBy = error ? `${id}-error` : undefined;
  const borderClass = error
    ? "border-red-500"
    : "border-black/[.12] dark:border-white/[.2]";
  const className = `${INPUT_CLASS} ${borderClass}`;

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      {textarea ? (
        <textarea
          id={id}
          name={id}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(id, event.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          rows={3}
          className={className}
        />
      ) : (
        <input
          id={id}
          name={id}
          type={type}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(id, event.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={className}
        />
      )}
      {error && (
        <p
          id={`${id}-error`}
          className="mt-1 text-sm text-red-600 dark:text-red-400"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export default function CheckoutPage() {
  const { items, total, clearCart } = useCart();
  const router = useRouter();
  const [form, setForm] = useState<OrderInput>(EMPTY_FORM);
  const [errors, setErrors] = useState<OrderErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const lines = getCartLines(items, products);

  function handleChange(field: keyof OrderInput, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);

    const nextErrors = validateOrder(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customer: form, items }),
      });

      const data = (await response.json().catch(() => null)) as {
        id?: string;
        error?: string;
        errors?: OrderErrors;
      } | null;

      if (!response.ok) {
        if (data?.errors) setErrors(data.errors);
        setSubmitError(
          data?.error ?? "Could not place your order. Please try again.",
        );
        setSubmitting(false);
        return;
      }

      if (!data?.id) {
        setSubmitError("Could not place your order. Please try again.");
        setSubmitting(false);
        return;
      }

      clearCart();
      router.push(`/order-confirmation?id=${encodeURIComponent(data.id)}`);
    } catch {
      setSubmitError("Network error. Please try again.");
      setSubmitting(false);
    }
  }

  if (lines.length === 0 && !submitting) {
    return (
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-semibold tracking-tight">Checkout</h1>
        <p className="mt-4 text-zinc-600 dark:text-zinc-400">
          Your cart is empty, so there is nothing to check out.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background transition-colors hover:bg-[#383838] dark:hover:bg-[#ccc]"
        >
          Continue shopping
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold tracking-tight">Checkout</h1>
      <p className="mt-1 text-zinc-600 dark:text-zinc-400">
        This is a demo store. No payment will be taken.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col gap-4"
        >
          <Field
            id="name"
            label="Full name"
            value={form.name}
            error={errors.name}
            placeholder="Ada Lovelace"
            onChange={handleChange}
          />
          <Field
            id="email"
            label="Email"
            type="email"
            value={form.email}
            error={errors.email}
            placeholder="ada@example.com"
            onChange={handleChange}
          />
          <Field
            id="phone"
            label="Phone"
            type="tel"
            value={form.phone}
            error={errors.phone}
            placeholder="9876543210"
            onChange={handleChange}
          />
          <Field
            id="address"
            label="Delivery address"
            value={form.address}
            error={errors.address}
            placeholder="House number, street, city, state, PIN code"
            textarea
            onChange={handleChange}
          />

          {submitError && (
            <p
              role="alert"
              className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-300"
            >
              {submitError}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 w-full rounded-lg bg-foreground px-4 py-3 text-sm font-medium text-background transition-colors hover:bg-[#383838] disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-[#ccc]"
          >
            {submitting ? "Placing order..." : "Place order"}
          </button>
        </form>

        <aside className="h-fit rounded-xl border border-black/[.08] bg-white p-5 shadow-sm dark:border-white/[.145] dark:bg-zinc-900">
          <h2 className="text-lg font-medium">Order summary</h2>

          <ul className="mt-4 flex flex-col gap-3">
            {lines.map(({ product, quantity }) => (
              <li key={product.id} className="flex justify-between gap-3 text-sm">
                <span className="min-w-0">
                  <span className="font-medium">{product.name}</span>
                  <span className="block text-zinc-500 dark:text-zinc-400">
                    {quantity} x {formatINR(product.price)}
                  </span>
                </span>
                <span className="whitespace-nowrap font-medium">
                  {formatINR(product.price * quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex items-center justify-between border-t border-black/[.08] pt-4 dark:border-white/[.145]">
            <span className="font-medium">Total</span>
            <span className="font-semibold">{formatINR(total)}</span>
          </div>
        </aside>
      </div>
    </main>
  );
}
