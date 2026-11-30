import { BrandLogo } from "@/components/bits";

export const metadata = { title: "Offline" };

export default function OfflinePage() {
  return (
    <main id="main" className="mx-auto flex min-h-[70dvh] max-w-lg flex-col justify-center px-6">
      <BrandLogo className="h-20 w-auto self-start" />
      <h1 className="mt-4 font-heading text-4xl">You are offline.</h1>
      <p className="mt-2 text-[#3E5246]">
        The shell of HomeBase is on this device. Plans and records need the server. Try again when the connection is back.
      </p>
    </main>
  );
}
