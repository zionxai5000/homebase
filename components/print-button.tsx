"use client";

export function PrintButton({ label = "Print" }: { label?: string }) {
  return (
    <button
      type="button"
      className="rounded-full bg-[#0C7C37] px-4 py-2 text-sm font-semibold text-white print:hidden"
      onClick={() => window.print()}
    >
      {label}
    </button>
  );
}
