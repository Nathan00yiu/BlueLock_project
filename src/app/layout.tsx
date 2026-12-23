import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
  variable: "--font-display",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "BLUE LOCK // PEAK MOMENTS",
  description:
    "Interactive monochrome manga tribute showcasing Blue Lock's peak ego moments with WebGL particle auras and kinetic scroll choreography.",
};

export const viewport: Viewport = {
  themeColor: "#050507",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${barlowCondensed.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="bg-pitch text-manga-white antialiased selection:bg-ego-cyan selection:text-pitch overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
