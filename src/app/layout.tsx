import type { Metadata, Viewport } from "next";
import {
  Manrope,
  DM_Serif_Display,
  Inter,
  Noto_Sans_Devanagari,
  Noto_Sans_Tamil,
  Noto_Sans_Gujarati,
  Noto_Sans_Bengali,
  Noto_Sans_Kannada,
  Noto_Sans_Gurmukhi,
} from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
  weight: ["300", "400", "500", "600", "700", "800"],
});

const dmSerifDisplay = DM_Serif_Display({
  variable: "--font-serif",
  subsets: ["latin"],
  display: "swap",
  weight: "400",
  style: ["normal", "italic"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
  weight: ["300", "400", "500", "600"],
});

const notoSansDevanagari = Noto_Sans_Devanagari({
  variable: "--font-devanagari",
  subsets: ["devanagari"],
  display: "swap",
  weight: ["400", "500", "600"],
});

const notoSansTamil = Noto_Sans_Tamil({
  variable: "--font-tamil",
  subsets: ["tamil"],
  display: "swap",
  weight: ["400", "500", "600"],
});

const notoSansGujarati = Noto_Sans_Gujarati({
  variable: "--font-gujarati",
  subsets: ["gujarati"],
  display: "swap",
  weight: ["400", "500", "600"],
});

const notoSansBengali = Noto_Sans_Bengali({
  variable: "--font-bengali",
  subsets: ["bengali"],
  display: "swap",
  weight: ["400", "500", "600"],
});

const notoSansKannada = Noto_Sans_Kannada({
  variable: "--font-kannada",
  subsets: ["kannada"],
  display: "swap",
  weight: ["400", "500", "600"],
});

const notoSansGurmukhi = Noto_Sans_Gurmukhi({
  variable: "--font-gurmukhi",
  subsets: ["gurmukhi"],
  display: "swap",
  weight: ["400", "500", "600"],
});

export const viewport: Viewport = {
  themeColor: "#F5F0E8",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "Baatchit — Real conversations. New perspectives.",
  description:
    "Talk to strangers across India about anything. Any language. Any topic. Always real.",
  keywords: [
    "stranger conversations",
    "multilingual India",
    "meaningful dialogue",
    "baatchit",
    "talk to strangers",
    "indian languages",
  ],
  authors: [{ name: "Baatchit" }],
  openGraph: {
    title: "Baatchit — Real conversations. New perspectives.",
    description:
      "Talk to strangers across India about anything. Any language. Any topic. Always real.",
    type: "website",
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
      className={`${manrope.variable} ${dmSerifDisplay.variable} ${inter.variable} ${notoSansDevanagari.variable} ${notoSansTamil.variable} ${notoSansGujarati.variable} ${notoSansBengali.variable} ${notoSansKannada.variable} ${notoSansGurmukhi.variable} antialiased`}
    >
      <body className="min-h-screen bg-[#F5F0E8] text-[#1A1A1A] font-sans overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
