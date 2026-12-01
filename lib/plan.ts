import { approachLabel, gradeNumber } from "@/lib/labels";

export type PlanLesson = {
  id: string;
  title: string;
  grade: string;
  approaches: string[];
  subject: string;
  minutes?: number;
};

export type PlanDay = {
  lessonId: string;
  dayIndex: number;
  why: string;
};

export type PlanDraft = {
  note: string;
  days: PlanDay[];
};

const CORE = ["Reading", "Spelling", "Grammar", "Mathematics", "Good citizenship"] as const;
const EXTRA = ["Writing", "Science", "History"];
const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

/**
 * Which subject goes on which day. Each subject's first lesson comes early in
 * the week and its second comes later, so a child meets every Texas subject
 * at least once and the main ones twice.
 */
const LAYOUT: { subject: string; pick: number; day: number }[] = [
  { subject: "Reading", pick: 0, day: 0 },
  { subject: "Mathematics", pick: 0, day: 0 },
  { subject: "Spelling", pick: 0, day: 1 },
  { subject: "Grammar", pick: 0, day: 1 },
  { subject: "Good citizenship", pick: 0, day: 1 },
  { subject: "Reading", pick: 1, day: 2 },
  { subject: "Mathematics", pick: 1, day: 2 },
  { subject: "Extra", pick: 0, day: 2 },
  { subject: "Spelling", pick: 1, day: 3 },
  { subject: "Grammar", pick: 1, day: 3 },
  { subject: "Mathematics", pick: 2, day: 3 },
  { subject: "Good citizenship", pick: 1, day: 4 },
  { subject: "Reading", pick: 2, day: 4 },
];

function focusMatch(lesson: PlanLesson, focus: string) {
  if (!focus) return false;
  const hay = `${lesson.title} ${lesson.subject} ${lesson.id}`.toLowerCase();
  if (hay.includes(focus)) return true;
  return focus
    .split(/[^a-z]+/)
    .filter((word) => word.length >= 4)
    .some((word) => hay.includes(word.replace(/s$/, "")));
}

type Child = {
  name: string;
  age: number;
  grade: string;
  approach: string;
  learningStyle: string;
};

function score(lesson: PlanLesson, child: Child, childGrade: number, focus: string) {
  const gap = gradeNumber(lesson.grade, child.age) - childGrade;
  let value = 20 - Math.abs(gap) * 4;
  if (gap > 2 || gap < -3) value -= 20;
  if (lesson.approaches.includes(child.approach)) value += 3;
  if (focusMatch(lesson, focus)) value += 8;
  return value;
}

export function pickPlan(child: Child, lessons: PlanLesson[], focusNote: string): PlanDraft {
  const childGrade = gradeNumber(child.grade, child.age);
  const focus = focusNote.trim().toLowerCase();
  const light = child.age <= 6 || /short|bursts|beside/i.test(child.learningStyle);
  const perDay = light ? 2 : 3;

  const shelf = new Map<string, PlanLesson[]>();
  const used = new Set<string>();
  const ranked = (pool: PlanLesson[]) =>
    pool
      .map((lesson) => ({ lesson, value: score(lesson, child, childGrade, focus) }))
      .filter((entry) => entry.value > 0)
      .sort((a, b) => b.value - a.value || a.lesson.id.localeCompare(b.lesson.id))
      .map((entry) => entry.lesson);
  for (const subject of CORE) {
    shelf.set(subject, ranked(lessons.filter((lesson) => lesson.subject === subject)));
  }
  shelf.set("Extra", ranked(lessons.filter((lesson) => EXTRA.includes(lesson.subject))));

  const first = child.name.split(" ")[0] || "Your child";
  const counts = [0, 0, 0, 0, 0];
  const minutes = [0, 0, 0, 0, 0];
  const days: PlanDay[] = [];
  for (const slot of LAYOUT) {
    if (counts[slot.day] >= perDay) continue;
    const pool = (shelf.get(slot.subject) ?? []).filter((lesson) => !used.has(lesson.id));
    const lesson = pool[0];
    if (!lesson || (slot.pick > 0 && slot.subject === "Extra")) continue;
    used.add(lesson.id);
    counts[slot.day] += 1;
    minutes[slot.day] += lesson.minutes ?? 25;
    days.push({
      lessonId: lesson.id,
      dayIndex: slot.day,
      why: whyLine(first, lesson, child, childGrade, focus),
    });
  }

  const covered = new Set(days.map((day) => lessons.find((lesson) => lesson.id === day.lessonId)?.subject));
  const coveredCore = CORE.filter((subject) => covered.has(subject));
  const total = minutes.reduce((sum, value) => sum + value, 0);
  const longest = Math.max(...minutes);
  const longestDay = DAY_NAMES[minutes.indexOf(longest)];
  const approach = approachLabel(child.approach).toLowerCase();

  const note = [
    `A full week for ${first}, ${child.grade || `age ${child.age}`}, leaning ${approach}.`,
    `${days.length} lessons across ${coveredCore.length} of the five Texas subjects${coveredCore.length < 5 ? "" : " (reading, spelling, grammar, mathematics, good citizenship)"}, about ${total} minutes of teaching in all.`,
    light
      ? `Days stay at two lessons because ${first} does best in short bursts.`
      : `The longest day is ${longestDay} at about ${longest} minutes.`,
    focus ? `You asked for more on “${focusNote.trim()}”, so lessons that match were moved up.` : "",
    "Swap or remove anything before you save it to the plan.",
  ]
    .filter(Boolean)
    .join(" ");

  return { note, days };
}

function whyLine(name: string, lesson: PlanLesson, child: Child, childGrade: number, focus: string): string {
  const gap = gradeNumber(lesson.grade, child.age) - childGrade;
  const fit =
    gap === 0 ? "right at grade level" : gap > 0 ? `a stretch, ${lesson.grade}` : `a review, ${lesson.grade}`;
  const bits = [`${lesson.subject}, ${fit}.`];
  if (lesson.approaches.includes(child.approach)) bits.push(`Fits the ${approachLabel(child.approach).toLowerCase()} way ${name} learns.`);
  if (focusMatch(lesson, focus)) bits.push("Matches the focus you asked for.");
  return bits.join(" ");
}
