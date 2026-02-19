"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();
  const [orderNumber, setOrderNumber] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = orderNumber.trim();
    if (!trimmed) {
      setError("Please enter an order number.");
      return;
    }
    setError("");
    router.push(`/order/${encodeURIComponent(trimmed)}`);
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-4">
      <div className="w-full max-w-lg">
        {/* Hero */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-nzxt-purple mb-5 shadow-lg">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Track Your Order</h1>
          <p className="text-gray-500 text-base">
            Enter your NZXT order number to see real-time status, shipment details, and estimated delivery.
          </p>
        </div>

        {/* Search form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-md border border-gray-200 p-6">
          <label htmlFor="orderNumber" className="block text-sm font-semibold text-gray-700 mb-2">
            Order Number
          </label>
          <div className="flex gap-3">
            <input
              id="orderNumber"
              type="text"
              value={orderNumber}
              onChange={(e) => { setOrderNumber(e.target.value); setError(""); }}
              placeholder="e.g. W61831932"
              className={`flex-1 border rounded-xl px-4 py-3 text-sm font-mono focus:outline-none focus:ring-2 transition
                ${error ? "border-red-400 focus:ring-red-300" : "border-gray-300 focus:ring-nzxt-purple"}`}
              autoFocus
            />
            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-nzxt-purple text-white font-semibold text-sm hover:bg-purple-700 transition-colors shadow-sm"
            >
              Track
            </button>
          </div>
          {error && (
            <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
              <span>⚠</span> {error}
            </p>
          )}
          <p className="mt-4 text-xs text-gray-400">
            Your order number can be found in your NZXT order confirmation email.
          </p>
        </form>

        {/* Help links */}
        <div className="mt-6 text-center text-sm text-gray-500">
          Need help?{" "}
          <a href="https://www.nzxt.com/support" className="text-nzxt-purple font-semibold hover:underline" target="_blank" rel="noopener noreferrer">
            Contact NZXT Support →
          </a>
        </div>
      </div>
    </div>
  );
}
