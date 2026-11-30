"use client";

import { useActionState } from "react";
import { gradeQuiz } from "@/app/actions";
import { PendingButton } from "@/components/pending-button";
import { Label } from "@/components/ui/label";

export function QuizForm({
  lessonId,
  childId,
  questions,
}: {
  lessonId: string;
  childId?: string;
  questions: { prompt: string; choices: string[] }[];
}) {
  const [state, action] = useActionState(gradeQuiz, null);
  if (!childId) {
    return <p className="text-sm text-[#3E5246]">Add a child profile before saving a quiz score.</p>;
  }
  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="lessonId" value={lessonId} />
      <input type="hidden" name="childId" value={childId} />
      {questions.map((question, index) => (
        <fieldset key={question.prompt} className="grid gap-2">
          <legend className="font-semibold">
            {index + 1}. {question.prompt}
          </legend>
          {question.choices.map((choice, choiceIndex) => (
            <Label key={choice} className="flex items-start gap-2 font-normal">
              <input className="mt-1" type="radio" name={`q${index}`} value={choiceIndex} required />
              <span>{choice}</span>
            </Label>
          ))}
        </fieldset>
      ))}
      {state?.error ? <p className="text-sm text-[#9d2f22]">{state.error}</p> : null}
      {state?.ok ? (
        <p className="rounded-xl bg-[#e7f6ec] px-3 py-2 text-sm">
          {state.perfect
            ? `All ${state.total} correct. The lesson is marked taught.`
            : `${state.score} of ${state.total}. Question ${state.missed?.join(" and ")} still needs a look. The answers stay with you.`}
        </p>
      ) : null}
      <PendingButton pendingLabel="Checking…" className="w-fit">
        Check the quiz
      </PendingButton>
    </form>
  );
}
