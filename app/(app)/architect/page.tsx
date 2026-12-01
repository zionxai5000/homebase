import { ArchitectPanel } from "@/components/architect-panel";
import { PageHeader } from "@/components/bits";
import { requireFamily } from "@/lib/auth";
import { listChildren, listLessons } from "@/lib/queries";

export const metadata = { title: "Curriculum Architect" };

export default async function ArchitectPage() {
  const family = await requireFamily();
  const children = listChildren(family.id);
  const lessons = Object.fromEntries(
    listLessons().map((lesson) => [lesson.id, { title: lesson.title, subject: lesson.subject, minutes: lesson.minutes }]),
  );
  return (
    <>
      <PageHeader
        eyebrow="Curriculum Architect"
        title="A full week, built for the child in front of you."
        lede="Pick a child. The Architect lays out Monday through Friday across reading, spelling, grammar, mathematics, and good citizenship, matched to grade, approach, and how they learn. Remove anything, then save it to the plan."
      />
      <ArchitectPanel
        students={children.map((child) => ({ id: child.id, name: child.name, grade: child.grade }))}
        lessons={lessons}
      />
    </>
  );
}
