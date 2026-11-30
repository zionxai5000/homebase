// Stand-ins for next/cache and next/navigation inside the browser build's actions.
import { dbReady, run } from "@/lib/db";

export class StaticRedirect extends Error {
  constructor(public to: string) {
    super(`Go to ${to}`);
  }
}

let pending = false;
/** After a change, ask every running page and layout to read the house again. */
export function revalidatePath(_path?: string) {
  if (typeof window === "undefined" || pending) return;
  pending = true;
  queueMicrotask(() => {
    pending = false;
    window.dispatchEvent(new Event("hb:refresh"));
  });
}

/** Client-side navigation for actions that redirected on the server. */
export function redirect(to: string) {
  if (typeof window === "undefined") return;
  revalidatePath();
  window.dispatchEvent(new CustomEvent("hb:navigate", { detail: to }));
}

/** Keep an uploaded photo inside the house database. */
export async function saveUpload(fileName: string, file: File) {
  await dbReady();
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
  run("INSERT OR REPLACE INTO uploads (file_name, data_url) VALUES (?, ?)", fileName, dataUrl);
}
