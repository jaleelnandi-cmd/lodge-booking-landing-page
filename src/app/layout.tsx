import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  icons: { icon: "/logo.png", apple: "/icons/apple-touch-icon.png" },
  openGraph: { images: ["/logo.png"] },
  title: "lodgebooking.in — Coming Soon | ഉടൻ ആരംഭിക്കുന്നു",
  description:
    "Simple room booking & guest register network for small lodges in Kerala. ചെറിയ ലോഡ്ജുകൾക്കായി ലളിതമായ റൂം ബുക്കിംഗ് സംവിധാനം.",
};

export const viewport: Viewport = {
  themeColor: "#241612",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ml">
      <body className="bg-coffee font-sans text-cream antialiased">{children}</body>
    </html>
  );
}
