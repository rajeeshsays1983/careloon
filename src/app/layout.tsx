import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Sora } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "CARELUNE Health — Care continues",
    template: "%s · CARELUNE Health",
  },
  description:
    "Clinical rehabilitation technology for patient onboarding, multidisciplinary coordination and longitudinal recovery.",
  applicationName: "CARELUNE Health",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "CARELUNE",
  },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    title: "CARELUNE Health — Care continues",
    description:
      "Clinical rehabilitation technology and Digital PMR Twin infrastructure.",
    siteName: "CARELUNE Health",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b2545",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${sora.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
