export type OrderStatus = "open" | "shipping" | "shipped" | "completed";

export interface OrderItem {
  id: string;
  name: string;
}

export interface Shipment {
  shipmentNumber: string;
  trackingNumber: string | null;
  carrier: string;
  warehouseId: string;
  items: string[];
  status: string | null;
}

export interface HistoryEvent {
  event: string;
  detail: string;
  date: string;
  time: string;
}

export interface Customer {
  name: string;
  email: string;
}

export interface ShipTo {
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

export interface Order {
  orderNumber: string;
  status: OrderStatus;
  orderDate: string;
  etd: string | null;
  newEtd: string | null;
  customer: Customer;
  shipTo: ShipTo;
  items: OrderItem[];
  shipments: Shipment[];
  history: HistoryEvent[];
}

// ---- Acumatica raw shapes ----

export interface AcumaticaOrderRaw {
  OrderNbr: { value: string };
  Status: { value: string };
  Date: { value: string };
  Description: { value: string };
  CustomerOrder: { value: string };
  ExternalRef: { value: string };
  // ETD custom fields
  ETDDate?: { value: string | null };
  NewETDDate?: { value: string | null };
  // Nested
  BillToContact?: { Email?: { value: string }; DisplayName?: { value: string } };
  ShipToContact?: { DisplayName?: { value: string }; Phone?: { value: string } };
  ShipToAddress?: {
    AddressLine1?: { value: string };
    City?: { value: string };
    State?: { value: string };
    PostalCode?: { value: string };
    CountryID?: { value: string };
  };
  Details?: AcumaticaLineItem[];
  Shipments?: AcumaticaShipmentRef[];
}

export interface AcumaticaLineItem {
  InventoryID: { value: string };
  LineDescription: { value: string };
  WarehouseID: { value: string };
}

export interface AcumaticaShipmentRef {
  ShipmentNbr: { value: string };
}

export interface AcumaticaShipmentDetail {
  ShipmentNbr: { value: string };
  WarehouseID: { value: string };
  Details?: { InventoryID: { value: string }; OrderNbr: { value: string } }[];
  Packages?: { TrackingNbr?: { value: string } }[];
}
