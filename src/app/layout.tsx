import type { Metadata } from "next";
import { Bebas_Neue, Inter } from "next/font/google";
import "./globals.css";
import { SmoothScroll } from "@/components/SmoothScroll";
import { SmokeOverlay } from "@/components/SmokeOverlay";
import { PullCordLamp } from "@/components/PullCordLamp";
import { HoverEffects } from "@/components/HoverEffects";

const display = Bebas_Neue({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-display",
  display: "swap",
});

const sans = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Harshvardhan Aman — AI Systems & Software Engineer",
    template: "%s · Harshvardhan Aman",
  },
  description:
    "Portfolio of Harshvardhan Aman featuring Digital Student Path, Harvish RAG AI Representative, IIT Patna campus life, travel archive, and engineering notes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-mood="obsidian"
      suppressHydrationWarning
      className={`${sans.variable} ${display.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var m=localStorage.getItem('hv-knight-mood');if(m==='obsidian'||m==='graphite'||m==='navy'){document.documentElement.setAttribute('data-mood',m);}}catch(e){}`,
          }}
        />
      </head>
      <body>
        <SmokeOverlay />
        <PullCordLamp />
        <HoverEffects />
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
