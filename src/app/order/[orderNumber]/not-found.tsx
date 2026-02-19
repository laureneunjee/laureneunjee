import Link from "next/link";

export default function OrderNotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
      <div className="text-5xl mb-6">🔍</div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">Order Not Found</h2>
      <p className="text-gray-500 text-sm max-w-sm mb-8">
        We couldn&apos;t find an order with that number. Please double-check your order number and try again.
      </p>
      <Link
        href="/"
        className="px-6 py-3 rounded-xl bg-nzxt-purple text-white font-semibold text-sm hover:bg-purple-700 transition-colors"
      >
        Try Again
      </Link>
    </div>
  );
}
