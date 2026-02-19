/**
 * Acumatica REST API client
 *
 * Handles authentication (cookie-based session), order lookups,
 * and shipment detail queries.
 *
 * All Acumatica credentials are read from environment variables.
 * Set them in .env.local (never committed to source control).
 */

import axios, { AxiosInstance } from "axios";
import {
  AcumaticaOrderRaw,
  AcumaticaShipmentDetail,
  Order,
  OrderStatus,
  Shipment,
  OrderItem,
  HistoryEvent,
} from "@/types/order";

const EXCLUDED_INVENTORY_IDS = new Set(["FREIGHT", "DISCOUNT", "SALESTAX"]);

// Warehouse IDs that map to BLD / Premio fulfillment
const PREMIO_WAREHOUSE = "US-3DTC5-N";
const UNIS_WAREHOUSE = "US-3DTC1-N";
void PREMIO_WAREHOUSE;
void UNIS_WAREHOUSE;

// ──────────────────────────────────────────────
// Session management
// ──────────────────────────────────────────────

let sessionCookie: string | null = null;
let acumaticaClient: AxiosInstance | null = null;

async function getClient(): Promise<AxiosInstance> {
  const baseURL = process.env.ACUMATICA_BASE_URL;
  if (!baseURL) throw new Error("ACUMATICA_BASE_URL is not set");

  if (acumaticaClient && sessionCookie) return acumaticaClient;

  const client = axios.create({ baseURL, withCredentials: true });

  const loginRes = await client.post("/entity/auth/login", {
    name: process.env.ACUMATICA_USERNAME,
    password: process.env.ACUMATICA_PASSWORD,
    company: process.env.ACUMATICA_COMPANY,
    branch: process.env.ACUMATICA_BRANCH,
  });

  const setCookie = loginRes.headers["set-cookie"];
  if (setCookie) {
    sessionCookie = Array.isArray(setCookie) ? setCookie[0] : setCookie;
    client.defaults.headers.Cookie = sessionCookie;
  }

  acumaticaClient = client;
  return client;
}

// ──────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────

function mapAcumaticaStatus(rawStatus: string, hasTracking: boolean): OrderStatus {
  const s = rawStatus.toLowerCase();
  if (s === "open") return "open";
  if (s === "shipping") return hasTracking ? "shipped" : "shipping";
  if (s === "completed") return "completed";
  return "open";
}

function formatDate(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (isNaN(d.getTime())) return null;
  return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
}

