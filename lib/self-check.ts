import { LESSONS } from "@/lib/catalog";
import { pickPlan } from "@/lib/plan";

const shelf = LESSONS.map((lesson) => ({
  id: lesson.id,
  title: lesson.title,
  grade: lesson.grade,
  approaches: lesson.approaches,
  subject: lesson.subject,
}));

export function selfCheck(): string[] {
  const errors: string[] = [];
  const kinder = pickPlan(
    {
      name: "Ruth Hale",
      age: 6,
      grade: "Kindergarten",
      approach: "montessori",
      learningStyle: "Songs, hands, and short bursts",
    },
    shelf,
    "",
  );
  if (kinder.days.length < 2) errors.push("Kindergarten plan is too short.");
  const kinderIds = kinder.days.map((day) => day.lessonId);
  if (!kinderIds.some((id) => id.startsWith("READ-K") || id.startsWith("MATH-G2"))) {
    errors.push("Kindergarten plan missed the early lessons.");
  }
  if (kinderIds.includes("HIST-G6-U1-L02")) errors.push("Kindergarten plan included grade 6 history.");

  const fractions = pickPlan(
    {
      name: "Caleb Hale",
      age: 9,
      grade: "Grade 3",
      approach: "project",
      learningStyle: "Builds something, then explains it",
    },
    shelf,
    "fractions",
  );
  if (!fractions.days.some((day) => day.lessonId === "MATH-G3-U2-L04")) {
    errors.push("Fractions focus did not include the grade 3 fractions lesson.");
  }

  const classical = pickPlan(
    {
      name: "Miriam Hale",
      age: 13,
      grade: "Grade 7",
      approach: "classical",
      learningStyle: "Reads slowly and likes a discussion",
    },
    shelf,
    "",
  );
  if (classical.days.some((day) => day.lessonId === "READ-K-U1-L03")) {
    errors.push("Grade 7 plan included the kindergarten letter lesson.");
  }
  if (classical.days.some((day) => day.dayIndex < 0 || day.dayIndex > 4)) {
    errors.push("Plan day is outside Monday–Friday.");
  }
  const ids = new Set(LESSONS.map((lesson) => lesson.id));
  if (ids.size !== LESSONS.length) errors.push("Two lessons share an id.");
  if (ids.size < 40) errors.push("Expected the full shelf of lessons.");
  for (const lesson of LESSONS) {
    if (lesson.quiz.some((question) => question.answer < 0 || question.answer >= question.choices.length)) {
      errors.push(`Quiz answer out of range in ${lesson.id}.`);
    }
  }
  return errors;
}
