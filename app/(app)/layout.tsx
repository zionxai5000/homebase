import { requireFamily } from "@/lib/auth";
import { Shell } from "@/components/shell";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const family = await requireFamily();
  return (
    <Shell parentName={family.parentName} email={family.email}>
      {children}
    </Shell>
  );
}
