"use client";

import { useActionState } from "react";
import { addChild, addPortfolio, joinPod, joinWaitlist, markLesson } from "@/app/actions";
import { PendingButton } from "@/components/pending-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { APPROACHES, LEARNING_STYLES } from "@/lib/labels";

export function ChildForm() {
  const [state, action] = useActionState(addChild, null);
  return (
    <form action={action} className="grid gap-4 rounded-3xl bg-white p-5 ring-1 ring-[#e6dccb]">
      <div className="grid gap-2">
        <Label htmlFor="name">Name</Label>
        <Input id="name" name="name" required autoComplete="off" placeholder="First name" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="age">Age</Label>
          <Input id="age" name="age" type="number" min={0} max={18} required />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="grade">Grade, if you use one</Label>
          <Input id="grade" name="grade" placeholder="Kindergarten, Grade 3…" />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="learningStyle">Learning style</Label>
        <select id="learningStyle" name="learningStyle" className="h-11 rounded-lg border border-[#e6dccb] bg-white px-3" required>
          <option value="">Choose one</option>
          {LEARNING_STYLES.map((style) => (
            <option key={style} value={style}>
              {style}
            </option>
          ))}
        </select>
      </div>
      <fieldset className="grid gap-2">
        <legend className="text-sm font-semibold">Approach</legend>
        {APPROACHES.map((approach) => (
          <Label key={approach.id} className="flex items-start gap-2 rounded-xl bg-[#fbf6ee] px-3 py-3 font-normal">
            <input className="mt-1" type="radio" name="approach" value={approach.id} required />
            <span>
              <span className="block font-semibold">{approach.label}</span>
              <span className="block text-sm text-[#3E5246]">{approach.detail}</span>
            </span>
          </Label>
        ))}
      </fieldset>
      {state?.error ? <p className="text-sm text-[#9d2f22]">{state.error}</p> : null}
      {state?.ok ? <p className="text-sm text-[#085c28]">Added. You can add another, or go to the house.</p> : null}
      <PendingButton className="w-fit" pendingLabel="Adding…">
        Add this child
      </PendingButton>
    </form>
  );
}

export function PortfolioForm({ childId }: { childId: string }) {
  const [state, action] = useActionState(addPortfolio, null);
  return (
    <form action={action} className="grid gap-3">
      <input type="hidden" name="childId" value={childId} />
      <div className="grid gap-2">
        <Label htmlFor="title">Title</Label>
        <Input id="title" name="title" required placeholder="What is this piece of work?" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="body">Note</Label>
        <Textarea id="body" name="body" placeholder="What did you notice?" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="file">Photo of the work, optional</Label>
        <Input id="file" name="file" type="file" accept="image/png,image/jpeg,image/webp,image/gif" />
      </div>
      {state?.error ? <p className="text-sm text-[#9d2f22]">{state.error}</p> : null}
      {state?.ok ? <p className="text-sm text-[#085c28]">Saved in this house’s portfolio.</p> : null}
      <PendingButton className="w-fit" pendingLabel="Saving…">
        Add to the portfolio
      </PendingButton>
    </form>
  );
}

export function JoinPodForm({ podId }: { podId: string }) {
  const [state, action] = useActionState(joinPod, null);
  return (
    <form action={action} className="grid gap-3">
      <input type="hidden" name="podId" value={podId} />
      <Label htmlFor="note">Note to the sample host</Label>
      <Textarea id="note" name="note" required placeholder="Ages, days that work, and what you hope a pod would hold." />
      {state?.error ? <p className="text-sm text-[#9d2f22]">{state.error}</p> : null}
      {state?.ok ? (
        <p className="rounded-xl bg-[#fff4d6] px-3 py-2 text-sm">
          Saved on this prototype. Nobody was emailed or texted. This is not a real enrollment.
        </p>
      ) : null}
      <PendingButton className="w-fit" pendingLabel="Saving the request…">
        Send a demo join request
      </PendingButton>
    </form>
  );
}

export function WaitlistForm() {
  const [state, action] = useActionState(joinWaitlist, null);
  if (state?.ok) {
    return (
      <p className="rounded-2xl bg-[#e7f6ec] px-4 py-4 leading-relaxed">
        Saved on this server. No email was sent. When a real list exists, a person will have to ask you again.
      </p>
    );
  }
  return (
    <form action={action} className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor="wait-name">Your name</Label>
        <Input id="wait-name" name="name" required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="wait-email">Email</Label>
        <Input id="wait-email" name="email" type="email" required autoComplete="email" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="wait-city">City</Label>
          <Input id="wait-city" name="city" required placeholder="Dallas" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="wait-count">Children in the house</Label>
          <Input id="wait-count" name="childrenCount" type="number" min={0} max={12} required />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="interest">I want to hear about</Label>
        <select id="interest" name="interest" className="h-11 rounded-lg border border-[#e6dccb] bg-white px-3" required>
          <option value="">Choose one</option>
          <option value="Homeschool at home">Homeschool at home</option>
          <option value="A pod near me">A pod near me</option>
          <option value="HomeBase Academy, later">HomeBase Academy, later</option>
        </select>
      </div>
      {state?.error ? <p className="text-sm text-[#9d2f22]">{state.error}</p> : null}
      <PendingButton className="w-fit" pendingLabel="Saving…">
        Join the local list
      </PendingButton>
    </form>
  );
}

export function MarkTaught({ lessonId, childId, done }: { lessonId: string; childId?: string; done?: boolean }) {
  const [state, action] = useActionState(markLesson, null);
  if (!childId) return null;
  return (
    <form action={action} className="flex flex-wrap items-center gap-3">
      <input type="hidden" name="lessonId" value={lessonId} />
      <input type="hidden" name="childId" value={childId} />
      <PendingButton pendingLabel="Marking…" variant={done || state?.ok ? "secondary" : "default"}>
        {done || state?.ok ? "Mark taught again" : "We taught this"}
      </PendingButton>
      {state?.ok ? <p className="text-sm text-[#085c28]">Logged for today.</p> : null}
      {state?.error ? <p className="text-sm text-[#9d2f22]">{state.error}</p> : null}
    </form>
  );
}
