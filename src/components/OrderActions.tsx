"use client";

import { useState } from "react";
import { OrderStatus } from "@/types/order";

interface Props {
  orderNumber: string;
  status: OrderStatus;
}

type Modal = "cancel" | "change" | "urgent" | null;

export default function OrderActions({ orderNumber, status }: Props) {
  const [modal, setModal] = useState<Modal>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  const showCancel = status === "open";
  const showChange = status === "open";
  const showUrgent = status === "shipping";

  if (!showCancel && !showChange && !showUrgent) return null;

  async function submitCancel() {
    setLoading(true);
    try {
      const res = await fetch(`/api/order/${orderNumber}/cancel`, { method: "POST" });
      const data = await res.json();
      setResult({ ok: res.ok, text: data.message ?? data.error });
    } catch {
      setResult({ ok: false, text: "Network error. Please try again." });
    } finally {
      setLoading(false);
    }
  }

  async function submitChange(urgent: boolean) {
    if (!message.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/order/${orderNumber}/change`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, urgent }),
      });
      const data = await res.json();
      setResult({ ok: res.ok, text: data.message ?? data.error });
    } catch {
      setResult({ ok: false, text: "Network error. Please try again." });
    } finally {
      setLoading(false);
    }
  }

  function close() {
    setModal(null);
    setMessage("");
    setResult(null);
  }

  return (
    <>
      <div className="flex flex-wrap gap-3">
        {showCancel && (
          <button
            onClick={() => setModal("cancel")}
            className="px-4 py-2 rounded-lg border-2 border-red-500 text-red-600 font-semibold text-sm hover:bg-red-50 transition-colors"
          >
            Cancel Order
          </button>
        )}
        {showChange && (
          <button
            onClick={() => setModal("change")}
            className="px-4 py-2 rounded-lg border-2 border-nzxt-purple text-nzxt-purple font-semibold text-sm hover:bg-purple-50 transition-colors"
          >
            Change Order
          </button>
        )}
        {showUrgent && (
          <button
            onClick={() => setModal("urgent")}
            className="px-4 py-2 rounded-lg border-2 border-orange-500 text-orange-600 font-semibold text-sm hover:bg-orange-50 transition-colors"
          >
            ⚡ Request Order Change
          </button>
        )}
      </div>

      {/* Modal backdrop */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            {/* Cancel */}
            {modal === "cancel" && !result && (
              <>
                <h2 className="text-lg font-bold text-gray-900 mb-2">Cancel Your Order?</h2>
                <p className="text-sm text-gray-600 mb-6">
                  Are you sure you want to cancel order <strong>#{orderNumber}</strong>? Your refund
                  will be processed within <strong>3–5 business days</strong>.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={close}
                    className="flex-1 py-2 rounded-lg border border-gray-300 text-gray-700 font-semibold text-sm hover:bg-gray-50"
                  >
                    Keep Order
                  </button>
                  <button
                    onClick={submitCancel}
                    disabled={loading}
                    className="flex-1 py-2 rounded-lg bg-red-500 text-white font-semibold text-sm hover:bg-red-600 disabled:opacity-50"
                  >
                    {loading ? "Submitting…" : "Yes, Cancel Order"}
                  </button>
                </div>
              </>
            )}

            {/* Change */}
            {modal === "change" && !result && (
              <>
                <h2 className="text-lg font-bold text-gray-900 mb-2">Request Order Change</h2>
                <p className="text-sm text-gray-600 mb-4">
                  Describe the change you&apos;d like to make to order <strong>#{orderNumber}</strong>.
                </p>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4}
                  placeholder="e.g. Please update my shipping address to…"
                  className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none mb-4"
                />
                <div className="flex gap-3">
                  <button onClick={close} className="flex-1 py-2 rounded-lg border border-gray-300 text-gray-700 font-semibold text-sm hover:bg-gray-50">
                    Cancel
                  </button>
                  <button
                    onClick={() => submitChange(false)}
                    disabled={loading || !message.trim()}
                    className="flex-1 py-2 rounded-lg bg-nzxt-purple text-white font-semibold text-sm hover:bg-purple-700 disabled:opacity-50"
                  >
                    {loading ? "Submitting…" : "Submit Request"}
                  </button>
                </div>
              </>
            )}

            {/* Urgent Change */}
            {modal === "urgent" && !result && (
              <>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-2xl">⚠️</span>
                  <h2 className="text-lg font-bold text-orange-700">Urgent Change Request</h2>
                </div>
                <p className="text-sm text-orange-600 bg-orange-50 border border-orange-200 rounded-lg p-3 mb-4">
                  Your order is currently being prepared. We&apos;ll do our best to accommodate changes,
                  but we cannot guarantee modifications at this stage.
                </p>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4}
                  placeholder="Describe your urgent change request…"
                  className="w-full border border-orange-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none mb-4"
                />
                <div className="flex gap-3">
                  <button onClick={close} className="flex-1 py-2 rounded-lg border border-gray-300 text-gray-700 font-semibold text-sm hover:bg-gray-50">
                    Cancel
                  </button>
                  <button
                    onClick={() => submitChange(true)}
                    disabled={loading || !message.trim()}
                    className="flex-1 py-2 rounded-lg bg-orange-500 text-white font-semibold text-sm hover:bg-orange-600 disabled:opacity-50"
                  >
                    {loading ? "Submitting…" : "⚡ Send Urgent Request"}
                  </button>
                </div>
              </>
            )}

            {/* Result */}
            {result && (
              <>
                <div className={`text-center py-4 ${result.ok ? "text-green-700" : "text-red-600"}`}>
                  <div className="text-3xl mb-3">{result.ok ? "✅" : "❌"}</div>
                  <p className="font-semibold text-base">{result.text}</p>
                </div>
                <button
                  onClick={close}
                  className="w-full mt-4 py-2 rounded-lg bg-gray-100 text-gray-700 font-semibold text-sm hover:bg-gray-200"
                >
                  Close
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
