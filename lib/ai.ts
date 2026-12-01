import { LESSONS } from "@/lib/catalog";
import type { HouseFacts } from "@/lib/house-facts";
import { pickPlan, type PlanDraft } from "@/lib/plan";
import type { Child } from "@/lib/types";

export type LlmMode = "built-in" | "live";

export function llmConfigured() {
  return Boolean(process.env.LLM_API_KEY);
}

type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

export async function completeChat(messages: ChatMessage[]): Promise<string> {
  const key = process.env.LLM_API_KEY;
  if (!key) throw new Error("No LLM_API_KEY");
  const base = (process.env.LLM_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  const model = process.env.LLM_MODEL || "gpt-4o-mini";
  const response = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model, temperature: 0.4, messages }),
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error(`Model request failed (${response.status})`);
  const data = (await response.json()) as { choices?: { message?: { content?: string } }[] };
  const text = data.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error("The model returned an empty reply.");
  return text;
}

function shelf() {
  return LESSONS.map((lesson) => ({
    id: lesson.id,
    title: lesson.title,
    grade: lesson.grade,
    approaches: lesson.approaches,
    subject: lesson.subject,
    minutes: lesson.minutes,
  }));
}

/** The Architect. Deterministic and local: the same child and focus give the same week. */
export async function draftWeek(
  child: Child,
  focusNote: string,
): Promise<{ draft: PlanDraft; mode: LlmMode; detail: string }> {
  const draft = pickPlan(child, shelf(), focusNote);
  return {
    draft,
    mode: "built-in",
    detail: `Built from the HomeBase shelf of ${LESSONS.length} lessons for ${child.grade || `age ${child.age}`}.`,
  };
}

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

