import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AllJobMitra",
    short_name: "AllJobMitra",
    description: "Find local professionals and discover jobs.",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f5ff",
    theme_color: "#4338D8",
    icons: [{ src: "/assest/logo.png", sizes: "1287x1222", type: "image/png", purpose: "any" }],
  };
}
