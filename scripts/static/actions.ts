"use client";

// Static preview stand-in for app/actions.ts. scripts/build-pages.sh copies this over
// app/actions.ts in a throwaway build folder only; the real server actions are untouched.
// There is no server on GitHub Pages, so nothing here saves anything.

import { lessonById } from "@/lib/catalog";

type State = { error?: string; ok?: true } | null;
type Result = { error?: string; ok?: true };
const NOTE = "This is the public preview with sample data, so nothing is saved.";

export async function addChild(_prev: State, _formData: FormData): Promise<Result> {
  return { error: NOTE };
}

export async function draftChildWeek(
  _prev: { error?: string; ok?: true; childId?: string; draft?: import("@/lib/plan").PlanDraft; mode?: string; detail?: string } | null,
  _formData: FormData,
): Promise<{ error?: string; ok?: true; childId?: string; draft?: import("@/lib/plan").PlanDraft; mode?: string; detail?: string }> {
  return { error: `${NOTE} The Curriculum Architect drafts a week in the full app.` };
}

export async function saveChildWeek(_formData: FormData) {
  if (typeof window !== "undefined") window.alert(NOTE);
}

export async function markLesson(_prev: State, _formData: FormData): Promise<Result> {
  return { error: NOTE };
}

export async function gradeQuiz(
  _prev: { error?: string; ok?: true; score?: number; total?: number; missed?: number[]; perfect?: boolean } | null,
  formData: FormData,
) {
  const lesson = lessonById(String(formData.get("lessonId") || ""));
  if (!lesson) return { error: "That quiz is not available." };
  let score = 0;
  const missed: number[] = [];
  lesson.quiz.forEach((question, index) => {
    if (Number(formData.get(`q${index}`)) === question.answer) score += 1;
    else missed.push(index + 1);
  });
  return { ok: true as const, score, total: lesson.quiz.length, missed, perfect: score === lesson.quiz.length };
}

export async function toggleAttendance(_formData: FormData) {
  if (typeof window !== "undefined") window.alert(NOTE);
}

export async function setProgress(_formData: FormData) {
  if (typeof window !== "undefined") window.alert(NOTE);
}

export async function addPortfolio(_prev: State, _formData: FormData): Promise<Result> {
  return { error: NOTE };
}

export async function askCoachFromForm(_formData: FormData) {
  if (typeof window !== "undefined") window.alert(`${NOTE} The coach answers in the full app.`);
}

export async function askCoach(_message: string): Promise<Result> {
  return { error: NOTE };
}

export async function joinPod(_prev: State, _formData: FormData): Promise<Result> {
  return { error: `${NOTE} No request was sent to the pod.` };
}

export async function joinWaitlist(_prev: State, _formData: FormData): Promise<Result> {
  return { error: `${NOTE} The waitlist is not open yet.` };
}
