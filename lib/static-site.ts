/**
 * Public static preview (GitHub Pages). Set at build time by scripts/build-pages.sh.
 * In this mode there is no server: the sample family is baked in at build time,
 * and forms explain that nothing is saved.
 */
export const STATIC_SITE = process.env.NEXT_PUBLIC_HOMEBASE_STATIC === "1";
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const BUILD_STAMP = process.env.NEXT_PUBLIC_BUILD_STAMP || "";

/** Prefix a root-relative path for plain <a>, <form>, and metadata URLs. next/link adds it on its own. */
export function withBase(path: string) {
  return `${BASE_PATH}${path}`;
}
