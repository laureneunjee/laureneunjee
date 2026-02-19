import { NextRequest, NextResponse } from "next/server";
import { fetchOrder, cancelOrder } from "@/lib/acumatica";
import { sendOrderNotification } from "@/lib/notifications";

export async function POST(
  _req: NextRequest,
  { params }: { params: { orderNumber: string } }
) {
  const { orderNumber } = params;

  try {
    const order = await fetchOrder(orderNumber);

    if (order.status !== "open") {
      return NextResponse.json(
        { error: "Only orders with Open status can be cancelled." },
        { status: 400 }
      );
    }

    const timestamp = new Date().toLocaleString("en-US", { timeZone: "America/Los_Angeles" });

    // Phase 1: Route to Order Management via email + attempt Acumatica cancel
    await sendOrderNotification({
      orderNumber,
      customerName: order.customer.name,
      customerEmail: order.customer.email,
      requestType: "Cancel",
      message: "Customer requested order cancellation.",
      currentStatus: order.status,
      timestamp,
    });

    // Attempt Acumatica API cancel (non-fatal if not supported)
    try {
      await cancelOrder(orderNumber);
    } catch {
      // Phase 1: manual cancellation via Order Management email is sufficient
    }

    return NextResponse.json({ success: true, message: "Cancellation request submitted. Your refund will be processed within 3–5 business days." });
  } catch (err) {
    console.error("[POST /api/order/:orderNumber/cancel]", err);
    return NextResponse.json(
      { error: "Unable to process cancellation. Please try again or contact support." },
      { status: 500 }
    );
  }
}
