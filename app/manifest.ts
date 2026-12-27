import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Lokalne Prace",
    short_name: "Lokalne Prace",
    description: "Lokalna tablica drobnych zleceń: ogród, sprzątanie, naprawy, kosmetyka i inne prace.",
    start_url: "/",
    display: "standalone",
    background_color: "#f6f1e8",
    theme_color: "#065f46",
    lang: "pl",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
