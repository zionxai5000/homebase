import Link from "next/link";
import { PortfolioForm, ReadingForm } from "@/components/simple-forms";
import { PageHeader } from "@/components/bits";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { addSubjectLog, setProgress, setReadingStatus, toggleAttendance } from "@/app/actions";
import { requireFamily } from "@/lib/auth";
import { EXTRA_SUBJECTS, RECORD_SUBJECTS, progressLabel } from "@/lib/labels";
import {
  getChild,
  listAttendance,
  listChildren,
  listPortfolio,
  listProgress,
  listReading,
  listSubjectLogs,
} from "@/lib/queries";
import { chicagoISO, formatShort } from "@/lib/time";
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
  const reading = listReading(child.id);
  const today = chicagoISO();
  const statusLabel: Record<string, string> = { reading: "Reading now", finished: "Finished", "read-aloud": "Read aloud" };
  return (
    <>
      <PageHeader
        eyebrow="Texas homeschool record"
        title={`Records for ${child.name}`}
        lede="Attendance, the five Texas subjects, a reading list, and a portfolio, kept as you teach. Print it or download the PDF any time."
      />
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
          {present} of {attendance.length} recorded school {attendance.length === 1 ? "day" : "days"} marked present. Tap a day to change it.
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
        <form action={toggleAttendance} className="mt-4 flex flex-wrap items-end gap-2">
          <input type="hidden" name="childId" value={child.id} />
          <input type="hidden" name="present" value="1" />
          <label className="grid gap-1 text-sm">
            <span className="font-semibold">School day</span>
            <input type="date" name="day" defaultValue={today} max={today} className="h-11 rounded-lg border border-[#e6dccb] bg-white px-3" />
          </label>
          <label className="grid gap-1 text-sm">
            <span className="font-semibold">Note</span>
            <input name="note" placeholder="Field trip, co-op day…" className="h-11 rounded-lg border border-[#e6dccb] bg-white px-3" />
          </label>
          <button type="submit" className="h-11 rounded-lg bg-[#0C7C37] px-4 text-sm font-semibold text-white">Mark present</button>
        </form>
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
        <p className="text-sm text-[#3E5246]">Lessons log their minutes when you mark them taught. Add your own teaching here too.</p>
        <form action={addSubjectLog} className="mt-3 flex flex-wrap items-end gap-2 rounded-2xl bg-[#fbf6ee] p-3">
          <input type="hidden" name="childId" value={child.id} />
          <label className="grid gap-1 text-sm">
            <span className="font-semibold">Subject</span>
            <select name="subject" className="h-11 rounded-lg border border-[#e6dccb] bg-white px-3">
              {[...RECORD_SUBJECTS, ...EXTRA_SUBJECTS].map((subject) => (
                <option key={subject} value={subject}>{subject}</option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm">
            <span className="font-semibold">Minutes</span>
            <input type="number" name="minutes" min={5} max={240} defaultValue={30} className="h-11 w-24 rounded-lg border border-[#e6dccb] bg-white px-3" />
          </label>
          <label className="grid gap-1 text-sm">
            <span className="font-semibold">Day</span>
            <input type="date" name="day" defaultValue={today} max={today} className="h-11 rounded-lg border border-[#e6dccb] bg-white px-3" />
          </label>
          <label className="grid flex-1 gap-1 text-sm">
            <span className="font-semibold">What you did</span>
            <input name="note" placeholder="Read-aloud, nature walk, baking fractions" className="h-11 min-w-40 rounded-lg border border-[#e6dccb] bg-white px-3" />
          </label>
          <button type="submit" className="h-11 rounded-lg bg-[#0C7C37] px-4 text-sm font-semibold text-white">Log time</button>
        </form>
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
          <p className="text-sm text-[#3E5246]">Photos and notes of real work, a few each month, so the year tells its own story.</p>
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
      <section className="mt-8 grid gap-5 lg:grid-cols-2">
        <div>
          <h2 className="font-heading text-2xl">Reading list</h2>
          <p className="text-sm text-[#3E5246]">{reading.filter((book) => book.status !== "reading").length} finished or read aloud · {reading.filter((book) => book.status === "reading").length} in progress</p>
          <ul className="mt-3 grid gap-2">
            {reading.length === 0 ? <li className="text-[#3E5246]">No books yet. Add the first one.</li> : null}
            {reading.map((book) => (
              <li key={book.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white px-4 py-3 ring-1 ring-[#e6dccb]">
                <span>
                  <span className="block font-semibold">{book.title}</span>
                  <span className="block text-sm text-[#3E5246]">
                    {book.author || "Author not noted"}
                    {book.note ? ` · ${book.note}` : ""}
                  </span>
                </span>
                <form action={setReadingStatus} className="flex items-center gap-2">
                  <input type="hidden" name="id" value={book.id} />
                  <Badge variant={book.status === "reading" ? "outline" : "secondary"}>{statusLabel[book.status] ?? book.status}</Badge>
                  {book.status === "reading" ? (
                    <button type="submit" name="status" value="finished" className="text-sm font-semibold text-[#0C7C37]">
                      Mark finished
                    </button>
                  ) : null}
                </form>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-3xl bg-white p-5 ring-1 ring-[#e6dccb]">
          <h2 className="font-heading text-2xl">Add a book</h2>
          <div className="mt-3">
            <ReadingForm childId={child.id} />
          </div>
        </div>
      </section>
      <section className="mt-10 rounded-3xl bg-[#fbf6ee] p-5 text-sm leading-relaxed text-[#3E5246]">
        <h2 className="font-heading text-xl text-[#1c2b22]">What Texas asks of a homeschool</h2>
        <p className="mt-1">
          Texas treats a home school as a private school when it is run in a bona fide manner with a written curriculum in reading, spelling, grammar, mathematics, and good citizenship (<em>Texas Education Agency v. Leeper</em>, 1994). There is nothing to file with the state. This record is how you keep your own proof: days taught, subjects covered, books read, and samples of work. HomeBase is not a law firm, and this is not legal advice.
        </p>
      </section>
    </>
  );
}
