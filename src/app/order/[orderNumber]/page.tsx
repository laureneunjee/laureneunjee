import { notFound } from "next/navigation";
import Link from "next/link";
import type { Order } from "@/types/order";
import StatusBadge from "@/components/StatusBadge";
import ETDBadge from "@/components/ETDBadge";
import DelayBanner from "@/components/DelayBanner";
import StepBar from "@/components/StepBar";
import OrderActions from "@/components/OrderActions";
import TrackingCard from "@/components/TrackingCard";
import SummaryPanel from "@/components/SummaryPanel";
import OrderHistory from "@/components/OrderHistory";
import OrderItemsGrid from "@/components/OrderItemsGrid";

interface Props {
  params: { orderNumber: string };
}

async function getOrder(orderNumber: string): Promise<Order | null> {
  // During build / static generation there is no running server, so we call the
  // Acumatica lib directly when running server-side, or hit the API route when
  // called from the client. This Server Component calls the lib directly.
  try {
    const { fetchOrder } = await import("@/lib/acumatica");
    return await fetchOrder(orderNumber);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "";
    if (msg.includes("404") || msg.toLowerCase().includes("not found")) return null;
    throw err;
  }
}

export default async function OrderPage({ params }: Props) {
  const { orderNumber } = params;
  let order: Order | null = null;
  let fetchError: string | null = null;

  try {
    order = await getOrder(decodeURIComponent(orderNumber));
  } catch {
    fetchError = "Unable to load order details. Please try again later.";
  }

  if (!order && !fetchError) notFound();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      {/* Back link */}
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-8 font-medium"
      >
        ← Track Another Order
      </Link>

      {/* Error state */}
      {fetchError && (
        <div className="bg-red-50 border border-red-300 rounded-xl px-6 py-8 text-center">
          <p className="text-red-700 font-semibold text-lg mb-2">Something went wrong</p>
          <p className="text-red-600 text-sm">{fetchError}</p>
        </div>
      )}

      {order && (
        <div className="space-y-6">
          {/* Delay banner */}
          {order.newEtd && order.etd && (
            <DelayBanner originalEtd={order.etd} newEtd={order.newEtd} />
          )}

          {/* Main order card */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            {/* Card header */}
            <div className="px-6 py-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Order</p>
                <h1 className="text-2xl font-extrabold text-gray-900 font-mono">#{order.orderNumber}</h1>
                <p className="text-sm text-gray-500 mt-0.5">Placed on {order.orderDate}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={order.status} />
                {(order.status === "open" || order.status === "shipping") &&
                  (order.newEtd ?? order.etd) && (
                    <ETDBadge date={(order.newEtd ?? order.etd)!} />
                  )}
              </div>
            </div>

            {/* Step bar */}
            <div className="px-6 py-8 border-b border-gray-100">
              <StepBar status={order.status} />
            </div>

            {/* Order actions */}
            {(order.status === "open" || order.status === "shipping") && (
              <div className="px-6 py-5 border-b border-gray-100 bg-gray-50">
                <OrderActions orderNumber={order.orderNumber} status={order.status} />
              </div>
            )}
          </div>

          {/* Tracking cards */}
          {order.shipments.length > 0 && (order.status === "shipped" || order.status === "completed") && (
            <section>
              <h2 className="text-base font-bold text-gray-800 mb-3">Shipments</h2>
              <div className="space-y-4">
                {order.shipments.map((shipment, i) => (
                  <TrackingCard
                    key={shipment.shipmentNumber}
                    shipment={shipment}
                    index={i}
                    total={order.shipments.length}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Summary panel */}
          <SummaryPanel
            customer={order.customer}
            shipTo={order.shipTo}
            orderDate={order.orderDate}
            orderNumber={order.orderNumber}
          />

          {/* Order items grid */}
          <OrderItemsGrid items={order.items} />

          {/* Order history */}
          <OrderHistory history={order.history} />
        </div>
      )}
    </div>
  );
}
