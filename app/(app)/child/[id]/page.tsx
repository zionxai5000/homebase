import { redirect } from "next/navigation";

export const metadata = { title: "Weekly plan" };

/** Older links point here. The week lives at /week?child=… now. */
export default async function ChildPlanRedirect({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  redirect(`/week?child=${encodeURIComponent(id)}`);
}
