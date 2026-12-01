import Link from "next/link";
import { ChildAvatar, PageHeader } from "@/components/bits";
import { PendingInvite } from "@/components/pending-invite";
import { ChildForm } from "@/components/simple-forms";
import { buttonVariants } from "@/components/ui/button";
import { requireFamily } from "@/lib/auth";
import { approachLabel } from "@/lib/labels";
import { listChildren } from "@/lib/queries";
import { cn } from "@/lib/utils";

export const metadata = { title: "Add a child" };

export default async function OnboardingPage() {
  const family = await requireFamily();
  const children = listChildren(family.id);
  return (
    <>
      <PageHeader
        eyebrow="Child profiles"
        title={`Who is learning in ${family.parentName.split(" ")[0]}’s house?`}
        lede="Name, age or grade, how they learn, and the approach you want. HomeBase plans their first week the moment you add them."
      />
      <PendingInvite />
      {children.length ? (
        <ul className="mb-6 grid gap-3">
          {children.map((child, index) => (
            <li key={child.id} className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 ring-1 ring-[#e6dccb]">
              <ChildAvatar name={child.name} index={index} />
              <div>
                <p className="font-semibold">{child.name}</p>
                <p className="text-sm text-[#3E5246]">
                  {child.age} · {child.grade} · {child.learningStyle} · {approachLabel(child.approach)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mb-6 text-[#3E5246]">Add your first child to begin.</p>
      )}
      <ChildForm />
      {children.length ? (
        <Link href="/house" className={cn(buttonVariants(), "mt-6 w-fit")}>
          Come into the house
        </Link>
      ) : null}
    </>
  );
}
