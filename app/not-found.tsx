import Link from "next/link";
import { BrandLogo } from "@/components/bits";

export default function NotFound() {
  return (
    <main id="main" className="mx-auto flex min-h-[70dvh] max-w-lg flex-col justify-center px-6">
      <BrandLogo className="h-20 w-auto self-start" />
      <h1 className="mt-4 font-heading text-4xl">That page is not in the house.</h1>
      <p className="mt-2 text-[#3E5246]">The link may be old, or the page lives in a house on another device.</p>
      <Link href="/" className="mt-4 font-semibold text-[#0C7C37]">
        Back to the front porch
      </Link>
    </main>
  );
}
