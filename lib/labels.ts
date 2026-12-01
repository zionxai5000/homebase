export const APPROACHES = [
  {
    id: "montessori",
    label: "Montessori",
    detail: "Hands, real materials, and room to choose the next piece of work.",
  },
  {
    id: "classical",
    label: "Classical",
    detail: "Stories, memory, and a conversation that goes one step deeper.",
  },
  {
    id: "project",
    label: "Project-based",
    detail: "Make something real, then talk about what it shows.",
  },
  {
    id: "ap-ib",
    label: "AP/IB track",
    detail: "More reading, more writing, and arguments to weigh, building toward advanced courses in high school.",
  },
] as const;

export type ApproachId = (typeof APPROACHES)[number]["id"];

export const LEARNING_STYLES = [
  "Songs, hands, and short bursts",
  "Builds something, then explains it",
  "Reads slowly and likes a discussion",
  "Needs a quiet desk and a short list",
  "Learns best beside a parent",
] as const;

export const RECORD_SUBJECTS = [
  "Reading",
  "Spelling",
  "Grammar",
  "Mathematics",
  "Good citizenship",
] as const;

export const EXTRA_SUBJECTS = ["Writing", "Science", "History"] as const;

export const PROGRESS_STATUSES = [
  { id: "steady", label: "Steady" },
  { id: "another-look", label: "Needs another look" },
  { id: "ready", label: "Ready to move on" },
] as const;

export function approachLabel(id: string): string {
  return APPROACHES.find((item) => item.id === id)?.label ?? id;
}

export function progressLabel(id: string): string {
  return PROGRESS_STATUSES.find((item) => item.id === id)?.label ?? id;
}

export const CHILD_TONES = [
  { bg: "#EF5DA8", fg: "#ffffff" },
  { bg: "#2BA9E0", fg: "#ffffff" },
  { bg: "#9B5DE5", fg: "#ffffff" },
  { bg: "#F79420", fg: "#1C2B22" },
  { bg: "#0C7C37", fg: "#ffffff" },
  { bg: "#F9B82D", fg: "#1C2B22" },
] as const;

export function childTone(index: number) {
  return CHILD_TONES[index % CHILD_TONES.length];
}

export function gradeNumber(grade: string, age: number): number {
  if (/kind/i.test(grade)) return 0;
  const match = grade.match(/\d+/);
  if (match) return Number(match[0]);
  return Math.max(0, Math.min(12, age - 5));
}
