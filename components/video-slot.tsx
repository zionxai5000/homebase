"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function VideoSlot({
  videoId,
  title,
  credit,
}: {
  videoId: string;
  title: string;
  credit: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="overflow-hidden rounded-2xl border border-[#e6dccb] bg-[#1c2b22] text-white">
      {open ? (
        <div className="aspect-video">
          <iframe
            className="h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
      ) : (
        <div className="flex aspect-video flex-col items-start justify-end gap-3 p-5">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#F9B82D]">Optional video</p>
          <p className="font-heading text-2xl leading-tight">{title}</p>
          <p className="max-w-md text-sm text-white/80">
            A short video from {credit}, if your child likes a second voice. It loads from YouTube only when you press play.
          </p>
          <Button type="button" variant="secondary" onClick={() => setOpen(true)}>
            Play the video
          </Button>
        </div>
      )}
    </div>
  );
}
