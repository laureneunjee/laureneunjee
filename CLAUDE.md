# CLAUDE.md — NZXT Order Tracker

This document describes the codebase structure, development workflows, and conventions for the NZXT Order Tracker application.

## Project Overview

NZXT Order Tracker is a Next.js 14 (App Router) web application that allows customers to look up their NZXT order status in real time. It integrates with the **Acumatica ERP** REST API to fetch order and shipment data, and uses **nodemailer** over SMTP to route customer service requests (cancellations and change requests) to the NZXT Order Management team by email.

**Tech stack:**
- Next.js 14 (App Router, `src/` directory layout)
- React 18 with TypeScript
- Tailwind CSS 3 with a custom NZXT theme
- Axios for HTTP (Acumatica API calls, server-side only)
- Nodemailer for email notifications (server-side only)

---

## Directory Structure

```
src/
  app/
    page.tsx                          # Home page — order number search form (Client Component)
    layout.tsx                        # Root layout — global nav/footer
    globals.css                       # Global styles (Tailwind base/components/utilities)
    order/
      [orderNumber]/
        page.tsx                      # Order detail page (Server Component)
        not-found.tsx                 # 404 page shown when order is not found
    api/
      order/
        [orderNumber]/
          route.ts                    # GET /api/order/:orderNumber — fetch order JSON
          cancel/
            route.ts                  # POST /api/order/:orderNumber/cancel
          change/
            route.ts                  # POST /api/order/:orderNumber/change
  components/
    DelayBanner.tsx                   # Amber banner shown when newEtd != etd
    ETDBadge.tsx                      # Estimated delivery date badge
    OrderActions.tsx                  # Cancel / Change / Urgent Change modals (Client Component)
    OrderHistory.tsx                  # Timeline of order history events
    OrderItemsGrid.tsx                # Grid of ordered items
    StatusBadge.tsx                   # Pill badge for order status
    StepBar.tsx                       # 4-step progress indicator
    SummaryPanel.tsx                  # Customer + shipping address panel
    TrackingCard.tsx                  # Shipment card with tracking number
  lib/
    acumatica.ts                      # Acumatica REST API client (session mgmt + data mapping)
    notifications.ts                  # Email notification via SMTP (nodemailer)
  types/
    order.ts                          # All TypeScript types/interfaces
```

---

## Data Model

All types are defined in `src/types/order.ts`.

### Application types (normalized)

| Type | Description |
|---|---|
| `OrderStatus` | `"open" \| "shipping" \| "shipped" \| "completed"` |
| `Order` | Full order record returned by the app |
| `OrderItem` | `{ id, name }` — filtered line items (FREIGHT/DISCOUNT/SALESTAX excluded) |
| `Shipment` | Shipment with tracking number, carrier, warehouseId, and item names |
| `HistoryEvent` | `{ event, detail, date, time }` — synthesised from order status |
| `Customer` | `{ name, email }` |
| `ShipTo` | Full shipping address |

### Acumatica raw types (for deserialization only)

`AcumaticaOrderRaw`, `AcumaticaLineItem`, `AcumaticaShipmentRef`, `AcumaticaShipmentDetail` mirror the Acumatica REST API response shape where every field is wrapped in `{ value: T }`.

---

## Environment Variables

Copy `.env.example` to `.env.local` (never commit `.env.local`).

| Variable | Required | Description |
|---|---|---|
| `ACUMATICA_BASE_URL` | Yes | Base URL of the Acumatica instance, e.g. `https://your-instance.acumatica.com` |
| `ACUMATICA_USERNAME` | Yes | API user login |
| `ACUMATICA_PASSWORD` | Yes | API user password |
| `ACUMATICA_COMPANY` | Yes | Acumatica company tenant name |
| `ACUMATICA_BRANCH` | Yes | Acumatica branch, e.g. `MAIN` |
| `SMTP_HOST` | Yes | SMTP server hostname |
| `SMTP_PORT` | Yes | SMTP port (default `587`) |
| `SMTP_USER` | Yes | SMTP username / sender address |
| `SMTP_PASS` | Yes | SMTP password |
| `ORDER_MGMT_EMAIL` | No | Recipient for order management emails (defaults to `order-management@nzxt.com`) |

---

## Development Workflow

### Install and run

```bash
npm install
npm run dev        # starts Next.js dev server on http://localhost:3000
```

### Build and lint

```bash
npm run build      # production build
npm run lint       # ESLint via next lint
npm run start      # run production build
```

There are no automated tests in this repository currently. Manual testing is done against a real (or staging) Acumatica instance.

---

## Key Modules

### `src/lib/acumatica.ts`

The sole interface to Acumatica. Manages a module-level session cookie cache to avoid re-authenticating on every request.

**Exported functions:**
- `fetchOrder(orderNumber): Promise<Order>` — fetches a sales order with expanded Details + Shipments, then fetches each shipment's detail in parallel to resolve tracking numbers and item mappings. Maps raw Acumatica status strings to the app's `OrderStatus` enum.
- `cancelOrder(orderNumber): Promise<void>` — calls Acumatica's `CancelOrder` action endpoint. Non-fatal if unsupported (email notification is the primary cancellation path in Phase 1).

