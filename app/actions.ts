"use server";

import fs from "node:fs";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { coachReply, draftWeek } from "@/lib/ai";
import { newId, requireFamily } from "@/lib/auth";
import { one, run } from "@/lib/db";
import { approachLabel } from "@/lib/labels";
import {
  getChild,
  getLesson,
  getPod,
  listChildren,
  listCoachMessages,
  openLessonTitles,
} from "@/lib/queries";
import { chicagoISO, focusWeekStart, weekdayIndex } from "@/lib/time";

function refreshHouse(childId?: string) {
  revalidatePath("/house");
  revalidatePath("/plans");
  revalidatePath("/records");
  revalidatePath("/coach");
  revalidatePath("/architect");
  if (childId) {
    revalidatePath(`/child/${childId}`);
  }
}

export async function addChild(_prev: { error?: string; ok?: true } | null, formData: FormData) {
  const family = await requireFamily();
  const name = String(formData.get("name") || "").trim();
  const age = Number(formData.get("age"));
  const grade = String(formData.get("grade") || "").trim();
  const learningStyle = String(formData.get("learningStyle") || "").trim();
  const approach = String(formData.get("approach") || "").trim();
  if (name.length < 2) return { error: "Add the child’s name." };
  if (!Number.isFinite(age) || age < 0 || age > 18) return { error: "Age should be from 0 to 18." };
  if (!learningStyle) return { error: "Choose a learning style." };
  if (!["montessori", "classical", "project", "ap-ib"].includes(approach)) {
    return { error: "Choose an approach." };
  }
  const id = newId("child");
  run(
    `INSERT INTO children (id, family_id, name, age, grade, learning_style, approach, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    family.id,
    name,
    age,
    grade || (age < 6 ? "Kindergarten" : `Grade ${Math.max(1, age - 5)}`),
    learningStyle,
    approach,
    new Date().toISOString(),
  );
  refreshHouse(id);
  return { ok: true as const };
}

export async function draftChildWeek(
  _prev: { error?: string; ok?: true; childId?: string; draft?: import("@/lib/plan").PlanDraft; mode?: string; detail?: string } | null,
  formData: FormData,
) {
  const family = await requireFamily();
  const child = getChild(family.id, String(formData.get("childId") || ""));
  if (!child) return { error: "Choose a child in this house." };
  const focusNote = String(formData.get("focus") || "").slice(0, 280);
  const result = await draftWeek(child, focusNote);
  return { ok: true as const, childId: child.id, ...result };
}

export async function saveChildWeek(formData: FormData) {
  const family = await requireFamily();
  const child = getChild(family.id, String(formData.get("childId") || ""));
  if (!child) redirect("/architect");
  let days: { lessonId: string; dayIndex: number; why: string }[] = [];
  try {
    days = JSON.parse(String(formData.get("days") || "[]"));
  } catch {
    redirect("/architect");
  }
  const week = focusWeekStart();
  const clean = days
    .filter((day) => getLesson(day.lessonId))
    .slice(0, 5)
    .map((day) => ({
      lessonId: day.lessonId,
      dayIndex: Math.max(0, Math.min(4, Number(day.dayIndex) || 0)),
      why: String(day.why || "").slice(0, 280),
    }));
  if (!clean.length) redirect("/architect");
  run("DELETE FROM plan_items WHERE child_id = ? AND week_start = ?", child.id, week);
  clean.forEach((day, index) => {
    run(
      `INSERT INTO plan_items (id, child_id, lesson_id, week_start, day_index, status, sort, note)
       VALUES (?, ?, ?, ?, ?, 'planned', ?, ?)`,
      newId("plan"),
      child.id,
      day.lessonId,
      week,
      day.dayIndex,
      index,
      day.why,
    );
  });
  refreshHouse(child.id);
  redirect(`/child/${child.id}?saved=1`);
}

export async function markLesson(_prev: { error?: string; ok?: true } | null, formData: FormData) {
  const family = await requireFamily();
  const child = getChild(family.id, String(formData.get("childId") || ""));
  const lesson = getLesson(String(formData.get("lessonId") || ""));
  if (!child || !lesson) return { error: "That lesson is not in this house." };
  run(
    "UPDATE plan_items SET status = 'done' WHERE child_id = ? AND lesson_id = ?",
    child.id,
    lesson.id,
  );
  const today = chicagoISO();
  if (![0, 6].includes(weekdayIndex(today))) {
    run(
      `INSERT INTO attendance (id, child_id, day, present, note) VALUES (?, ?, ?, 1, '')
       ON CONFLICT(child_id, day) DO UPDATE SET present = 1`,
      newId("att"),
      child.id,
      today,
    );
  }
  for (const subject of lesson.recordSubjects) {
    const found = one<{ id: string }>(
      "SELECT id FROM subject_logs WHERE child_id = ? AND lesson_id = ? AND subject = ?",
      child.id,
      lesson.id,
      subject,
    );
    if (!found) {
      run(
        `INSERT INTO subject_logs (id, child_id, day, subject, minutes, note, lesson_id)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        newId("log"),
        child.id,
        today,
        subject,
        lesson.minutes,
        `Taught “${lesson.title}”.`,
        lesson.id,
      );
    }
  }
  refreshHouse(child.id);
  revalidatePath(`/lesson/${lesson.id}`);
  return { ok: true as const };
}

