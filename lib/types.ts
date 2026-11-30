export type Family = {
  id: string;
  email: string;
  parentName: string;
  city: string;
  createdAt: string;
  ownerSub: string;
};

export type Child = {
  id: string;
  familyId: string;
  name: string;
  age: number;
  grade: string;
  learningStyle: string;
  approach: string;
  createdAt: string;
};

export type LessonRecord = {
  id: string;
  title: string;
  subject: string;
  recordSubjects: string[];
  grade: string;
  minutes: number;
  approaches: string[];
  ageBand: string;
  objectives: string[];
  videoId: string;
  videoTitle: string;
  videoCredit: string;
  worksheet: string[];
  parentNote: string;
  quiz: { prompt: string; choices: string[]; answer: number }[];
  wisdomTitle: string;
  wisdomBody: string;
  wisdomVerse: string;
};

export type PlanItem = {
  id: string;
  childId: string;
  lessonId: string;
  weekStart: string;
  dayIndex: number;
  status: string;
  sort: number;
  note: string;
  title: string;
  subject: string;
  minutes: number;
  grade: string;
};

export type PortfolioItem = {
  id: string;
  childId: string;
  createdAt: string;
  kind: string;
  title: string;
  body: string;
  fileName: string | null;
  contentType: string | null;
};
