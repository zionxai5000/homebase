import { MarketingFrame } from "@/components/marketing-frame";
import { InviteView } from "@/components/invite-view";

export const metadata = { title: "Pod invite" };

export default function InvitePage() {
  return (
    <MarketingFrame>
      <InviteView />
    </MarketingFrame>
  );
}
