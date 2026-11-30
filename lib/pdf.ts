import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export type ReportInput = {
  parentName: string;
  city: string;
  childName: string;
  age: number;
  grade: string;
  approach: string;
  generatedOn: string;
  attendancePresent: number;
  attendanceDays: number;
  attendanceNotes: string[];
  subjects: { subject: string; minutes: number; status: string }[];
  lessons: { title: string; day: string; minutes: number }[];
  portfolio: { title: string; kind: string }[];
  demo: boolean;
};

function safe(value: string) {
  return value.replace(/[^\x09\x0A\x0D\x20-\x7E]/g, "");
}

function wrap(value: string, width: number) {
  const words = safe(value).split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > width) {
      if (line) lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [""];
}

export async function buildReport(input: ReportInput): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  let page = doc.addPage([612, 792]);
  let y = 730;
  const ink = rgb(0.11, 0.17, 0.13);
  const green = rgb(0.047, 0.486, 0.216);

  const freshPage = () => {
    page = doc.addPage([612, 792]);
    page.drawRectangle({ x: 0, y: 760, width: 612, height: 32, color: green });
    page.drawText("HomeBase", { x: 48, y: 770, size: 14, font: bold, color: rgb(1, 1, 1) });
    y = 730;
  };

  page.drawRectangle({ x: 0, y: 760, width: 612, height: 32, color: green });
  page.drawText("HomeBase  ·  Learn. Grow. Thrive.", {
    x: 48,
    y: 770,
    size: 13,
    font: bold,
    color: rgb(1, 1, 1),
  });

  const write = (text: string, size = 11, isBold = false, gap = 5) => {
    for (const line of wrap(text, size > 14 ? 48 : 88)) {
      if (y < 56) freshPage();
      page.drawText(line, { x: 48, y, size, font: isBold ? bold : font, color: ink });
      y -= size + gap;
    }
  };

  write("Progress report", 20, true, 8);
  write(input.demo ? "PROTOTYPE  ·  sample family  ·  not a state record" : "PROTOTYPE  ·  parent copy  ·  not a state record", 10, true, 10);
  write(`${input.childName}, age ${input.age}, ${input.grade}`, 14, true, 4);
  write(`Parent: ${input.parentName}  ·  ${input.city || "City not set"}`, 11, false, 3);
  write(`Approach: ${input.approach}`, 11, false, 3);
  write(`Prepared ${input.generatedOn}`, 11, false, 12);

  write("Attendance", 14, true, 6);
  write(
    `${input.attendancePresent} of ${input.attendanceDays} recorded school days marked present.`,
    11,
    false,
    4,
  );
  for (const note of input.attendanceNotes) write(note, 11);
  y -= 8;

  write("Subjects", 14, true, 6);
  if (!input.subjects.length) write("No subject minutes yet.", 11);
  for (const subject of input.subjects) {
    write(`${subject.subject}: ${subject.minutes} minutes. ${subject.status}`, 11);
  }
  y -= 8;

  write("Lessons logged", 14, true, 6);
  if (!input.lessons.length) write("No finished lessons yet.", 11);
  for (const lesson of input.lessons) write(`${lesson.day}: ${lesson.title} (${lesson.minutes} min)`, 11);
  y -= 8;

  write("Portfolio", 14, true, 6);
  if (!input.portfolio.length) write("No portfolio pieces yet.", 11);
  for (const item of input.portfolio) write(`${item.kind}: ${item.title}`, 11);
  y -= 12;

  write(
    "Texas note. This is a parent's own record. It is not filed with TEA from this app. A bona fide homeschool keeps a written curriculum that includes reading, spelling, grammar, mathematics, and good citizenship. This page is not legal advice, not a transcript, and not an accreditation document.",
    10,
    false,
    4,
  );
  write("HomeBase prototype. Sample lessons are marked in the app. No tracking scripts are included.", 10);

  return doc.save();
}