export async function gradeQuiz(
  _prev: { error?: string; ok?: true; score?: number; total?: number; missed?: number[]; perfect?: boolean } | null,
  formData: FormData,
) {
  const family = await requireFamily();
  const child = getChild(family.id, String(formData.get("childId") || ""));
  const lesson = getLesson(String(formData.get("lessonId") || ""));
  if (!child || !lesson) return { error: "That quiz is not available." };
  let score = 0;
  const missed: number[] = [];
  lesson.quiz.forEach((question, index) => {
    const picked = Number(formData.get(`q${index}`));
    if (picked === question.answer) score += 1;
    else missed.push(index + 1);
  });
  run(
    `INSERT INTO quiz_attempts (id, child_id, lesson_id, score, total, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    newId("quiz"),
    child.id,
    lesson.id,
    score,
    lesson.quiz.length,
    new Date().toISOString(),
  );
  const perfect = score === lesson.quiz.length;
  if (perfect) {
    const done = new FormData();
    done.set("childId", child.id);
    done.set("lessonId", lesson.id);
    await markLesson(null, done);
  } else {
    revalidatePath(`/lesson/${lesson.id}`);
  }
  return {
    ok: true as const,
    score,
    total: lesson.quiz.length,
    missed,
    perfect,
  };
}

export async function toggleAttendance(formData: FormData) {
  const family = await requireFamily();
  const child = getChild(family.id, String(formData.get("childId") || ""));
  if (!child) return;
  const day = String(formData.get("day") || "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return;
  const present = String(formData.get("present")) === "1" ? 1 : 0;
  const note = String(formData.get("note") || "").slice(0, 180);
  run(
    `INSERT INTO attendance (id, child_id, day, present, note) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(child_id, day) DO UPDATE SET present = excluded.present, note = excluded.note`,
    newId("att"),
    child.id,
    day,
    present,
    note,
  );
  refreshHouse(child.id);
}

export async function setProgress(formData: FormData) {
  const family = await requireFamily();
  const child = getChild(family.id, String(formData.get("childId") || ""));
  if (!child) return;
  const subject = String(formData.get("subject") || "").slice(0, 40);
  const status = String(formData.get("status") || "");
  if (!subject || !["steady", "another-look", "ready"].includes(status)) return;
  run(
    `INSERT INTO subject_progress (child_id, subject, status) VALUES (?, ?, ?)
     ON CONFLICT(child_id, subject) DO UPDATE SET status = excluded.status`,
    child.id,
    subject,
    status,
  );
  refreshHouse(child.id);
}

export async function addPortfolio(_prev: { error?: string; ok?: true } | null, formData: FormData) {
  const family = await requireFamily();
  const child = getChild(family.id, String(formData.get("childId") || ""));
  if (!child) return { error: "Choose a child in this house." };
  const title = String(formData.get("title") || "").trim();
  const body = String(formData.get("body") || "").trim();
  if (title.length < 2) return { error: "Give the piece a short title." };
  const file = formData.get("file");
  let fileName: string | null = null;
  let contentType: string | null = null;
  let kind = "note";
  if (file instanceof File && file.size > 0) {
    if (file.size > 4_000_000) return { error: "Keep photos under 4 MB." };
    const allowed = ["image/png", "image/jpeg", "image/webp", "image/gif"];
    if (!allowed.includes(file.type)) return { error: "Use a PNG, JPG, WEBP, or GIF." };
    const ext = file.type.split("/")[1].replace("jpeg", "jpg");
    fileName = `${newId("work")}.${ext}`;
    contentType = file.type;
    kind = "photo";
    const dir = path.join(process.cwd(), "data", "uploads");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, fileName), Buffer.from(await file.arrayBuffer()));
  }
  if (!body && kind === "note") return { error: "Write a note, or attach a photo of the work." };
  run(
    `INSERT INTO portfolio (id, child_id, created_at, kind, title, body, file_name, content_type)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    newId("port"),
    child.id,
    new Date().toISOString(),
    kind,
    title,
    body,
    fileName,
    contentType,
  );
  refreshHouse(child.id);
  return { ok: true as const };
}

