"use client";

import { Button } from "@/components/ui/button";

export default function AppError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="max-w-lg rounded-3xl bg-white p-6 ring-1 ring-[#e6dccb]">
      <h1 className="font-heading text-3xl">Something snagged.</h1>
      <p className="mt-2 text-[#3E5246]">This page did not finish loading. The records on this server are still there.</p>
      <Button className="mt-4" type="button" onClick={() => reset()}>
        Try again
      </Button>
    </div>
  );
}
