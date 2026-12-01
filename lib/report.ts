import type { ReportInput } from "@/lib/pdf";
import { approachLabel, progressLabel } from "@/lib/labels";
import {
  getLesson,
  listAttendance,
  listPortfolio,
  listProgress,
  listReading,
  listSubjectLogs,
} from "@/lib/queries";
import type { Child, Family } from "@/lib/types";
import { chicagoISO, formatLong } from "@/lib/time";

export function buildReportInput(family: Family, child: Child): ReportInput {
  const attendance = listAttendance(child.id);
  const logs = listSubjectLogs(child.id);
  const progress = new Map(listProgress(child.id).map((row) => [row.subject, row.status]));
  const minutes = new Map<string, number>();
  for (const log of logs) minutes.set(log.subject, (minutes.get(log.subject) ?? 0) + log.minutes);
  const subjects = [...minutes.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([subject, total]) => ({
      subject,
      minutes: total,
      status: progress.get(subject) ? progressLabel(progress.get(subject) as string) : "Not marked yet",
    }));
  for (const [subject, status] of progress) {
    if (!minutes.has(subject)) {
      subjects.push({ subject, minutes: 0, status: progressLabel(status) });
    }
  }
  const seen = new Set<string>();
  const lessons = logs.flatMap((log) => {
    if (!log.lesson_id || seen.has(log.lesson_id)) return [];
    seen.add(log.lesson_id);
    const lesson = getLesson(log.lesson_id);
    return [{ title: lesson?.title ?? log.note, day: formatLong(log.day), minutes: lesson?.minutes ?? log.minutes }];
  });
  return {
    parentName: family.parentName,
    city: family.city,
    childName: child.name,
    age: child.age,
    grade: child.grade,
    approach: approachLabel(child.approach),
    generatedOn: formatLong(chicagoISO()),
    attendancePresent: attendance.filter((day) => day.present).length,
    attendanceDays: attendance.length,
    attendanceNotes: attendance.filter((day) => day.note).map((day) => `${formatLong(day.day)}: ${day.note}`),
    subjects,
    lessons,
    portfolio: listPortfolio(child.id).map((item) => ({ title: item.title, kind: item.kind })),
    reading: listReading(child.id).map((book) => ({
      title: book.title,
      author: book.author,
      status: book.status === "finished" ? "Finished" : book.status === "read-aloud" ? "Read aloud" : "Reading now",
    })),
  };
}
