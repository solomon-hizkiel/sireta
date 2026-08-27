import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Sans, Noto_Sans_Ethiopic } from "next/font/google";
import { Footer } from "@/components/Footer";
import { LanguageProvider } from "@/components/language-provider";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const noto = Noto_Sans({
  variable: "--font-noto",
  subsets: ["cyrillic", "latin"],
  weight: ["400", "600", "700"],
});

const ethiopic = Noto_Sans_Ethiopic({
  variable: "--font-ethiopic",
  subsets: ["ethiopic"],
  weight: ["400", "600", "700"],
});

export const metadata: Metadata = {
  title: "Sireta — Financial Security Risk Co-Pilot",
  description: "Verify suspicious messages, payments, and mule-ring patterns before you act.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${noto.variable} ${ethiopic.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[#0b132b] font-sans text-slate-100">
        <LanguageProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </LanguageProvider>
      </body>
    </html>
  );
}
