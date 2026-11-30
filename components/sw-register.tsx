"use client";

import { useEffect } from "react";
import { STATIC_SITE } from "@/lib/static-site";

export function SwRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    if (STATIC_SITE) {
      // The public preview always shows the newest build, so no offline cache.
      navigator.serviceWorker.getRegistrations().then((all) => all.forEach((r) => r.unregister())).catch(() => {});
      return;
    }
    navigator.serviceWorker.register("/sw.js").catch(() => {
      /* The app still works online if the worker does not install. */
    });
  }, []);
  return null;
}
