import { ArchitectPanel } from "@/components/architect-panel";
import { PageHeader, SampleNote } from "@/components/bits";
import { requireFamily } from "@/lib/auth";
import { llmConfigured } from "@/lib/ai";
import { listChildren, listLessons } from "@/lib/queries";
import { STATIC_SITE } from "@/lib/static-site";

export const metadata = { title: "Curriculum Architect" };

export default async function ArchitectPage() {
  const family = await requireFamily();
  const children = listChildren(family.id);
  const titles = Object.fromEntries(listLessons().map((lesson) => [lesson.id, lesson.title]));
  return (
    <>
      <PageHeader
        eyebrow="Curriculum Architect"
        title="A short week, from the child you already know."
        lede="The draft uses the sample library only. You can put it on the plan, or ignore it. You still decide what gets taught."
      />
      <div className="mb-5">
        <SampleNote>
          {llmConfigured()
            ? `A model key is set (${process.env.LLM_MODEL || "gpt-4o-mini"}). If the model fails, the built-in draft is used.`
            : STATIC_SITE
              ? "Built-in planner. The draft is written right here in your browser and costs nothing."
              : "Demo mode. No LLM_API_KEY is set, so the draft is written on this server and costs nothing."}
        </SampleNote>
      </div>
      <ArchitectPanel
        students={children.map((child) => ({ id: child.id, name: child.name, grade: child.grade }))}
        titles={titles}
      />
    </>
  );
}
