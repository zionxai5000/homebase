import { askCoachFromForm } from "@/app/actions";
import { PendingButton } from "@/components/pending-button";
import { Textarea } from "@/components/ui/textarea";

const prompts = [
  "What should we teach next?",
  "Is our Texas record in good shape?",
  "What is everyone reading right now?",
  "One of mine won’t sit for the worksheet. What do I do?",
  "How do I start a pod with families we know?",
];

export function CoachChat({ initial }: { initial: { id: string; role: string; body: string }[] }) {
  return (
    <div className="grid gap-4">
      <div className="grid gap-3">
        {initial.length === 0 ? (
          <p className="rounded-2xl bg-white px-4 py-5 text-[#3E5246] ring-1 ring-[#e6dccb]">
            Ask about the week, the record, a reading list, or a hard morning. The coach answers from what is in your house.
          </p>
        ) : (
          initial.map((message) => (
            <div
              key={message.id}
              className={
                message.role === "user"
                  ? "ml-0 rounded-2xl bg-[#0C7C37] px-4 py-3 text-white md:ml-16"
                  : "mr-0 rounded-2xl bg-white px-4 py-3 text-[#1c2b22] ring-1 ring-[#e6dccb] md:mr-16"
              }
            >
              <p className="text-xs font-bold uppercase tracking-[0.12em] opacity-70">
                {message.role === "user" ? "You" : "Parent Coach"}
              </p>
              <p className="mt-1 whitespace-pre-wrap leading-relaxed">{message.body}</p>
            </div>
          ))
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {prompts.map((prompt) => (
          <form key={prompt} action={askCoachFromForm}>
            <input type="hidden" name="message" value={prompt} />
            <PendingButton variant="secondary" pendingLabel="Asking…" className="h-auto whitespace-normal rounded-full px-3 py-2 text-left text-sm">
              {prompt}
            </PendingButton>
          </form>
        ))}
      </div>
      <form action={askCoachFromForm} className="grid gap-3">
        <Textarea name="message" required placeholder="What is hard about the day?" aria-label="Message to the parent coach" />
        <PendingButton className="w-fit" pendingLabel="Sending…">
          Send
        </PendingButton>
      </form>
    </div>
  );
}
