/**
 * Public site build (GitHub Pages). Set at build time by scripts/build-pages.sh.
 * In this mode the whole app runs in the browser and each house is saved on
 * the device that created it.
 */
export const STATIC_SITE = process.env.NEXT_PUBLIC_HOMEBASE_STATIC === "1";
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const BUILD_STAMP = process.env.NEXT_PUBLIC_BUILD_STAMP || "";

/** Prefix a root-relative path for plain <a>, <form>, and metadata URLs. next/link adds it on its own. */
export function withBase(path: string) {
  return `${BASE_PATH}${path}`;
}
