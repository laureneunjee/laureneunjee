import { NextRequest, NextResponse } from "next/server";
import { fetchOrder } from "@/lib/acumatica";

export async function GET(
  _req: NextRequest,
  { params }: { params: { orderNumber: string } }
) {
  const { orderNumber } = params;

  if (!orderNumber || orderNumber.trim() === "") {
    return NextResponse.json({ error: "Order number is required" }, { status: 400 });
  }

  try {
    const order = await fetchOrder(orderNumber.trim());
    return NextResponse.json(order);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";

    // Acumatica returns 404 for unknown order numbers
    if (message.includes("404") || message.toLowerCase().includes("not found")) {
      return NextResponse.json(
        { error: `Order ${orderNumber} not found. Please check your order number and try again.` },
        { status: 404 }
      );
    }

    console.error("[GET /api/order/:orderNumber]", err);
    return NextResponse.json(
      { error: "Unable to retrieve order details. Please try again later." },
      { status: 500 }
    );
  }
}