function formatTime(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

// ──────────────────────────────────────────────
// Shipment detail fetcher
// ──────────────────────────────────────────────

async function fetchShipmentDetail(
  client: AxiosInstance,
  shipmentNbr: string
): Promise<AcumaticaShipmentDetail | null> {
  try {
    const res = await client.get(
      `/entity/Default/23.200.001/Shipment/${encodeURIComponent(shipmentNbr)}`,
      {
        params: {
          $expand: "Details,Packages",
        },
      }
    );
    return res.data as AcumaticaShipmentDetail;
  } catch {
    return null;
  }
}

// ──────────────────────────────────────────────
// Main order fetcher
// ──────────────────────────────────────────────

export async function fetchOrder(orderNumber: string): Promise<Order> {
  const client = await getClient();

  // Fetch order with expanded line items and shipment refs
  const orderRes = await client.get(
    `/entity/Default/23.200.001/SalesOrder/${encodeURIComponent(orderNumber)}`,
    {
      params: {
        $expand: "Details,Shipments",
      },
    }
  );

  const raw: AcumaticaOrderRaw = orderRes.data;

  // ── Line items (filtered) ──
  const rawDetails = raw.Details ?? [];
  const items: OrderItem[] = rawDetails
    .filter((d) => !EXCLUDED_INVENTORY_IDS.has(d.InventoryID?.value ?? ""))
    .map((d) => ({
      id: d.InventoryID?.value ?? "",
      name: d.LineDescription?.value ?? d.InventoryID?.value ?? "",
    }));

  // ── Shipments ──
  const shipmentRefs = raw.Shipments ?? [];
  const shipmentDetails = await Promise.all(
    shipmentRefs.map((ref) => fetchShipmentDetail(client, ref.ShipmentNbr?.value))
  );

  const shipments: Shipment[] = shipmentDetails
    .filter((s): s is AcumaticaShipmentDetail => s !== null)
    .map((s) => {
      const trackingNbr =
        s.Packages?.find((p) => p.TrackingNbr?.value)?.TrackingNbr?.value ?? null;

      // Map shipment details to item names using order items
      const shipmentInventoryIds = new Set(
        (s.Details ?? []).map((d) => d.InventoryID?.value).filter(Boolean)
      );
      const shipmentItems = items
        .filter((item) => shipmentInventoryIds.has(item.id))
        .map((item) => item.name);

      return {
        shipmentNumber: s.ShipmentNbr?.value ?? "",
        trackingNumber: trackingNbr,
        carrier: "FedEx",
        warehouseId: s.WarehouseID?.value ?? "",
        items: shipmentItems,
        status: null,
      };
    });

  const hasTracking = shipments.some((s) => s.trackingNumber);
  const rawStatus = raw.Status?.value ?? "Open";
  const status = mapAcumaticaStatus(rawStatus, hasTracking);

  // ── ETD ──
  const etd = formatDate(raw.ETDDate?.value);
  const newEtd = formatDate(raw.NewETDDate?.value);

  // ── Customer / Ship-To ──
  const customerName = raw.BillToContact?.DisplayName?.value ?? "";
  const customerEmail = raw.BillToContact?.Email?.value ?? "";

  const shipToName = raw.ShipToContact?.DisplayName?.value ?? "";
  const shipToPhone = raw.ShipToContact?.Phone?.value ?? "";
  const addr = raw.ShipToAddress ?? {};

  // ── History (synthesised from order date + status) ──
  const orderDateRaw = raw.Date?.value ?? null;
  const history: HistoryEvent[] = [
    {
      event: "Order Placed",
      detail: "Payment confirmed",
      date: formatDate(orderDateRaw) ?? "",
      time: formatTime(orderDateRaw),
    },
  ];

  if (status === "shipping" || status === "shipped" || status === "completed") {
    history.push({
      event: "Working on Your Order",
      detail: "Order is being prepared",
      date: formatDate(orderDateRaw) ?? "",
      time: "",
    });
  }

  if (status === "shipped" || status === "completed") {
    history.push({
      event: "Shipped",
      detail: `${shipments.length} shipment(s) dispatched`,
      date: formatDate(orderDateRaw) ?? "",
      time: "",
    });
  }

  if (status === "completed") {
    history.push({
      event: "Delivered",
      detail: "Order delivered",
      date: formatDate(orderDateRaw) ?? "",
      time: "",
    });
  }

  return {
    orderNumber: raw.OrderNbr?.value ?? orderNumber,
    status,
    orderDate: formatDate(orderDateRaw) ?? "",
    etd,
    newEtd,
    customer: { name: customerName, email: customerEmail },
    shipTo: {
      name: shipToName,
      phone: shipToPhone,
      address: addr.AddressLine1?.value ?? "",
      city: addr.City?.value ?? "",
      state: addr.State?.value ?? "",
      zip: addr.PostalCode?.value ?? "",
      country: addr.CountryID?.value ?? "",
    },
    items,
    shipments,
    history,
  };
}

export async function cancelOrder(orderNumber: string): Promise<void> {
  const client = await getClient();
  // Phase 1: PUT order action to cancel (Acumatica supports this via PutFile or action endpoint)
  await client.post(
    `/entity/Default/23.200.001/SalesOrder/${encodeURIComponent(orderNumber)}/actions/CancelOrder`,
    {}
  );
}
