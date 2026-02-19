import { Shipment } from "@/types/order";

interface Props {
  shipment: Shipment;
  index: number;
  total: number;
}

const FEDEX_TRACKING_URL = "https://www.fedex.com/fedextrack/?trknbr=";

export default function TrackingCard({ shipment, index, total }: Props) {
  const { trackingNumber, items, status } = shipment;

  return (
    <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          {/* FedEx wordmark approximation */}
          <div className="flex items-center gap-1">
            <span className="text-[#4D148C] font-black text-lg leading-none">Fed</span>
            <span className="text-[#FF6600] font-black text-lg leading-none">Ex</span>
          </div>
          <span className="text-sm font-medium text-gray-500">
            Package {index + 1} of {total}
          </span>
        </div>
        {trackingNumber && (
          <a
            href={`${FEDEX_TRACKING_URL}${trackingNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-nzxt-blue hover:underline flex items-center gap-1"
          >
            Track on FedEx →
          </a>
        )}
      </div>

      {/* Tracking number */}
      {trackingNumber ? (
        <div className="mb-4">
          <p className="text-xs text-gray-500 mb-1">Tracking Number</p>
          <p className="font-mono text-sm font-semibold text-gray-900">{trackingNumber}</p>
        </div>
      ) : (
        <div className="mb-4 bg-gray-50 rounded-lg px-4 py-3 text-sm text-gray-500">
          Tracking number will appear once your package ships.
        </div>
      )}

      {/* Status */}
      {status && (
        <div className="mb-4">
          <p className="text-xs text-gray-500 mb-1">Status</p>
          <p className="text-sm font-semibold text-gray-800">{status}</p>
        </div>
      )}

      {/* Items */}
      {items.length > 0 && (
        <div>
          <p className="text-xs text-gray-500 mb-2">Items in this package</p>
          <div className="flex flex-wrap gap-2">
            {items.map((item) => (
              <span
                key={item}
                className="inline-block bg-purple-100 text-purple-800 text-xs font-medium px-2.5 py-1 rounded-full border border-purple-200"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
