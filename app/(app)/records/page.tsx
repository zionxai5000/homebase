import Link from "next/link";
import { PortfolioForm } from "@/components/simple-forms";
import { PageHeader, SampleNote } from "@/components/bits";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { setProgress, toggleAttendance } from "@/app/actions";
import { requireFamily } from "@/lib/auth";
import { EXTRA_SUBJECTS, RECORD_SUBJECTS, progressLabel } from "@/lib/labels";
import {
  getChild,
  listAttendance,
  listChildren,
  listPortfolio,
  listProgress,
  listSubjectLogs,
} from "@/lib/queries";
import { formatShort } from "@/lib/time";
import { cn } from "@/lib/utils";
import { STATIC_SITE } from "@/lib/static-site";
import { PdfButton, UploadImage } from "@/components/static-slots";

export const metadata = { title: "Records" };

export default async function RecordsPage({
  searchParams,
}: {
  searchParams: Promise<{ child?: string }>;
}) {
  const family = await requireFamily();
  const query = await searchParams;
  const children = listChildren(family.id);
  const child = children.find((item) => item.id === query.child) ?? children[0];
  if (!child) {
    return (
      <>
        <PageHeader title="Records start when a child is here." lede="Add a profile first. Children do not sign themselves up." />
        <Link href="/onboarding" className={cn(buttonVariants())}>Add a child</Link>
      </>
    );
  }
  const owned = getChild(family.id, child.id);
  if (!owned) return null;
  const attendance = listAttendance(child.id);
  const logs = listSubjectLogs(child.id);
  const progress = new Map(listProgress(child.id).map((row) => [row.subject, row.status]));
  const minutes = new Map<string, number>();
  for (const log of logs) minutes.set(log.subject, (minutes.get(log.subject) ?? 0) + log.minutes);
  const subjects = [...new Set<string>([...RECORD_SUBJECTS, ...EXTRA_SUBJECTS, ...logs.map((log) => log.subject)])];
  const portfolio = listPortfolio(child.id);
  const present = attendance.filter((day) => day.present).length;
  return (
    <>
      <PageHeader
        eyebrow="Texas homeschool record"
        title={`Records for ${child.name}`}
        lede="A parent copy of attendance, subjects, and work. Texas families are not asked to file these pages with the state. This is not legal advice."
      />
      <SampleNote>
        The five areas named in the Leeper decision are reading, spelling, grammar, mathematics, and good citizenship. Science, history, and writing are kept here too.
      </SampleNote>
      <div className="mt-4 flex flex-wrap gap-2">
        {children.map((item) => (
          <Link
            key={item.id}
            href={`/records?child=${item.id}`}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-semibold",
              item.id === child.id ? "bg-[#0C7C37] text-white" : "bg-white ring-1 ring-[#e6dccb]",
            )}
          >
            {item.name.split(" ")[0]}
          </Link>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        {STATIC_SITE ? (
          <PdfButton childId={child.id} />
        ) : (
          <a className={cn(buttonVariants())} href={`/api/records/${child.id}`}>
            Download PDF
          </a>
        )}
        <Link className={cn(buttonVariants({ variant: "outline" }))} href={`/records/print?child=${child.id}`}>
          Printable page
        </Link>
      </div>
      <section className="mt-8">
        <h2 className="font-heading text-2xl">Attendance</h2>
        <p className="text-sm text-[#3E5246]">
          {present} of {attendance.length} recorded school days marked present. Tap a day to change it.
        </p>
        {attendance.length === 0 ? (
          <p className="mt-3 text-[#3E5246]">No days yet. Teaching a lesson on a weekday marks that day present.</p>
        ) : (
          <div className="mt-3 flex flex-wrap gap-2">
            {attendance.map((day) => (
              <form key={day.id} action={toggleAttendance}>
                <input type="hidden" name="childId" value={child.id} />
                <input type="hidden" name="day" value={day.day} />
                <input type="hidden" name="present" value={day.present ? "0" : "1"} />
                <input type="hidden" name="note" value={day.note} />
                <button
                  type="submit"
                  className={cn(
                    "min-h-11 rounded-xl px-3 py-2 text-sm font-semibold",
                    day.present ? "bg-[#0C7C37] text-white" : "bg-white text-[#9d2f22] ring-1 ring-[#e6dccb]",
                  )}
                >
                  {formatShort(day.day)}
                  <span className="block text-xs font-normal">{day.present ? "Present" : "Out"}</span>
                </button>
              </form>
            ))}
          </div>
        )}
        <ul className="mt-3 grid gap-1 text-sm text-[#3E5246]">
          {attendance.filter((day) => day.note).map((day) => (
            <li key={`${day.id}-note`}>
              {formatShort(day.day)}: {day.note}
            </li>
          ))}
        </ul>
      </section>
      <section className="mt-8">
        <h2 className="font-heading text-2xl">Subjects covered</h2>
        <div className="mt-3 grid gap-3">
          {subjects.map((subject) => {
            const total = minutes.get(subject) ?? 0;
            const status = progress.get(subject) ?? "";
            const width = Math.min(100, total);
            return (
              <article key={subject} className="rounded-2xl bg-white p-4 ring-1 ring-[#e6dccb]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-semibold">{subject}</h3>
                  <Badge variant="outline">{total} min logged</Badge>
                </div>
                <div className="mt-2 h-2 rounded-full bg-[#f3ebdd]">
                  <div className="h-2 rounded-full bg-[#0C7C37]" style={{ width: `${width}%` }} />
                </div>
                <form action={setProgress} className="mt-3 flex flex-wrap items-center gap-2">
                  <input type="hidden" name="childId" value={child.id} />
                  <input type="hidden" name="subject" value={subject} />
                  <label className="text-sm" htmlFor={`status-${subject}`}>
                    Your read
                  </label>
                  <select
                    id={`status-${subject}`}
                    name="status"
                    defaultValue={status || "steady"}
                    className="h-11 rounded-lg border border-[#e6dccb] bg-white px-3"
                  >
                    <option value="steady">Steady</option>
                    <option value="another-look">Needs another look</option>
                    <option value="ready">Ready to move on</option>
                  </select>
                  <button type="submit" className="h-11 rounded-lg bg-[#fff4d6] px-3 text-sm font-semibold">
                    Save {status ? `(${progressLabel(status)})` : ""}
                  </button>
                </form>
              </article>
            );
          })}
        </div>
      </section>
      <section className="mt-8 grid gap-5 lg:grid-cols-2">
        <div>
          <h2 className="font-heading text-2xl">Portfolio</h2>
          <p className="text-sm text-[#3E5246]">Photos and notes of work. Sample pieces are labeled. Nothing is shared.</p>
          <ul className="mt-3 grid gap-3">
            {portfolio.length === 0 ? <li className="text-[#3E5246]">No pieces yet.</li> : null}
            {portfolio.map((item) => (
              <li key={item.id} className="rounded-2xl bg-white p-4 ring-1 ring-[#e6dccb]">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#3E5246]">{item.kind}</p>
                <h3 className="font-heading text-xl">{item.title}</h3>
                <p className="text-sm">{item.body}</p>
                {item.fileName && STATIC_SITE ? (
                  <UploadImage
                    fileName={item.fileName}
                    alt={item.title}
                    className="mt-3 max-h-64 w-full rounded-xl object-contain bg-[#fbf6ee]"
                  />
                ) : item.fileName ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={`/api/portfolio/${item.id}`}
                    alt={item.title}
                    className="mt-3 max-h-64 w-full rounded-xl object-contain bg-[#fbf6ee]"
                  />
                ) : null}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-3xl bg-white p-5 ring-1 ring-[#e6dccb]">
          <h2 className="font-heading text-2xl">Add work</h2>
          <div className="mt-3">
            <PortfolioForm childId={child.id} />
          </div>
        </div>
      </section>
    </>
  );
}
