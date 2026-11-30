"use client";

import { useActionState } from "react";
import { draftChildWeek, saveChildWeek } from "@/app/actions";
import { PendingButton } from "@/components/pending-button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DAY_LABELS } from "@/lib/time";

export function ArchitectPanel({
  students,
  titles,
}: {
  students: { id: string; name: string; grade: string }[];
  titles: Record<string, string>;
}) {
  const [state, action] = useActionState(draftChildWeek, null);
  if (!students.length) {
    return <p>Add a child first. The architect drafts from a profile, not from a blank page.</p>;
  }
  return (
    <div className="grid gap-6">
      <form action={action} className="grid gap-4 rounded-3xl bg-white p-5 ring-1 ring-[#e6dccb]">
        <div className="grid gap-2">
          <Label htmlFor="childId">Child</Label>
          <select id="childId" name="childId" className="h-11 rounded-lg border border-[#e6dccb] bg-white px-3" required>
            {students.map((child) => (
              <option key={child.id} value={child.id}>
                {child.name} · {child.grade}
              </option>
            ))}
          </select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="focus">Anything you want this week to lean toward?</Label>
          <Textarea id="focus" name="focus" placeholder="Fractions, a gentler week, more reading…" />
        </div>
        <PendingButton pendingLabel="Drafting…" className="w-fit">
          Draft the week
        </PendingButton>
        {state?.error ? <p className="text-sm text-[#9d2f22]">{state.error}</p> : null}
      </form>
      {state && "draft" in state && state.draft ? (
        <section className="grid gap-4 rounded-3xl bg-[#e7f6ec] p-5">
          <p className="text-sm font-semibold text-[#085c28]">{state.detail}</p>
          <p className="leading-relaxed">{state.draft.note}</p>
          <ol className="grid gap-3">
            {state.draft.days.map((day) => (
              <li key={`${day.lessonId}-${day.dayIndex}`} className="rounded-2xl bg-white px-4 py-3">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0C7C37]">
                  {DAY_LABELS[day.dayIndex]}
                </p>
                <p className="font-heading text-xl">{titles[day.lessonId] ?? day.lessonId}</p>
                <p className="text-sm text-[#3E5246]">{day.lessonId}</p>
                <p className="mt-1">{day.why}</p>
              </li>
            ))}
          </ol>
          <form action={saveChildWeek}>
            <input type="hidden" name="childId" value={state.childId} />
            <input type="hidden" name="days" value={JSON.stringify(state.draft.days)} />
            <PendingButton pendingLabel="Saving the week…">Put this on the plan</PendingButton>
          </form>
        </section>
      ) : null}
    </div>
  );
}
