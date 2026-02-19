import { HistoryEvent } from "@/types/order";

export default function OrderHistory({ history }: { history: HistoryEvent[] }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
      <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-5">Order History</h3>
      <ol className="relative border-l border-gray-200 ml-3 space-y-6">
        {history.map((evt, i) => (
          <li key={i} className="ml-6">
            <span className="absolute -left-3 flex items-center justify-center w-6 h-6 bg-green-100 rounded-full border border-green-300">
              <svg className="w-3 h-3 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </span>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
              <div>
                <p className="font-semibold text-sm text-gray-900">{evt.event}</p>
                {evt.detail && <p className="text-xs text-gray-500">{evt.detail}</p>}
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs font-medium text-gray-600">{evt.date}</p>
                {evt.time && <p className="text-xs text-gray-400">{evt.time}</p>}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
