import { RECORD_SUBJECTS, approachLabel } from "@/lib/labels";
import {
  listAttendance,
  listChildren,
  listCircles,
  listPortfolio,
  listReading,
  listSubjectLogs,
  weekPlan,
} from "@/lib/queries";
import type { Family } from "@/lib/types";
import { chicagoISO, focusWeekStart, weekdayIndex } from "@/lib/time";

export type ChildFacts = {
  first: string;
  name: string;
  age: number;
  grade: string;
  approach: string;
  learningStyle: string;
  planned: number;
  taught: number;
  open: { title: string; subject: string; day: number; lessonId: string }[];
  presentDays: number;
  recordedDays: number;
  minutesBySubject: Record<string, number>;
  thinSubjects: string[];
  portfolio: number;
  reading: { title: string; status: string }[];
};

export type HouseFacts = {
  parentName: string;
  first: string;
  city: string;
  today: number;
  children: ChildFacts[];
  circles: number;
};

export function houseFacts(family: Family): HouseFacts {
  const week = focusWeekStart();
  const children = listChildren(family.id).map((child) => {
    const plan = weekPlan(child.id, week);
    const attendance = listAttendance(child.id);
    const logs = listSubjectLogs(child.id);
    const minutesBySubject: Record<string, number> = {};
    for (const log of logs) minutesBySubject[log.subject] = (minutesBySubject[log.subject] ?? 0) + log.minutes;
    return {
      first: child.name.split(" ")[0] || child.name,
      name: child.name,
      age: child.age,
      grade: child.grade,
      approach: approachLabel(child.approach),
      learningStyle: child.learningStyle,
      planned: plan.length,
      taught: plan.filter((item) => item.status === "done").length,
      open: plan
        .filter((item) => item.status !== "done")
        .map((item) => ({ title: item.title, subject: item.subject, day: item.dayIndex, lessonId: item.lessonId })),
      presentDays: attendance.filter((day) => day.present).length,
      recordedDays: attendance.length,
      minutesBySubject,
      thinSubjects: RECORD_SUBJECTS.filter((subject) => (minutesBySubject[subject] ?? 0) < 30),
      portfolio: listPortfolio(child.id).length,
      reading: listReading(child.id).map((entry) => ({ title: entry.title, status: entry.status })),
    };
  });
  return {
    parentName: family.parentName,
    first: family.parentName.split(" ")[0] || "Friend",
    city: family.city,
    today: weekdayIndex(chicagoISO()),
    children,
    circles: listCircles(family.id).length,
  };
}
