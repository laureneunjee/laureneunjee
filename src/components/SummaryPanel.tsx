import { Customer, ShipTo } from "@/types/order";

interface Props {
  customer: Customer;
  shipTo: ShipTo;
  orderDate: string;
  orderNumber: string;
}

export default function SummaryPanel({ customer, shipTo, orderDate, orderNumber }: Props) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Order Info */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">Order Info</h3>
        <dl className="space-y-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-gray-500">Order Number</dt>
            <dd className="font-semibold text-gray-900">#{orderNumber}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Order Date</dt>
            <dd className="font-semibold text-gray-900">{orderDate}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Ordered By</dt>
            <dd className="text-right">
              <span className="font-semibold text-gray-900 block">{customer.name}</span>
              <span className="text-gray-500">{customer.email}</span>
            </dd>
          </div>
        </dl>
      </div>

      {/* Ship To */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">Ship To</h3>
        <dl className="space-y-3 text-sm">
          <div>
            <dt className="text-gray-500 mb-0.5">Name</dt>
            <dd className="font-semibold text-gray-900">{shipTo.name}</dd>
          </div>
          {shipTo.phone && (
            <div>
              <dt className="text-gray-500 mb-0.5">Phone</dt>
              <dd className="font-semibold text-gray-900">{shipTo.phone}</dd>
            </div>
          )}
          <div>
            <dt className="text-gray-500 mb-0.5">Address</dt>
            <dd className="font-semibold text-gray-900 leading-relaxed">
              {shipTo.address}
              <br />
              {shipTo.city}, {shipTo.state} {shipTo.zip}
              <br />
              {shipTo.country}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
