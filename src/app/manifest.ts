import type { MetadataRoute } from "next";

/** Home-screen and app icons: the fund's round emblem (public/brand). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Comfort Kwaw Memorial Fund",
    short_name: "Comfort Kwaw",
    start_url: "/",
    display: "browser",
    background_color: "#ffffff",
    theme_color: "#252580",
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/brand/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
