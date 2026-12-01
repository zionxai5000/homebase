// Hooks for the browser-only build on GitHub Pages (NEXT_PUBLIC_HOMEBASE_STATIC=1).
// The server app never renders these. scripts/build-pages.sh swaps this file for
// lib/static-runtime/slots.tsx, which keeps the house in this browser (IndexedDB).
import type { ComponentProps } from "react";
import type { Button } from "@/components/ui/button";

type ButtonLook = Pick<ComponentProps<typeof Button>, "size" | "variant" | "className">;

export function DemoButton(_props: ButtonLook & { label?: string }) {
  return null;
}
export function StartFamilyForm() {
  return null;
}
export function SignOutButton(_props: ButtonLook) {
  return null;
}
export function FamilyNavLink() {
  return null;
}
export function PdfButton(_props: { childId: string }) {
  return null;
}
export function UploadImage(_props: { fileName: string; alt: string; className?: string }) {
  return null;
}
