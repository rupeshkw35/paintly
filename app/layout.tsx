import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import rawContent from "@/data/content.json";
import type { ContentData } from "@/data/type";
import "./globals.css";

const content: ContentData = rawContent;

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: content.Paintly.metadata.title,
  description: content.Paintly.metadata.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full scroll-smooth antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
