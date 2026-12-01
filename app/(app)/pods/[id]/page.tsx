import { redirect } from "next/navigation";

export const metadata = { title: "Pods" };

/** Earlier builds listed example pods at /pods/<id>. Pods now live with the family that starts or joins them. */
export default async function OldPodPage() {
  redirect("/pods");
}
