"use client";

export function PrintButton() {
  return (
    <button
      type="button"
      className="rounded-full bg-[#0C7C37] px-4 py-2 text-sm font-semibold text-white"
      onClick={() => window.print()}
    >
      Use the browser print dialog
    </button>
  );
}
