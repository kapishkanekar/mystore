# MyStore Notes

## What's done so far

- Product list page on `/` with 8 products from `data/products.json`.
- Responsive product card grid (name, description, INR price, stock, Add to cart).
- Sort dropdown on the product list (Newest addition, In stock, Price high/low), defaulting to newest.
- Pure sorting logic in `lib/sortProducts.ts` (does not mutate the input) for future unit tests; products include an `addedAt` date.
- Shopping cart managed in a React context provider (`components/CartProvider.tsx`).
- Cart persisted to `localStorage` so it survives refreshes, with cross-tab sync.
- Quantity controls (+/-), remove item, and INR total on `/cart`.
- Cart item count shown in the header on every page.
- Stock limits enforced in cart logic and UI (can't exceed a product's stock).
- Pure cart logic in `lib/cart.ts` (`calculateTotal` and helpers) for future unit tests.
- Shared INR formatting in `lib/format.ts`.
- Checkout page at `/checkout` with a validated form (name, email, phone, address) and an order summary.
- Pure order validation in `lib/validateOrder.ts` (required fields, email format, 10-digit phone) for future unit tests.
- `POST /api/orders` re-validates on the server, checks stock, and saves orders to `data/orders.json` with id, timestamp, and status `"pending"`.
- `GET /api/orders?id=...` returns a saved order for the confirmation page.
- Order confirmation page at `/order-confirmation?id=...` shows a thank-you message and the order summary.
- Cart is cleared after a successful order. "Place order" is a fake button with no payment.
- Order automation on `POST /api/orders`: reduces stock in `data/products.json` (`lib/stock.ts`), appends to `data/order-log.txt`, and sends a Discord webhook notification (`lib/notify.ts`).
- Webhook failures are logged and never fail the order; a "Low stock" warning is included when an ordered product drops below 5.
- The Discord webhook URL is read from `DISCORD_WEBHOOK_URL` (set in `.env.local`), never hardcoded.

## What's next

- Order status update
- Admin page
- Jest tests
- Playwright tests

## Tech used

- **Next.js:** 16.4.6 (App Router)
- **React:** 19.3.0
- **Language:** TypeScript
- **Styling:** Tailwind CSS 4.3.3 (via `@tailwindcss/turbopack`)
- **Persistence:** Browser `localStorage` for the cart, `data/orders.json` for orders, `data/order-log.txt` for the order log
- **Linting:** ESLint 9 with `eslint-config-next`

## Known bugs

- None known at this time.

## Status (29 Nov)
Done: product list, cart, header/animation, sorting, checkout, orders API, admin page, Discord automation.
Not done: Jest is NOT set up yet (no "test" script in package.json). Order status logic is not moved to lib/orderStatus.ts yet.
Next: set up Jest, write unit tests, Playwright test, GitHub Actions CI, Vercel deploy, README.