**Status mapping logic** (`mapAcumaticaStatus`):
- `"Open"` → `"open"`
- `"Shipping"` with no tracking number → `"shipping"`
- `"Shipping"` with a tracking number → `"shipped"`
- `"Completed"` → `"completed"`

**Filtered inventory IDs:** `FREIGHT`, `DISCOUNT`, `SALESTAX` are always excluded from order items.

**Acumatica API endpoint pattern:**
```
GET  /entity/Default/23.200.001/SalesOrder/:orderNumber?$expand=Details,Shipments
GET  /entity/Default/23.200.001/Shipment/:shipmentNumber?$expand=Details,Packages
POST /entity/Default/23.200.001/SalesOrder/:orderNumber/actions/CancelOrder
```

### `src/lib/notifications.ts`

Sends HTML email to the Order Management team via SMTP. Called by the cancel and change API routes.

**Exported functions:**
- `sendOrderNotification(payload): Promise<void>` — accepts `requestType: "Cancel" | "Change" | "Urgent Change"`. Urgent requests render with an orange header and a warning note. All timestamps are localized to `America/Los_Angeles`.

---

## API Routes

All routes live under `src/app/api/`. They are Next.js Route Handlers.

### `GET /api/order/[orderNumber]`

Returns a normalized `Order` JSON object. Calls `fetchOrder` from `acumatica.ts` directly. Handles 404 (order not found) and 500 (Acumatica unavailable) error responses.

### `POST /api/order/[orderNumber]/cancel`

- Only allowed when `order.status === "open"`.
- Sends an email notification to Order Management.
- Attempts `cancelOrder()` against Acumatica (non-fatal failure).
- Returns `{ success: true, message: string }` or `{ error: string }`.

### `POST /api/order/[orderNumber]/change`

- Request body: `{ message: string, urgent?: boolean }`.
- Blocked for `completed` orders.
- Automatically escalates to `"Urgent Change"` if `order.status === "shipping"` or `urgent === true`.
- Returns `{ success: true, message: string }` or `{ error: string }`.

---

## Components

All components are in `src/components/`. Most are Server Components (no `"use client"`) except where noted.

| Component | Type | Description |
|---|---|---|
| `StatusBadge` | Server | Colored pill: purple=open, orange=shipping, blue=shipped, green=completed |
| `ETDBadge` | Server | Shows the effective ETD date (prefers `newEtd` over `etd`) |
| `DelayBanner` | Server | Amber alert banner when `newEtd` differs from original `etd` |
| `StepBar` | Server | 4-step progress bar driven by `OrderStatus`; animates the active step |
| `OrderActions` | **Client** | Cancel / Change / Urgent Change buttons + confirmation modals; calls API routes via `fetch` |
| `TrackingCard` | Server | Shipment card with carrier, tracking number, and item list |
| `SummaryPanel` | Server | Two-column card: customer info + shipping address |
| `OrderItemsGrid` | Server | Responsive grid of product chips |
| `OrderHistory` | Server | Vertical timeline of `HistoryEvent` items |

---

## Styling Conventions

The project uses **Tailwind CSS** with utility classes throughout. Custom theme tokens are defined in `tailwind.config.js`:

```js
colors: {
  nzxt: {
    purple: "#7B2FBE",   // primary brand, interactive elements
    orange: "#f97316",   // urgent/warning states
    green:  "#22c55e",   // success / delivered
    blue:   "#2563eb",   // shipped state
    bg:     "#f4f4f6",   // page background
  }
}
```

- Use `nzxt-purple` for primary buttons, focus rings, and active step indicators.
- Use `nzxt-orange` for urgent actions and delay banners.
- Max content width: `max-w-5xl mx-auto px-4 sm:px-6`.
- Card style: `bg-white rounded-2xl shadow-sm border border-gray-200`.
- Button style (primary): `px-6 py-3 rounded-xl bg-nzxt-purple text-white font-semibold text-sm`.

---

## Architecture Notes

### Server vs. Client Components

The order detail page (`src/app/order/[orderNumber]/page.tsx`) is a **Server Component** that calls `fetchOrder` directly (bypassing the HTTP API route). This avoids an extra network hop during server-side rendering.

The `OrderActions` component is the only **Client Component** (`"use client"`) on the order detail page. It manages modal state and calls the API routes from the browser.

The home page (`src/app/page.tsx`) is a Client Component because it uses `useState` and `useRouter` for the search form.

### Acumatica Session Caching

The Acumatica client in `src/lib/acumatica.ts` caches the session cookie in module-level variables (`sessionCookie`, `acumaticaClient`). In a serverless/edge environment these may not persist across invocations — re-authentication will happen transparently on each cold start.

### Phase 1 vs. Future Work

Comments in the codebase reference "Phase 1" — the current implementation routes cancellations and change requests through email to Order Management. Direct Acumatica order mutation (beyond the cancel action attempt) and Slack notifications (`SLACK_WEBHOOK_URL` in `.env.example`) are planned for a later phase.

---

## Git Conventions

- Default branch: `master`
- Feature branches follow the pattern: `claude/<description>-<session-id>`
- Commit messages are imperative and descriptive.
