import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { SmoothScroll } from "@/components/SmoothScroll";
import { GothamSky } from "@/components/GothamSky";
import { SmokeOverlay } from "@/components/SmokeOverlay";
import { PullCordLamp } from "@/components/PullCordLamp";
import { HoverEffects } from "@/components/HoverEffects";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Harshvardhan Aman — Portfolio",
    template: "%s · Harshvardhan Aman",
  },
  description:
    "Personal portfolio of Harshvardhan Aman featuring Digital Student Path, Harvish, IIT Patna campus life, travel photography, and essays.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-mood="gotham"
      suppressHydrationWarning
      className={`${sans.variable} ${display.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var m=localStorage.getItem('hv-royal-mood-v2');if(m==='gotham'||m==='plum'||m==='forest'){document.documentElement.setAttribute('data-mood',m);}}catch(e){}`,
          }}
        />
      </head>
      <body>
        <GothamSky />
        <SmokeOverlay />
        <PullCordLamp />
        <HoverEffects />
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