export async function askCoachFromForm(formData: FormData) {
  await askCoach(String(formData.get("message") || ""));
}

export async function askCoach(message: string) {
  const family = await requireFamily();
  const text = message.trim().slice(0, 1000);
  if (text.length < 2) return { error: "Write a question first." };
  const children = listChildren(family.id);
  const childLines = children.length
    ? children
        .map(
          (child) =>
            `${child.name}, ${child.age}, ${child.grade}, ${child.learningStyle}, ${approachLabel(child.approach)}.`,
        )
        .join(" ")
    : "No child profiles yet.";
  const history = listCoachMessages(family.id);
  run(
    "INSERT INTO coach_messages (id, family_id, role, body, created_at) VALUES (?, ?, 'user', ?, ?)",
    newId("msg"),
    family.id,
    text,
    new Date().toISOString(),
  );
  const reply = await coachReply(text, {
    parentName: family.parentName,
    childLines,
    openLessons: openLessonTitles(family.id),
    history,
  });
  run(
    "INSERT INTO coach_messages (id, family_id, role, body, created_at) VALUES (?, ?, 'assistant', ?, ?)",
    newId("msg"),
    family.id,
    reply.text,
    new Date().toISOString(),
  );
  revalidatePath("/coach");
  return { ok: true as const, ...reply };
}

export async function joinPod(_prev: { error?: string; ok?: true } | null, formData: FormData) {
  const family = await requireFamily();
  const podId = String(formData.get("podId") || "");
  const note = String(formData.get("note") || "").trim();
  if (note.length < 4) return { error: "Write a sentence about your family so the sample request is not empty." };
  const pod = getPod(podId);
  if (!pod) return { error: "That pod is not on the sample list." };
  run(
    "INSERT INTO pod_requests (id, pod_id, family_id, note, created_at) VALUES (?, ?, ?, ?, ?)",
    newId("join"),
    podId,
    family.id,
    note.slice(0, 500),
    new Date().toISOString(),
  );
  revalidatePath(`/pods/${podId}`);
  return { ok: true as const };
}

export async function joinWaitlist(_prev: { error?: string; ok?: true } | null, formData: FormData) {
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const city = String(formData.get("city") || "").trim();
  const childrenCount = Number(formData.get("childrenCount"));
  const interest = String(formData.get("interest") || "").trim();
  if (name.length < 2) return { error: "Add your name." };
  if (!email.includes("@") || !email.includes(".")) return { error: "Add an email. We will not send anything." };
  if (!city) return { error: "Add a city." };
  if (!Number.isFinite(childrenCount) || childrenCount < 0 || childrenCount > 12) {
    return { error: "How many children are in the house?" };
  }
  if (!interest) return { error: "Choose what you want to hear about later." };
  run(
    `INSERT INTO waitlist (id, name, email, city, children_count, interest, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    newId("wait"),
    name.slice(0, 80),
    email.slice(0, 120),
    city.slice(0, 80),
    childrenCount,
    interest.slice(0, 80),
    new Date().toISOString(),
  );
  return { ok: true as const };
}
