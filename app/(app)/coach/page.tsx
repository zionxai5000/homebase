import { CoachChat } from "@/components/coach-chat";
import { PageHeader, SampleNote } from "@/components/bits";
import { requireFamily } from "@/lib/auth";
import { llmConfigured } from "@/lib/ai";
import { listCoachMessages } from "@/lib/queries";
import { STATIC_SITE } from "@/lib/static-site";

export const metadata = { title: "Parent Coach" };

export default async function CoachPage() {
  const family = await requireFamily();
  const messages = listCoachMessages(family.id);
  const detail = llmConfigured()
    ? `Live mode is available with ${process.env.LLM_MODEL || "gpt-4o-mini"}. A failed call falls back to the built-in reply.`
    : STATIC_SITE
      ? "Built-in coach. Replies are written for this prototype, right here in your browser. Nothing is sent anywhere."
      : "Demo mode. No model key is set. Replies are written for this prototype and stay on this server.";
  return (
    <>
      <PageHeader
        eyebrow="Parent Coach"
        title="A helper for the parent, not a tutor for the child."
        lede="Ask about a hard morning, a Texas record, or how small to make the day. The coach is not a teacher of record."
      />
      <div className="mb-5">
        <SampleNote>{detail}</SampleNote>
      </div>
      <CoachChat initial={messages.map((message) => ({ id: message.id, role: message.role, body: message.body }))} />
    </>
  );
}
