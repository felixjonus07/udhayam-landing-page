import type { Metadata } from "next";
import {
  Cinzel,
  Space_Grotesk,
} from "next/font/google";
import "./globals.css";

const cinzel = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "UDHAYAM — Coming On Feb 2K27",
  description:
    "KIT - Kalaignarkarunanidhi Institute of Technology, Coimbatore presents UDHAYAM. Coming on 26 & 27 Feb 2027.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cinzel.variable} ${spaceGrotesk.variable} h-full antialiased`}
    >
      <body className="h-full bg-[#05050b] text-white font-sans overflow-hidden">
        {children}
      </body>
    </html>
  );
}
