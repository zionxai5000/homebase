import type { MetadataRoute } from "next";
import { withBase } from "@/lib/static-site";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "HomeBase",
    short_name: "HomeBase",
    description: "A calm place for parents who teach.",
    start_url: withBase("/"),
    scope: withBase("/"),
    display: "standalone",
    background_color: "#FBF6EE",
    theme_color: "#0C7C37",
    icons: [
      { src: withBase("/icons/icon-192.png"), sizes: "192x192", type: "image/png", purpose: "any" },
      { src: withBase("/icons/icon-512.png"), sizes: "512x512", type: "image/png", purpose: "any" },
      { src: withBase("/icons/icon-maskable-512.png"), sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