function list(items: string[]) {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

function nextOpen(facts: HouseFacts) {
  const todayIndex = facts.today === 0 || facts.today === 6 ? 0 : facts.today - 1;
  for (const child of facts.children) {
    const item = [...child.open].sort((a, b) => Math.abs(a.day - todayIndex) - Math.abs(b.day - todayIndex))[0];
    if (item) return { child, item };
  }
  return null;
}

/** The Parent Coach, answering from this house's own plan and record. */
export function houseCoach(message: string, facts: HouseFacts): string {
  const text = message.toLowerCase();
  const kids = facts.children;
  const you = facts.first;
  if (!kids.length) {
    return `${you}, the house is ready but no child is in it yet. Add a profile from Children, then open the Architect. It will lay out a full week across reading, spelling, grammar, mathematics, and good citizenship from the HomeBase shelf.`;
  }
  const named = kids.find((child) => text.includes(child.first.toLowerCase()));
  const focus = named ? [named] : kids;

  if (/record|attendance|texas|legal|law|leeper|transcript|tea|portfolio|prove|state/.test(text)) {
    const lines = focus.map((child) => {
      const thin = child.thinSubjects.length ? ` Light so far: ${list(child.thinSubjects.map((s) => s.toLowerCase()))}.` : " Every Texas subject has time logged.";
      return `${child.first}: ${child.presentDays} school day${child.presentDays === 1 ? "" : "s"} marked present, ${child.portfolio} portfolio piece${child.portfolio === 1 ? "" : "s"}, ${child.reading.length} book${child.reading.length === 1 ? "" : "s"} on the reading list.${thin}`;
    });
    return [
      `${you}, here is where the record stands.`,
      ...lines,
      "In Texas a homeschool is a private school when it is run in a bona fide way with a written curriculum covering reading, spelling, grammar, mathematics, and good citizenship (Texas Education Agency v. Leeper, 1994). Families do not file with the state, so this record is yours to keep. Records prints all of it, and the PDF is ready any time.",
    ].join("\n\n");
  }

  if (/pod|lonely|friend|alone|group|co-?op|other families/.test(text)) {
    return facts.circles
      ? `${you}, you have ${facts.circles} pod${facts.circles === 1 ? "" : "s"} in Pods. Open one to copy its invite link, add families who say yes, and print the roster for the first gathering. Five to twenty children is a good size; one shared morning a week is plenty to start.`
      : `${you}, start a pod from Pods: name it, pick a day and a place, and HomeBase makes an invite link you can text to families you already know from church or the park. They open it on their own phone and join. Five to twenty children is a good size; one shared morning a week is plenty to start.`;
  }

  if (/read|book|library|chapter/.test(text) && !/reading lesson/.test(text)) {
    const lines = focus.map((child) => {
      const now = child.reading.filter((book) => book.status === "reading").map((book) => book.title);
      const done = child.reading.filter((book) => book.status === "finished").length;
      return now.length
        ? `${child.first} is reading ${list(now)}${done ? `, with ${done} finished` : ""}.`
        : `${child.first} has nothing marked as reading right now${done ? ` (${done} finished)` : ""}.`;
    });
    return `${you}, ${lines.join(" ")} Twenty minutes of read-aloud counts toward reading in the record. Add each book on the Records page so it prints with the year.`;
  }

  if (/quiz|math|fraction|won't|wont|worksheet|stuck|hard|cry|fight|attention|focus/.test(text)) {
    const open = nextOpen(facts);
    const lesson = open ? `Next up is “${open.item.title}” for ${open.child.first}.` : "";
    return `${you}, when a lesson turns into a standoff, make it smaller. Do the first teaching step with real objects, one worksheet item, then stop while the child is still willing, and mark what was done. ${lesson} A lesson finished over two short sittings still counts, and the quiz can wait for tomorrow.`;
  }

  if (/faith|bible|verse|worship|devotion|character|wisdom/.test(text)) {
    return `${you}, each lesson carries its own wisdom card, and Worship holds a short verse for each day. Read the verse, ask how it touches today’s lesson, and move on. Two minutes is enough; the point is that character sits inside the work, not beside it.`;
  }

  {
    const lines = focus.map((child) => {
      const next = child.open[0];
      return next
        ? `${child.first} has ${child.taught} of ${child.planned} lessons taught; next is “${next.title}” (${next.subject}, ${DAYS[next.day] ?? "this week"}).`
        : child.planned
          ? `${child.first} has finished all ${child.planned} lessons on this week’s plan.`
          : `${child.first} has no plan this week yet. The Architect will draft one in a moment.`;
    });
    const behind = focus.filter((child) => child.open.length > 3);
    const advice = behind.length
      ? `If the week feels heavy, move ${behind.map((child) => child.first).join(" and ")}’s Friday lesson to next week and keep the rest.`
      : "Take one child at a time, starting with whoever is ready.";
    return `${you}, ${lines.join(" ")} ${advice}`;
  }
}

export async function coachReply(
  message: string,
  facts: HouseFacts,
): Promise<{ text: string; mode: LlmMode; detail: string }> {
  const local = () => ({ text: houseCoach(message, facts), mode: "built-in" as const, detail: "" });
  if (!llmConfigured()) return local();
  try {
    const summary = facts.children
      .map((child, index) => `Child ${index + 1}: age ${child.age}, ${child.grade}, ${child.taught}/${child.planned} lessons taught this week, thin subjects: ${child.thinSubjects.join(", ") || "none"}.`)
      .join("\n");
    const names = [facts.parentName, ...facts.children.map((child) => child.name), ...facts.children.map((child) => child.first)];
    const redacted = names.filter((name) => name.length > 2).reduce((text, name) => text.split(name).join("my child"), message);
    const text = await completeChat([
      {
        role: "system",
        content: [
          "You are the Parent Coach inside HomeBase, a faith-and-family homeschool app. The parent is the teacher; you help.",
          "Warm, plain, short. Under 160 words. No hype, no exclamation marks. Do not use names.",
          "Texas: a homeschool is a private school with a bona fide written curriculum in reading, spelling, grammar, mathematics, and good citizenship (Leeper). Families do not file with the state.",
          `House summary:\n${summary}`,
        ].join("\n"),
      },
      { role: "user", content: redacted },
    ]);
    return { text, mode: "live", detail: "" };
  } catch {
    return local();
  }
}
