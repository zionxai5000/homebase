import { approachLabel, gradeNumber } from "@/lib/labels";

export type PlanLesson = {
  id: string;
  title: string;
  grade: string;
  approaches: string[];
  subject: string;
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

const DAY_SLOTS = [0, 2, 4];

function focusMatch(lesson: PlanLesson, focus: string) {
  if (!focus) return false;
  const title = lesson.title.toLowerCase();
  const subject = lesson.subject.toLowerCase();
  const id = lesson.id.toLowerCase();
  if (title.includes(focus) || subject.includes(focus) || id.includes(focus)) return true;
  const stem = focus.replace(/s$/, "");
  return stem.length >= 4 && (title.includes(stem) || subject.includes(stem) || id.includes(stem));
}

export function pickPlan(
  child: {
    name: string;
    age: number;
    grade: string;
    approach: string;
    learningStyle: string;
  },
  lessons: PlanLesson[],
  focusNote: string,
): PlanDraft {
  const childGrade = gradeNumber(child.grade, child.age);
  const focus = focusNote.trim().toLowerCase();
  const ranked = lessons
    .map((lesson) => {
      const lessonGrade = gradeNumber(lesson.grade, child.age);
      let score = 8 - Math.abs(lessonGrade - childGrade) * 2;
      if (lesson.approaches.includes(child.approach)) score += 4;
      if (
        child.approach === "ap-ib" &&
        ["History", "Science", "Writing", "Citizenship"].includes(lesson.subject)
      ) {
        score += 2;
      }
      if (
        /hands|build|short|beside/i.test(child.learningStyle) &&
        ["Mathematics", "Science", "Reading"].includes(lesson.subject)
      ) {
        score += 1;
      }
      if (
        /read|discuss|quiet/i.test(child.learningStyle) &&
        ["History", "Writing", "Citizenship", "Grammar"].includes(lesson.subject)
      ) {
        score += 1;
      }
      if (focusMatch(lesson, focus)) score += 6;
      return { lesson, score };
    })
    .sort((a, b) => b.score - a.score || a.lesson.id.localeCompare(b.lesson.id));

  const chosen = ranked.slice(0, 3);
  const first = child.name.split(" ")[0] || "Your child";
  const days = chosen.map((entry, index) => ({
    lessonId: entry.lesson.id,
    dayIndex: DAY_SLOTS[index] ?? index,
    why: whyLine(first, entry.lesson, childGrade, child.approach),
  }));

  return {
    note: `${first} does better with a short week than a full one. These sample lessons sit near ${child.grade || "this age"} and lean ${approachLabel(child.approach).toLowerCase()}. Move anything that does not fit the house. You still decide what gets taught.`,
    days,
  };
}

function whyLine(
  name: string,
  lesson: PlanLesson,
  childGrade: number,
  approach: string,
): string {
  const lessonGrade = gradeNumber(lesson.grade, childGrade + 5);
  const gap = lessonGrade - childGrade;
  const fit =
    gap === 0
      ? "right at this grade"
      : gap > 0
        ? "a small step up"
        : "a step back, on purpose";
  const approachBit = lesson.approaches.includes(approach)
    ? ` It matches the ${approachLabel(approach).toLowerCase()} lean.`
    : " It is here because the sample shelf is still small.";
  return `${name} can use “${lesson.title}” (${fit}).${approachBit}`;
}
