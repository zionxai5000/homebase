import { all, one } from "@/lib/db";
import type { Child, Family, LessonRecord, PlanItem, PortfolioItem } from "@/lib/types";
import { addDays, chicagoISO, focusWeekStart, formatLong, weekdayIndex } from "@/lib/time";

type FamilyRow = {
  id: string;
  email: string;
  parent_name: string;
  city: string;
  created_at: string;
  owner_sub: string;
};

type ChildRow = {
  id: string;
  family_id: string;
  name: string;
  age: number;
  grade: string;
  learning_style: string;
  approach: string;
  created_at: string;
};

function mapFamily(row: FamilyRow): Family {
  return {
    id: row.id,
    email: row.email,
    parentName: row.parent_name,
    city: row.city,
    createdAt: row.created_at,
    ownerSub: row.owner_sub,
  };
}

function mapChild(row: ChildRow): Child {
  return {
    id: row.id,
    familyId: row.family_id,
    name: row.name,
    age: row.age,
    grade: row.grade,
    learningStyle: row.learning_style,
    approach: row.approach,
    createdAt: row.created_at,
  };
}

export function familyByOwner(ownerSub: string): Family | undefined {
  const row = one<FamilyRow>("SELECT * FROM families WHERE owner_sub = ?", ownerSub);
  return row ? mapFamily(row) : undefined;
}

export function familyById(id: string): Family | undefined {
  const row = one<FamilyRow>("SELECT * FROM families WHERE id = ?", id);
  return row ? mapFamily(row) : undefined;
}

export function familyForToken(token: string): Family | undefined {
  const row = one<FamilyRow>(
    `SELECT f.* FROM families f JOIN sessions s ON s.family_id = f.id WHERE s.token = ?`,
    token,
  );
  return row ? mapFamily(row) : undefined;
}

export function listChildren(familyId: string): Child[] {
  return all<ChildRow>(
    "SELECT * FROM children WHERE family_id = ? ORDER BY age, name",
    familyId,
  ).map(mapChild);
}

export function getChild(familyId: string, childId: string): Child | undefined {
  const row = one<ChildRow>("SELECT * FROM children WHERE id = ? AND family_id = ?", childId, familyId);
  return row ? mapChild(row) : undefined;
}

type LessonRow = {
  id: string;
  title: string;
  subject: string;
  record_subjects: string;
  grade: string;
  minutes: number;
  approaches: string;
  age_band: string;
  objectives: string;
  video_id: string;
  video_title: string;
  video_credit: string;
  worksheet: string;
  parent_note: string;
  quiz: string;
  wisdom_title: string;
  wisdom_body: string;
  wisdom_verse: string;
};

function mapLesson(row: LessonRow): LessonRecord {
  return {
    id: row.id,
    title: row.title,
    subject: row.subject,
    recordSubjects: JSON.parse(row.record_subjects) as string[],
    grade: row.grade,
    minutes: row.minutes,
    approaches: JSON.parse(row.approaches) as string[],
    ageBand: row.age_band,
    objectives: JSON.parse(row.objectives) as string[],
    videoId: row.video_id,
    videoTitle: row.video_title,
    videoCredit: row.video_credit,
    worksheet: JSON.parse(row.worksheet) as string[],
    parentNote: row.parent_note,
    quiz: JSON.parse(row.quiz) as LessonRecord["quiz"],
    wisdomTitle: row.wisdom_title,
    wisdomBody: row.wisdom_body,
    wisdomVerse: row.wisdom_verse,
  };
}

export function listLessons(): LessonRecord[] {
  return all<LessonRow>("SELECT * FROM lessons ORDER BY grade, id").map(mapLesson);
}

export function getLesson(id: string): LessonRecord | undefined {
  const row = one<LessonRow>("SELECT * FROM lessons WHERE id = ?", id);
  return row ? mapLesson(row) : undefined;
}

type PlanRow = {
  id: string;
  child_id: string;
  lesson_id: string;
  week_start: string;
  day_index: number;
  status: string;
  sort: number;
  note: string;
  title: string;
  subject: string;
  minutes: number;
  grade: string;
};

function mapPlan(row: PlanRow): PlanItem {
  return {
    id: row.id,
    childId: row.child_id,
    lessonId: row.lesson_id,
    weekStart: row.week_start,
    dayIndex: row.day_index,
    status: row.status,
    sort: row.sort,
    note: row.note,
    title: row.title,
    subject: row.subject,
    minutes: row.minutes,
    grade: row.grade,
  };
}

