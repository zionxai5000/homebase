"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  addChild,
  addCircleMember,
  addPortfolio,
  addReading,
  createCircle,
  joinCircle,
  joinWaitlist,
  markLesson,
  saveKitInterest,
} from "@/app/actions";
import type { InviteData } from "@/lib/invite";
import { PendingButton } from "@/components/pending-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { APPROACHES, LEARNING_STYLES } from "@/lib/labels";

const selectClass = "h-11 rounded-lg border border-[#e6dccb] bg-white px-3";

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
      {state?.ok && state.childId ? (
        <p className="rounded-xl bg-[#e7f6ec] px-3 py-2 text-sm text-[#085c28]">
          {state.firstName} is in the house, and this week is already planned.{" "}
          <Link className="font-semibold underline" href={`/week?child=${state.childId}`}>
            See the week
          </Link>
        </p>
      ) : null}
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

export function ReadingForm({ childId }: { childId: string }) {
  const [state, action] = useActionState(addReading, null);
  return (
    <form action={action} className="grid gap-3">
      <input type="hidden" name="childId" value={childId} />
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="book-title">Book</Label>
          <Input id="book-title" name="title" required placeholder="Charlotte’s Web" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="book-author">Author</Label>
          <Input id="book-author" name="author" placeholder="E. B. White" />
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-[12rem_1fr]">
        <div className="grid gap-2">
          <Label htmlFor="book-status">How</Label>
          <select id="book-status" name="status" className={selectClass} defaultValue="reading">
            <option value="reading">Reading now</option>
            <option value="finished">Finished</option>
            <option value="read-aloud">Read aloud together</option>
          </select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="book-note">Note</Label>
          <Input id="book-note" name="note" placeholder="Two chapters a night" />
        </div>
      </div>
      {state?.error ? <p className="text-sm text-[#9d2f22]">{state.error}</p> : null}
      <PendingButton className="w-fit" pendingLabel="Adding…">
        Add to the reading list
      </PendingButton>
    </form>
  );
}

