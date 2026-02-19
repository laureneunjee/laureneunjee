import { OrderStatus } from "@/types/order";

const STEPS = ["Order Placed", "Working on Your Order", "Shipped", "Delivered"];

const STATUS_STEP: Record<OrderStatus, number> = {
  open: 0,
  shipping: 1,
  shipped: 2,
  completed: 3,
};

function CheckIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  );
}

export default function StepBar({ status }: { status: OrderStatus }) {
  const active = STATUS_STEP[status];

  return (
    <div className="w-full">
      <div className="flex items-center justify-between relative">
        {/* Background connector line */}
        <div className="absolute top-5 left-5 right-5 h-1 bg-gray-200 rounded-full" />

        {/* Filled progress line */}
        <div
          className="absolute top-5 left-5 h-1 bg-nzxt-purple rounded-full transition-all duration-700"
          style={{ width: active === 0 ? "0%" : `${(active / (STEPS.length - 1)) * 100}%` }}
        />

        {STEPS.map((label, idx) => {
          const isCompleted = idx < active;
          const isActive = idx === active;

          return (
            <div key={label} className="flex flex-col items-center z-10 flex-1">
              <div className="relative flex items-center justify-center mb-3">
                {isActive && (
                  <span className="absolute inline-flex h-10 w-10 rounded-full bg-nzxt-purple opacity-30 animate-ping" />
                )}
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all duration-500
                    ${isCompleted ? "bg-nzxt-purple border-nzxt-purple text-white" : ""}
                    ${isActive ? "bg-nzxt-purple border-nzxt-purple text-white" : ""}
                    ${!isCompleted && !isActive ? "bg-white border-gray-300 text-gray-400" : ""}
                  `}
                >
                  {isCompleted ? <CheckIcon /> : <span>{idx + 1}</span>}
                </div>
              </div>
              <span
                className={`text-xs text-center leading-tight max-w-[80px]
                  ${isCompleted || isActive ? "text-gray-800 font-semibold" : "text-gray-400"}
                `}
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
