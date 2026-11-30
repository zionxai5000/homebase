import { LESSONS } from "@/lib/catalog";
import { pickPlan, type PlanDraft } from "@/lib/plan";
import type { Child } from "@/lib/types";

export type LlmMode = "demo" | "live";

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
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      temperature: 0.4,
      messages,
    }),
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) {
    throw new Error(`Model request failed (${response.status})`);
  }
  const data = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const text = data.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error("The model returned an empty reply.");
  return text;
}

function catalogLines() {
  return LESSONS.map(
    (lesson) =>
      `${lesson.id} | ${lesson.grade} | ${lesson.subject} | ${lesson.minutes} min | ${lesson.approaches.join(",")} | ${lesson.title}`,
  ).join("\n");
}

export async function draftWeek(
  child: Child,
  focusNote: string,
): Promise<{ draft: PlanDraft; mode: LlmMode; detail: string }> {
  const fallback = () => {
    const draft = pickPlan(
      child,
      LESSONS.map((lesson) => ({
        id: lesson.id,
        title: lesson.title,
        grade: lesson.grade,
        approaches: lesson.approaches,
        subject: lesson.subject,
      })),
      focusNote,
    );
    return {
      draft,
      mode: "demo" as const,
      detail: llmConfigured()
        ? "The model did not return a plan we could use, so this is the built-in draft."
        : "Demo mode. No model key is set, so this draft was built on the server from the sample library.",
    };
  };

  if (!llmConfigured()) return fallback();

  try {
    const raw = await completeChat([
      {
        role: "system",
        content: [
          "You are the Curriculum Architect for HomeBase, a faith-and-family homeschool helper.",
          "Parents are the teachers. Speak in warm, plain sentences. No hype. No exclamation marks.",
          "Use only lesson IDs from the catalog. Do not invent lessons.",
          "Return JSON only, no markdown, in this shape:",
          '{"note":"one short paragraph for the parent","days":[{"lessonId":"ID","dayIndex":0,"why":"one sentence"}]}',
          "dayIndex is 0 Monday through 4 Friday. Choose 2 or 3 days, not five.",
          "The sample library is not an accredited, AP, or IB course.",
          `Catalog:\n${catalogLines()}`,
        ].join("\n"),
      },
      {
        role: "user",
        content: `A child, age ${child.age}, ${child.grade}. Learning style: ${child.learningStyle}. Approach: ${child.approach}. Do not invent or use a name.`,
      },
    ]);
    const parsed = parseDraft(raw);
    if (!parsed) return fallback();
    return {
      draft: parsed,
      mode: "live",
      detail: `Drafted with ${process.env.LLM_MODEL || "gpt-4o-mini"}. You can still change it before it goes on the plan.`,
    };
  } catch {
    return fallback();
  }
}

function parseDraft(raw: string): PlanDraft | null {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start < 0 || end < start) return null;
  try {
    const value = JSON.parse(raw.slice(start, end + 1)) as {
      note?: string;
      days?: { lessonId?: string; dayIndex?: number; why?: string }[];
    };
    const ids = new Set(LESSONS.map((lesson) => lesson.id));
    const days = (value.days ?? [])
      .filter((day) => day.lessonId && ids.has(day.lessonId))
      .slice(0, 4)
      .map((day) => ({
        lessonId: day.lessonId as string,
        dayIndex: Math.max(0, Math.min(4, Number(day.dayIndex) || 0)),
        why: String(day.why || "Chosen for this child.").slice(0, 280),
      }));
    if (!days.length) return null;
    return {
      note: String(value.note || "Here is a short week from the sample library.").slice(0, 600),
      days,
    };
  } catch {
    return null;
  }
}