const PLAN_SQL = `
SELECT p.id, p.child_id, p.lesson_id, p.week_start, p.day_index, p.status, p.sort, p.note,
       l.title, l.subject, l.minutes, l.grade
FROM plan_items p
JOIN lessons l ON l.id = p.lesson_id
WHERE p.child_id = ? AND p.week_start = ?
ORDER BY p.day_index, p.sort
`;

export function weekPlan(childId: string, weekStart: string): PlanItem[] {
  return all<PlanRow>(PLAN_SQL, childId, weekStart).map(mapPlan);
}

export type HouseChild = {
  child: Child;
  toneIndex: number;
  upcoming: PlanItem[];
  due: PlanItem[];
  week: PlanItem[];
  nextLabel: string;
};

export function getHouse(familyId: string) {
  const today = chicagoISO();
  const focus = focusWeekStart(today);
  const previous = addDays(focus, -7);
  const weekend = [0, 6].includes(weekdayIndex(today));
  const dayIndex = weekend ? 0 : weekdayIndex(today) - 1;
  const children = listChildren(familyId);
  const cards: HouseChild[] = children.map((child, toneIndex) => {
    const week = weekPlan(child.id, focus);
    const due = weekPlan(child.id, previous).filter((item) => item.status !== "done");
    const upcoming = week.filter((item) => item.dayIndex === dayIndex);
    const next = week.find((item) => item.dayIndex >= dayIndex && item.status !== "done") ?? week[0];
    return {
      child,
      toneIndex,
      upcoming,
      due,
      week,
      nextLabel: next ? `${["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"][next.dayIndex]} · ${next.title}` : "Nothing on the plan yet",
    };
  });
  return {
    today,
    todayLabel: formatLong(today),
    focus,
    focusLabel: formatLong(focus),
    weekend,
    dayIndex,
    dayName: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"][dayIndex],
    cards,
  };
}

export function listAttendance(childId: string) {
  return all<{ id: string; day: string; present: number; note: string }>(
    "SELECT id, day, present, note FROM attendance WHERE child_id = ? ORDER BY day",
    childId,
  );
}

export function listSubjectLogs(childId: string) {
  return all<{ id: string; day: string; subject: string; minutes: number; note: string; lesson_id: string | null }>(
    "SELECT id, day, subject, minutes, note, lesson_id FROM subject_logs WHERE child_id = ? ORDER BY day, subject",
    childId,
  );
}

export function listProgress(childId: string) {
  return all<{ subject: string; status: string }>(
    "SELECT subject, status FROM subject_progress WHERE child_id = ? ORDER BY subject",
    childId,
  );
}

export function listPortfolio(childId: string): PortfolioItem[] {
  return all<{
    id: string;
    child_id: string;
    created_at: string;
    kind: string;
    title: string;
    body: string;
    file_name: string | null;
    content_type: string | null;
  }>(
    "SELECT * FROM portfolio WHERE child_id = ? ORDER BY created_at DESC",
    childId,
  ).map((row) => ({
    id: row.id,
    childId: row.child_id,
    createdAt: row.created_at,
    kind: row.kind,
    title: row.title,
    body: row.body,
    fileName: row.file_name,
    contentType: row.content_type,
  }));
}

export function getPortfolio(familyId: string, portfolioId: string) {
  return one<{
    id: string;
    child_id: string;
    title: string;
    file_name: string | null;
    content_type: string | null;
    family_id: string;
  }>(
    `SELECT p.id, p.child_id, p.title, p.file_name, p.content_type, c.family_id
     FROM portfolio p JOIN children c ON c.id = p.child_id
     WHERE p.id = ? AND c.family_id = ?`,
    portfolioId,
    familyId,
  );
}

export type PodRecord = {
  id: string;
  name: string;
  neighborhood: string;
  city: string;
  ages: string;
  days: string;
  meeting: string;
  sizeLabel: string;
  openSpots: number;
  approach: string;
  about: string;
  hostNote: string;
};

export function listPods(): PodRecord[] {
  return all<{
    id: string;
    name: string;
    neighborhood: string;
    city: string;
    ages: string;
    days: string;
    meeting: string;
    size_label: string;
    open_spots: number;
    approach: string;
    about: string;
    host_note: string;
  }>("SELECT * FROM pods ORDER BY open_spots DESC, name").map((row) => ({
    id: row.id,
    name: row.name,
    neighborhood: row.neighborhood,
    city: row.city,
    ages: row.ages,
    days: row.days,
    meeting: row.meeting,
    sizeLabel: row.size_label,
    openSpots: row.open_spots,
    approach: row.approach,
    about: row.about,
    hostNote: row.host_note,
  }));
}

