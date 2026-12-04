import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Secret Passion",
    short_name: "Secret Passion",
    description: "Shop Secret Passion online. Order on WhatsApp.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f1f1f2",
    theme_color: "#f68b1e",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
