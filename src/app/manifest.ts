import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Lodge Booking — lodgebooking.in",
    short_name: "LodgeBooking",
    description: "List and discover lodges with GPS location, photos, and ratings.",
    start_url: "/",
    display: "standalone",
    background_color: "#16110d",
    theme_color: "#d99b26",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