function CircleFields({ defaults }: { defaults?: Partial<InviteData> }) {
  return (
    <>
      <div className="grid gap-2">
        <Label htmlFor="pod-name">Pod name</Label>
        <Input id="pod-name" name="name" required defaultValue={defaults?.name} placeholder="Thursday Table" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="pod-area">Part of town</Label>
          <Input id="pod-area" name="area" required defaultValue={defaults?.area} placeholder="Neighborhood or church" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="pod-ages">Ages</Label>
          <Input id="pod-ages" name="ages" defaultValue={defaults?.ages} placeholder="6 to 10" />
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="pod-days">Day and time</Label>
          <Input id="pod-days" name="days" required defaultValue={defaults?.days} placeholder="Thursdays, 9 to noon" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="pod-meeting">Where</Label>
          <Input id="pod-meeting" name="meeting" defaultValue={defaults?.meeting} placeholder="Our house, or the church fellowship hall" />
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="pod-capacity">Children, at most</Label>
          <Input id="pod-capacity" name="capacity" type="number" min={2} max={20} defaultValue={defaults?.capacity ?? 12} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="pod-approach">Approach</Label>
          <select id="pod-approach" name="approach" className={selectClass} defaultValue={defaults?.approach ?? "classical"}>
            {APPROACHES.map((approach) => (
              <option key={approach.id} value={approach.id}>
                {approach.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="pod-about">What a morning looks like</Label>
        <Textarea id="pod-about" name="about" defaultValue={defaults?.about} placeholder="Read-aloud, a shared project, recess, and a snack. Parents take turns leading." />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="pod-host">Host</Label>
          <Input id="pod-host" name="hostName" defaultValue={defaults?.hostName} placeholder="Your name" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="pod-contact">How families reach you</Label>
          <Input id="pod-contact" name="contact" defaultValue={defaults?.contact} placeholder="Phone or email you are glad to share" />
        </div>
      </div>
    </>
  );
}

export function CircleForm() {
  const [state, action] = useActionState(createCircle, null);
  const router = useRouter();
  useEffect(() => {
    if (state?.ok && state.id) router.push(`/pods/circle?id=${state.id}`);
  }, [state, router]);
  return (
    <form action={action} className="grid gap-4">
      <CircleFields />
      {state?.error ? <p className="text-sm text-[#9d2f22]">{state.error}</p> : null}
      <PendingButton className="w-fit" pendingLabel="Starting…">
        Start this pod
      </PendingButton>
    </form>
  );
}

export function JoinCircleForm({ invite }: { invite: InviteData }) {
  const [state, action] = useActionState(joinCircle, null);
  const router = useRouter();
  useEffect(() => {
    if (state?.ok && state.id) {
      try {
        window.localStorage.removeItem("homebase.invite");
      } catch {}
      router.push(`/pods/circle?id=${state.id}`);
    }
  }, [state, router]);
  return (
    <form action={action} className="grid gap-3">
      <input type="hidden" name="sourceId" value={invite.id} />
      {(["name", "area", "ages", "days", "meeting", "capacity", "approach", "about", "hostName", "contact"] as const).map((key) => (
        <input key={key} type="hidden" name={key} value={String(invite[key] ?? "")} />
      ))}
      {state?.error ? <p className="text-sm text-[#9d2f22]">{state.error}</p> : null}
      <PendingButton className="w-fit" pendingLabel="Joining…">
        Add this pod to our house
      </PendingButton>
    </form>
  );
}

export function MemberForm({ circleId }: { circleId: string }) {
  const [state, action] = useActionState(addCircleMember, null);
  return (
    <form action={action} className="grid gap-3">
      <input type="hidden" name="circleId" value={circleId} />
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="member-family">Family</Label>
          <Input id="member-family" name="familyName" required placeholder="The Ortiz family" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="member-children">Children and ages</Label>
          <Input id="member-children" name="children" placeholder="Ana 7, Leo 9" />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="member-note">Note</Label>
        <Input id="member-note" name="note" placeholder="Allergies, pickup, what they’ll bring" />
      </div>
      {state?.error ? <p className="text-sm text-[#9d2f22]">{state.error}</p> : null}
      <PendingButton className="w-fit" pendingLabel="Adding…">
        Add to the roster
      </PendingButton>
    </form>
  );
}

export function KitInterestForm() {
  const [state, action] = useActionState(saveKitInterest, null);
  if (state?.ok) {
    return (
      <p className="rounded-2xl bg-white/10 px-4 py-3 text-sm leading-relaxed text-white">
        Saved on this device. Checkout isn’t open yet, so no card was asked for and nothing was charged.
      </p>
    );
  }
  return (
    <form action={action} className="grid gap-2">
      <Label htmlFor="kit-email" className="text-white">
        Your email
      </Label>
      <Input id="kit-email" name="email" type="email" required autoComplete="email" className="bg-white text-[#1c2b22]" />
      {state?.error ? <p className="text-sm text-[#ffd7cf]">{state.error}</p> : null}
      <PendingButton className="w-full" variant="secondary" pendingLabel="Saving…">
        Save my place
      </PendingButton>
      <p className="mt-1 text-sm text-white/80">The store isn’t taking payment yet. Save your place and your email stays on this device.</p>
    </form>
  );
}

export function WaitlistForm() {
  const [state, action] = useActionState(joinWaitlist, null);
  if (state?.ok) {
    return (
      <div className="rounded-2xl bg-[#e7f6ec] px-4 py-4 leading-relaxed">
        <p className="font-heading text-2xl">Thank you. You’re on the list.</p>
        <p className="mt-1 text-sm text-[#3E5246]">Saved on this device. The shared list isn’t connected yet, so nothing has been sent.</p>
      </div>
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
          <Input id="wait-city" name="city" required placeholder="Your city" />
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
        Join the list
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
