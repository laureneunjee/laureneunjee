import { OrderItem } from "@/types/order";

function ItemIcon() {
  return (
    <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center text-nzxt-purple shrink-0">
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0v10l-8 4m0-14L4 17m8-10v14" />
      </svg>
    </div>
  );
}

export default function OrderItemsGrid({ items }: { items: OrderItem[] }) {
  if (items.length === 0) return null;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
      <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">
        Order Items ({items.length})
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-3 border border-gray-100 rounded-xl p-3 bg-gray-50 hover:bg-purple-50 transition-colors"
          >
            <ItemIcon />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">{item.name}</p>
              <p className="text-xs text-gray-400">{item.id}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
