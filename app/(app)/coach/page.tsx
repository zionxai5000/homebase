import { CoachChat } from "@/components/coach-chat";
import { PageHeader } from "@/components/bits";
import { requireFamily } from "@/lib/auth";
import { listCoachMessages } from "@/lib/queries";

export const metadata = { title: "Parent Coach" };

export default async function CoachPage() {
  const family = await requireFamily();
  const messages = listCoachMessages(family.id);
  return (
    <>
      <PageHeader
        eyebrow="Parent Coach"
        title="Ask about your week. The coach reads your house."
        lede="It knows each child’s plan, what’s been taught, attendance, subject minutes, the reading list, and your pods, and answers from that."
      />
      <CoachChat initial={messages.map((message) => ({ id: message.id, role: message.role, body: message.body }))} />
    </>
  );
}
