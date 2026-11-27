# Store Admin Dashboard

An original e-commerce store admin dashboard headlined by **£9,515.80** in
monthly revenue, written from scratch in React 19 + TypeScript + Vite +
Tailwind CSS v4. All code, copy, and demo content in this project is original.

## Honest note on the source

This project was inspired by a Code & Chill Facebook reel titled
"Store Admin Dashboard £9,515.80" (87k views). Only the reel's title was
visible — Facebook's login wall blocked watching the video itself — so this is
**not a frame-by-frame copy**. It is a faithful interpretation of that kind of
dashboard (a store admin dashboard headlined by £9,515.80) rebuilt in a clean
modern house style, with the headline figure reproduced exactly as the title
stated.

## What it does

- **Revenue £9,515.80** — live-computed from the 28 demo orders in
  `src/data/store.ts`. Amounts are stored as integer pence and sum to exactly
  951580 pence (£9,515.80); verified by script. Nothing headline is
  hard-coded.
- **Orders table** — order id, customer, product, date, amount, status
  (Pending / Paid / Shipped / Delivered / Refunded) with status filters
  (All / Pending / Paid / Shipped / Delivered / Refunded) showing live
  counts. Each order has a working **Advance** action
  (Pending → Paid → Shipped → Delivered) that updates the table, the filter
  counts, the stats and the chart live.
- **Refund (demo)** — a Refund button on every non-refunded order marks it
  refunded, **subtracts its amount from the revenue total live**, and shows
  it as refunded in the table. The button and the footer label this clearly
  as a demo action — no real money moves.
- **Sales chart** — hand-drawn SVG bar chart of revenue by week of the
  month (4 weeks), genuinely re-aggregated from the orders.
- **Products list** — stock levels with bars and low-stock warnings
  (highlighted below 10 units; 4 products start low, one out of stock).
- **Add-product form** — name, price (£) and stock; adds a real product to
  the list immediately.
- **Top customers** — ranked by spend, computed from the orders, with bars.
- **Stats row** — revenue, orders, average order and low-stock count, all
  recomputed live from the underlying data; refunded amounts are shown
  separately as taken off revenue.
- **Bilingual EN / عربي** — full language toggle (saved in `localStorage`
  under `store-admin-lang`); switches the whole UI to Arabic with RTL layout.
  Currency is £ throughout, in both languages.
- Order statuses, refunds and added products persist in `localStorage`
  (`store-admin-orders`, `store-admin-products`); a "Reset demo data" button
  restores the original demo state.

## Demo data

All orders, customers, products and figures are **fictional sample data**
for a made-up store ("Marlow & Co.", admin brand "Shopdesk"), covering
2–28 November 2026. The footer labels the page as demo data, and changes are
stored only in the visitor's own browser — nothing is sent anywhere.

## Run it

```bash
npm run build   # tsc + vite build -> dist/
npm run dev     # local dev server
npm run preview # serve the production build
```

## Tech

- React 19, TypeScript (strict), Vite 8
- Tailwind CSS v4 (`@tailwindcss/vite`)
- Phosphor icons (`@phosphor-icons/react`)
- Hand-rolled JSON i18n (`src/i18n.ts`, `locales/en/common.json`,
  `locales/ar/common.json`) — no i18n library
