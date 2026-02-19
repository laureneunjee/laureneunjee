import { OrderStatus } from "@/types/order";

const CONFIG: Record<OrderStatus, { label: string; classes: string }> = {
  open: {
    label: "Order Placed",
    classes: "bg-purple-100 text-purple-800 border border-purple-300",
  },
  shipping: {
    label: "Working on Your Order",
    classes: "bg-orange-100 text-orange-800 border border-orange-300",
  },
  shipped: {
    label: "Shipped",
    classes: "bg-blue-100 text-blue-800 border border-blue-300",
  },
  completed: {
    label: "Delivered",
    classes: "bg-green-100 text-green-800 border border-green-300",
  },
};

export default function StatusBadge({ status }: { status: OrderStatus }) {
  const { label, classes } = CONFIG[status];
  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${classes}`}>
      {label}
    </span>
  );
}
