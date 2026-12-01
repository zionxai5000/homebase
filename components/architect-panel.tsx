"use client";

import { useActionState, useState } from "react";
import { draftChildWeek, saveChildWeek } from "@/app/actions";
import { PendingButton } from "@/components/pending-button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { PlanDay } from "@/lib/plan";

const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

type Meta = Record<string, { title: string; subject: string; minutes: number }>;

function DraftWeek({ childId, note, initial, lessons }: { childId: string; note: string; initial: PlanDay[]; lessons: Meta }) {
  const [days, setDays] = useState(initial);
  const minutes = (index: number) =>
    days.filter((day) => day.dayIndex === index).reduce((sum, day) => sum + (lessons[day.lessonId]?.minutes ?? 0), 0);
  return (
    <section className="grid gap-4 rounded-3xl bg-[#e7f6ec] p-5">
      <p className="leading-relaxed">{note}</p>
      <ol className="grid gap-3 md:grid-cols-5">
        {WEEKDAYS.map((label, index) => {
          const items = days.filter((day) => day.dayIndex === index);
          return (
            <li key={label} className="rounded-2xl bg-white p-3">
              <p className="flex items-baseline justify-between text-xs font-bold uppercase tracking-[0.14em] text-[#0C7C37]">
                <span>{label}</span>
                <span className="font-normal normal-case tracking-normal text-[#3E5246]">{minutes(index)} min</span>
              </p>
              {items.length === 0 ? <p className="mt-2 text-sm text-[#3E5246]">Lighter day</p> : null}
              {items.map((day) => {
                const lesson = lessons[day.lessonId];
                return (
                  <div key={day.lessonId} className="mt-2 border-t border-[#eef3ef] pt-2 first:border-0 first:pt-0">
                    <p className="text-xs font-semibold text-[#3E5246]">{lesson?.subject}</p>
                    <p className="font-heading text-lg leading-tight">{lesson?.title ?? day.lessonId}</p>
                    <p className="mt-1 text-xs text-[#3E5246]">{day.why}</p>
                    <button
                      type="button"
                      className="mt-1 text-xs font-semibold text-[#9d2f22]"
                      onClick={() => setDays((current) => current.filter((item) => item.lessonId !== day.lessonId))}
                    >
                      Remove
                    </button>
                  </div>
                );
              })}
            </li>
          );
        })}
      </ol>
      <form action={saveChildWeek} className="flex flex-wrap items-center gap-3">
        <input type="hidden" name="childId" value={childId} />
        <input type="hidden" name="days" value={JSON.stringify(days)} />
        <PendingButton pendingLabel="Saving the week…" disabled={!days.length}>
          Save as this week’s plan
        </PendingButton>
        <p className="text-sm text-[#3E5246]">Replaces this week’s plan for this child. Taught lessons stay in the record.</p>
      </form>
    </section>
  );
}

export function ArchitectPanel({
  students,
  lessons,
}: {
  students: { id: string; name: string; grade: string }[];
  lessons: Meta;
}) {
  const [state, action] = useActionState(draftChildWeek, null);
  if (!students.length) {
    return <p>Add a child first. The Architect builds the week from the child’s age, grade, and way of learning.</p>;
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
          <Label htmlFor="focus">Anything this week should lean toward?</Label>
          <Textarea id="focus" name="focus" placeholder="Fractions, more reading, Texas history…" />
        </div>
        <PendingButton pendingLabel="Building the week…" className="w-fit">
          Build the week
        </PendingButton>
        {state?.error ? <p className="text-sm text-[#9d2f22]">{state.error}</p> : null}
      </form>
      {state && "draft" in state && state.draft && state.childId ? (
        <DraftWeek
          key={JSON.stringify(state.draft.days)}
          childId={state.childId}
          note={state.draft.note}
          initial={state.draft.days}
          lessons={lessons}
        />
      ) : null}
    </div>
  );
}
