import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { MotionProvider } from "@/components/motion-provider";
import { Preloader, PRELOADER_SCRIPT } from "@/components/preloader";
import "./globals.css";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: "600", // the only display weight the site uses; each extra weight is another font download
  variable: "--font-cormorant",
});

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: { default: "Red Dragon Hotel", template: "%s · Red Dragon Hotel" },
  description: "Rooms and suites with a sense of occasion. Book direct at Red Dragon Hotel.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: the preloader script adds data-intro to <html> before React hydrates
    <html lang="en" className={`${display.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PRELOADER_SCRIPT }} />
      </head>
      <body className="font-sans antialiased">
        <Preloader />
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
