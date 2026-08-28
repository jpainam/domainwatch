import type { Metadata, Viewport } from "next";
import { DM_Sans, Geist_Mono } from "next/font/google";

import Providers from "@/components/providers";
import "../globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Domainwatch — we'll watch that domain so you don't have to",
  description:
    "Tell us the domain you're waiting on. We'll email you the moment it expires, enters deletion, or becomes available. $5 a year.",
};

export const viewport: Viewport = {
  themeColor: "#2b2b2b",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // The font variables live on <html> because the base layer sets
    // font-family there; scoping them to <body> leaves that rule invalid.
    <html
      lang="en"
      suppressHydrationWarning
      className={`${dmSans.variable} ${geistMono.variable}`}
    >
      {/* `dark` is pinned on the body: this product has one look, and the
          `.dark *` variant makes it win regardless of the system setting. */}
      <body className="antialiased dark">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
