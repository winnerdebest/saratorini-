import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Newsreader, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import { NavigationProgress } from "@/components/NavigationProgress";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  variable: "--font-ibm-plex-sans",
  weight: ["400", "500", "600", "700"],
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-ibm-plex-mono",
  weight: ["400", "500", "600"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const viewport: Viewport = {
  themeColor: "#0E1B33",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Santorini — Passport, Visa & Flight Booking Agency",
    template: "%s | Santorini Passport & Travel",
  },
  description:
    "Apply online for your Santorini Passport, international passport renewals, travel visas, and airline bookings. Reviewed first, pay later by invoice.",
  applicationName: "Santorini Passport & Travel Agency",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    shortcut: "/favicon.ico",
    apple: "/apple-icon.png",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "Santorini Passport & Travel Agency",
    title: "Santorini — Passports, Travel Visas & International Flights",
    description:
      "Submit your Santorini Passport application, visa documents, or flight booking request online. Reviewed first, pay later by invoice inside your private portal.",
    images: [
      {
        url: "/opengraph-image.png",
        width: 1200,
        height: 630,
        alt: "Santorini Passport & Travel Agency — Passports, Travel Visas & International Flights",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Santorini — Passports, Travel Visas & International Flights",
    description:
      "Apply online for your Santorini Passport, international travel visas, and flights. Reviewed first, pay only once approved.",
    images: ["/opengraph-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${ibmPlexSans.variable} ${ibmPlexMono.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-paper text-ink antialiased">
        <Suspense fallback={null}>
          <NavigationProgress />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