export function cannedCoach(message: string, ctx: { parentName: string; childLines: string; openLessons: string[] }): string {
  const first = ctx.parentName.split(" ")[0] || "Friend";
  const text = message.toLowerCase();
  const open = ctx.openLessons[0];
  if (/record|attendance|texas|legal|transcript|file with/.test(text)) {
    return `${first}, the pages in Records are a parent copy. They are not sent to the state. A Texas homeschool, under the Leeper decision, is a private school with a real written curriculum in reading, spelling, grammar, mathematics, and good citizenship. Mark the days you actually teach, and keep a sample of the work. This is not legal advice, and this prototype is not a filing system.`;
  }
  if (/pod|lonely|friend|alone|dallas/.test(text)) {
    return `${first}, a pod is a small group, about 5 to 20, so the week is not only the kitchen table. In this prototype the Dallas cards are samples. You can send a join note, and it stays on this server. Nobody is notified. If the children are worn thin, a shorter day at home is still a faithful day.`;
  }
  if (/quiz|fraction|math|sit|won't|wont|worksheet/.test(text)) {
    return `${first}, if the worksheet is winning the argument, shrink the lesson. Build or talk for ten minutes, then one problem, then stop while the child is still willing. ${open ? `Still open in this house: ${open}.` : "Look at the plan and pick the smallest open thing."} You do not have to finish the page for the day to count.`;
  }
  if (/faith|bible|worship|proverb|character/.test(text)) {
    return `${first}, the worship card is short on purpose. Read the verse, say what it has to do with today's lesson, and stop. Wisdom in HomeBase sits inside the work, like an honest count or a fair share. It is not a second curriculum to feel guilty about.`;
  }
  if (/plan|week|architect|behind|overwhelmed|too much/.test(text)) {
    return `${first}, plan three lessons, not five full days. Leave Tuesday or Friday lighter. ${ctx.childLines} ${open ? `The first open item is ${open}.` : "If the plan is empty, the Curriculum Architect can draft one from the sample shelf."} You may ignore the draft.`;
  }
  return `${first}, start with one child and one lesson. ${ctx.childLines} ${open ? `Still open: ${open}.` : "Nothing is marked open, so a read-aloud or a walk can be the day."} I am a helper in a prototype, not the teacher of record. You decide what happens next.`;
}

export async function coachReply(
  message: string,
  ctx: { parentName: string; childLines: string; openLessons: string[]; history: { role: string; body: string }[] },
): Promise<{ text: string; mode: LlmMode; detail: string }> {
  const canned = () => ({
    text: cannedCoach(message, ctx),
    mode: "demo" as const,
    detail: llmConfigured()
      ? "The model did not answer, so this reply is the built-in one."
      : "Demo mode. No model key is set.",
  });
  if (!llmConfigured()) return canned();
  try {
    const hidden = [ctx.parentName, ...ctx.childLines.split(/[.,]/).map((part) => part.trim())]
      .filter((part) => part.length > 2);
    const redacted = hidden.reduce((text, name) => text.split(name).join("a child"), message);
    const text = await completeChat([
      {
        role: "system",
        content: [
          "You are the Parent Coach inside HomeBase, a faith-and-family homeschool prototype.",
          "The parent is the teacher. You assist. You are not a certified teacher, pastor, lawyer, or doctor.",
          "Warm, plain, short. Under 160 words. No hype, no slogans, no exclamation marks.",
          "Texas note you may use: homeschools are treated as private schools; a bona fide program includes a written curriculum in reading, spelling, grammar, mathematics, and good citizenship (Leeper). Families do not file these prototype pages with the state. Say it is not legal advice.",
          "HomeBase Academy is not open. Do not promise accreditation, AP, IB, or TEFA money.",
          "You have not been told anyone's name. Do not ask for names or repeat a name.",
        ].join("\n"),
      },
      { role: "user", content: redacted },
    ]);
    return {
      text,
      mode: "live",
      detail: `Answered with ${process.env.LLM_MODEL || "gpt-4o-mini"}.`,
    };
  } catch {
    return canned();
  }
}