export function getPod(id: string): PodRecord | undefined {
  return listPods().find((pod) => pod.id === id);
}

export function listPodRequests(familyId: string, podId: string) {
  return all<{ id: string; note: string; created_at: string }>(
    "SELECT id, note, created_at FROM pod_requests WHERE family_id = ? AND pod_id = ? ORDER BY created_at DESC",
    familyId,
    podId,
  );
}

export function devotionFor(weekday: number) {
  return one<{
    weekday: number;
    title: string;
    reference: string;
    verse: string;
    body: string;
    lesson_ids: string;
  }>("SELECT * FROM devotions WHERE weekday = ?", weekday);
}

export function listDevotions() {
  return all<{
    weekday: number;
    title: string;
    reference: string;
    verse: string;
    body: string;
    lesson_ids: string;
  }>("SELECT * FROM devotions ORDER BY weekday");
}

export function listCoachMessages(familyId: string) {
  return all<{ id: string; role: string; body: string; created_at: string }>(
    "SELECT id, role, body, created_at FROM coach_messages WHERE family_id = ? ORDER BY created_at",
    familyId,
  );
}

export function latestQuiz(childId: string, lessonId: string) {
  return one<{ score: number; total: number; created_at: string }>(
    "SELECT score, total, created_at FROM quiz_attempts WHERE child_id = ? AND lesson_id = ? ORDER BY created_at DESC LIMIT 1",
    childId,
    lessonId,
  );
}

export function openLessonTitles(familyId: string): string[] {
  const house = getHouse(familyId);
  const titles = new Set<string>();
  for (const card of house.cards) {
    for (const item of card.due) titles.add(`${card.child.name.split(" ")[0]}: ${item.title}`);
    for (const item of card.week.filter((entry) => entry.status !== "done")) {
      titles.add(`${card.child.name.split(" ")[0]}: ${item.title}`);
    }
  }
  return [...titles];
}

export type ReadingEntry = {
  id: string;
  childId: string;
  title: string;
  author: string;
  status: string;
  note: string;
  createdAt: string;
};

export function listReading(childId: string): ReadingEntry[] {
  return all<{ id: string; child_id: string; title: string; author: string; status: string; note: string; created_at: string }>(
    "SELECT * FROM reading_log WHERE child_id = ? ORDER BY created_at DESC, id",
    childId,
  ).map((row) => ({
    id: row.id,
    childId: row.child_id,
    title: row.title,
    author: row.author,
    status: row.status,
    note: row.note,
    createdAt: row.created_at,
  }));
}

export type Circle = {
  id: string;
  familyId: string;
  role: "host" | "member";
  name: string;
  area: string;
  ages: string;
  days: string;
  meeting: string;
  capacity: number;
  approach: string;
  about: string;
  hostName: string;
  contact: string;
  createdAt: string;
};

type CircleRow = {
  id: string;
  family_id: string;
  role: string;
  name: string;
  area: string;
  ages: string;
  days: string;
  meeting: string;
  capacity: number;
  approach: string;
  about: string;
  host_name: string;
  contact: string;
  created_at: string;
};

function toCircle(row: CircleRow): Circle {
  return {
    id: row.id,
    familyId: row.family_id,
    role: row.role === "member" ? "member" : "host",
    name: row.name,
    area: row.area,
    ages: row.ages,
    days: row.days,
    meeting: row.meeting,
    capacity: Number(row.capacity),
    approach: row.approach,
    about: row.about,
    hostName: row.host_name,
    contact: row.contact,
    createdAt: row.created_at,
  };
}

export function listCircles(familyId: string): Circle[] {
  return all<CircleRow>("SELECT * FROM pod_circles WHERE family_id = ? ORDER BY created_at DESC", familyId).map(toCircle);
}

export function getCircle(familyId: string, id: string): Circle | undefined {
  const row = one<CircleRow>("SELECT * FROM pod_circles WHERE family_id = ? AND id = ?", familyId, id);
  return row ? toCircle(row) : undefined;
}

export function listCircleMembers(circleId: string) {
  return all<{ id: string; family_name: string; children: string; note: string; created_at: string }>(
    "SELECT * FROM pod_circle_members WHERE circle_id = ? ORDER BY created_at",
    circleId,
  ).map((row) => ({ id: row.id, familyName: row.family_name, children: row.children, note: row.note, createdAt: row.created_at }));
}

export function listKitInterest() {
  return all<{ id: string; kit: string; email: string; created_at: string }>("SELECT * FROM kit_interest ORDER BY created_at DESC");
}
