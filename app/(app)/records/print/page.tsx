import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/print-button";
import { requireFamily } from "@/lib/auth";
import { buildReportInput } from "@/lib/report";
import { getChild, listChildren } from "@/lib/queries";
import { STATIC_SITE } from "@/lib/static-site";

export const metadata = { title: "Printable report" };

export default async function PrintReportPage({
  searchParams,
}: {
  searchParams: Promise<{ child?: string }>;
}) {
  const family = await requireFamily();
  // The static preview has no query string at build time.
  const query: Awaited<typeof searchParams> = STATIC_SITE ? {} : await searchParams;
  const children = listChildren(family.id);
  const child = children.find((item) => item.id === query.child) ?? children[0];
  if (!child || !getChild(family.id, child.id)) notFound();
  const report = buildReportInput(family, child);
  return (
    <article className="mx-auto max-w-3xl">
      <div className="no-print mb-4 flex flex-wrap gap-3 text-sm">
        <PrintButton />
        <Link href={`/records?child=${child.id}`} className="rounded-full bg-white px-4 py-2 font-semibold ring-1 ring-[#e6dccb]">
          Back to records
        </Link>
      </div>
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0C7C37]">HomeBase · prototype</p>
      <h1 className="font-heading text-4xl">Progress report</h1>
      <p className="mt-1 text-sm">{report.demo ? "Sample family. Not a state record." : "Parent copy. Not a state record."}</p>
      <p className="mt-4 text-lg font-semibold">
        {report.childName}, age {report.age}, {report.grade}
      </p>
      <p>
        {report.parentName} · {report.city} · {report.approach}
      </p>
      <p className="text-sm text-[#3E5246]">Prepared {report.generatedOn}</p>
      <h2 className="mt-6 font-heading text-2xl">Attendance</h2>
      <p>
        {report.attendancePresent} of {report.attendanceDays} recorded school days present.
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
        {report.lessons.map((lesson) => (
          <li key={lesson.title}>
            {lesson.day}: {lesson.title} ({lesson.minutes} min)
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
        This is a parent’s own record. It is not filed with TEA from this app. A bona fide Texas homeschool keeps a written curriculum that includes reading, spelling, grammar, mathematics, and good citizenship. This page is not legal advice, not a transcript, and not an accreditation document.
      </p>
    </article>
  );
}
