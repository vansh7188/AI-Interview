import React from "react";

const statusTone = {
  paid: "bg-emerald-100 text-emerald-700 border-emerald-200",
  success: "bg-emerald-100 text-emerald-700 border-emerald-200",
  failed: "bg-rose-100 text-rose-700 border-rose-200",
  pending: "bg-amber-100 text-amber-700 border-amber-200",
};

export function Card({ children, className = "" }) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white/95 p-5 shadow-[0_12px_30px_rgba(15,23,42,0.08)] backdrop-blur-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_rgba(15,23,42,0.14)] ${className}`}
    >
      {children}
    </div>
  );
}

export function Badge({ status, children }) {
  const tone = statusTone[status?.toLowerCase?.()] || "bg-slate-100 text-slate-700 border-slate-200";

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${tone}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      {children}
    </span>
  );
}

export function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}) {
  const variantClass =
    variant === "secondary"
      ? "border border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50"
      : variant === "danger"
        ? "bg-gradient-to-b from-rose-500 to-rose-600 text-white shadow-[0_8px_16px_rgba(225,29,72,0.24)] hover:from-rose-600 hover:to-rose-700"
        : "bg-gradient-to-b from-emerald-500 to-emerald-600 text-white shadow-[0_8px_16px_rgba(5,150,105,0.24)] hover:from-emerald-600 hover:to-emerald-700";

  return (
    <button
      className={`inline-flex items-center justify-center rounded-xl px-4 py-2.5 font-semibold transition duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 ${variantClass} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
