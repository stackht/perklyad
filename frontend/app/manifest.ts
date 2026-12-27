import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Perkly",
    short_name: "Perkly",
    start_url: "/",
    display: "standalone",
    background_color: "#07060F",
    theme_color: "#290C76",
    icons: [
      { src: "/perkly-192.png", sizes: "192x192", type: "image/png" },
      { src: "/perkly-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
