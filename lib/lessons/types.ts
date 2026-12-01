import type { Lesson } from "@/lib/catalog";

export type CoreLesson = Omit<Lesson, "videoId" | "videoTitle" | "videoCredit"> & {
  videoId?: string;
  videoTitle?: string;
  videoCredit?: string;
};

export const YOUNG = "Ages 5–8";
export const MIDDLE = "Ages 8–11";
export const OLDER = "Ages 11–14";
