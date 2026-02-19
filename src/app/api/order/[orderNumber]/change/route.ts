import { NextRequest, NextResponse } from "next/server";
import { fetchOrder } from "@/lib/acumatica";
import { sendOrderNotification } from "@/lib/notifications";

export async function POST(
  req: NextRequest,
  { params }: { params: { orderNumber: string } }
) {
  const { orderNumber } = params;

  let body: { message?: string; urgent?: boolean };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { message, urgent } = body;

  if (!message || message.trim() === "") {
    return NextResponse.json({ error: "A message is required." }, { status: 400 });
  }

  try {
    const order = await fetchOrder(orderNumber);

    if (order.status === "completed") {
      return NextResponse.json(
        { error: "Change requests cannot be submitted for completed orders." },
        { status: 400 }
      );
    }

    const isUrgent = urgent === true || order.status === "shipping";
    const requestType = isUrgent ? "Urgent Change" : "Change";
    const timestamp = new Date().toLocaleString("en-US", { timeZone: "America/Los_Angeles" });

    await sendOrderNotification({
      orderNumber,
      customerName: order.customer.name,
      customerEmail: order.customer.email,
      requestType,
      message: message.trim(),
      currentStatus: order.status,
      timestamp,
    });

    const responseMessage = isUrgent
      ? "Your urgent change request has been received. Our Order Management team will respond within 1 business hour."
      : "Your change request has been submitted to our Order Management team.";

    return NextResponse.json({ success: true, message: responseMessage });
  } catch (err) {
    console.error("[POST /api/order/:orderNumber/change]", err);
    return NextResponse.json(
      { error: "Unable to submit change request. Please try again or contact support." },
      { status: 500 }
    );
  }
}
