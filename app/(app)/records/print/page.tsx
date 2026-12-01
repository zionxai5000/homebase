import Link from "next/link";
import { notFound } from "next/navigation";
import { BrandLogo } from "@/components/bits";
import { PrintButton } from "@/components/print-button";
import { requireFamily } from "@/lib/auth";
import { buildReportInput } from "@/lib/report";
import { getChild, listChildren } from "@/lib/queries";

export const metadata = { title: "Printable record" };

export default async function PrintReportPage({
  searchParams,
}: {
  searchParams: Promise<{ child?: string }>;
}) {
  const family = await requireFamily();
  const query = await searchParams;
  const children = listChildren(family.id);
  const child = children.find((item) => item.id === query.child) ?? children[0];
  if (!child || !getChild(family.id, child.id)) notFound();
  const report = buildReportInput(family, child);
  return (
    <article className="mx-auto max-w-3xl">
      <div className="no-print mb-4 flex flex-wrap gap-3 text-sm">
        <PrintButton label="Print this record" />
        <Link href={`/records?child=${child.id}`} className="rounded-full bg-white px-4 py-2 font-semibold ring-1 ring-[#e6dccb]">
          Back to records
        </Link>
      </div>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0C7C37]">Texas home school record</p>
          <h1 className="font-heading text-4xl">Homeschool record</h1>
        </div>
        <BrandLogo className="h-16 w-auto" />
      </div>
      <p className="mt-4 text-lg font-semibold">
        {report.childName}, age {report.age}, {report.grade}
      </p>
      <p>
        {report.parentName} · {report.city} · {report.approach}
      </p>
      <p className="text-sm text-[#3E5246]">Prepared {report.generatedOn}</p>
      <h2 className="mt-6 font-heading text-2xl">Attendance</h2>
      <p>
        {report.attendancePresent} of {report.attendanceDays} recorded school {report.attendanceDays === 1 ? "day" : "days"} present.
      </p>
      {report.attendanceNotes.map((note) => (
        <p key={note} className="text-sm">
          {note}
        </p>
      ))}
      <h2 className="mt-6 font-heading text-2xl">Subjects</h2>
      <ul>
        {report.subjects.map((subject) => (
          <li key={subject.subject}>
            {subject.subject}: {subject.minutes} minutes. {subject.status}
          </li>
        ))}
      </ul>
      <h2 className="mt-6 font-heading text-2xl">Lessons logged</h2>
      <ul>
        {report.lessons.length === 0 ? <li>No lessons marked taught yet.</li> : null}
        {report.lessons.map((lesson) => (
          <li key={lesson.title}>
            {lesson.day}: {lesson.title} ({lesson.minutes} min)
          </li>
        ))}
      </ul>
      <h2 className="mt-6 font-heading text-2xl">Reading list</h2>
      <ul>
        {report.reading.length === 0 ? <li>No books recorded yet.</li> : null}
        {report.reading.map((book) => (
          <li key={`${book.title}-${book.status}`}>
            {book.title}
            {book.author ? `, ${book.author}` : ""} ({book.status})
          </li>
        ))}
      </ul>
      <h2 className="mt-6 font-heading text-2xl">Portfolio</h2>
      <ul>
        {report.portfolio.map((item) => (
          <li key={item.title}>
            {item.kind}: {item.title}
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm leading-relaxed">
        Kept by the parent as the record of a Texas home school: a written curriculum in reading, spelling, grammar, mathematics, and good citizenship, with attendance and samples of work.
      </p>
    </article>
  );
}
