# MyStore Notes

## What's done so far

- Product list page on `/` with 8 products from `data/products.json`.
- Responsive product card grid (name, description, INR price, stock, Add to cart).
- Shopping cart managed in a React context provider (`components/CartProvider.tsx`).
- Cart persisted to `localStorage` so it survives refreshes, with cross-tab sync.
- Quantity controls (+/-), remove item, and INR total on `/cart`.
- Cart item count shown in the header on every page.
- Stock limits enforced in cart logic and UI (can't exceed a product's stock).
- Pure cart logic in `lib/cart.ts` (`calculateTotal` and helpers) for future unit tests.
- Shared INR formatting in `lib/format.ts`.

## What's next

- Checkout form
- Order API route
- Order status update
- Admin page
- Automation
- Jest tests
- Playwright tests

## Tech used

- **Next.js:** 16.4.6 (App Router)
- **React:** 19.3.0
- **Language:** TypeScript
- **Styling:** Tailwind CSS 4.3.3 (via `@tailwindcss/turbopack`)
- **Persistence:** Browser `localStorage`
- **Linting:** ESLint 9 with `eslint-config-next`

## Known bugs

- None known at this time.
