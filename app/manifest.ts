import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "HomeBase",
    short_name: "HomeBase",
    description: "A calm place for parents who teach.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#FBF6EE",
    theme_color: "#0C7C37",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
