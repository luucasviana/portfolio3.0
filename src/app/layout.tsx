import type { Metadata, Viewport } from "next";
import { Geist, VT323, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "@/lib/site";
import { PREBOOT_SCRIPT } from "./_portfolio/motion";
import { InlineScript } from "./_portfolio/InlineScript";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

// Terminal theme fonts for the public portfolio (exposed as CSS variables only)
const vt323 = VT323({ weight: "400", subsets: ["latin"], variable: "--font-vt323" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jbmono" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  keywords: "sites, web, desenvolvimento, frontend, lucas viana, programador, lucasdev, front-end, website, portfólio, bubble, supabase, nextjs",
  authors: [{ name: "Lucas Viana" }],
  creator: "Lucas Viana",
};

export const viewport: Viewport = {
  themeColor: "#0a0e13",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-br" suppressHydrationWarning className={cn("font-sans", geist.variable, vt323.variable, jetbrainsMono.variable)}>
      <head>
        {/* Portfolio: sets html[data-motion] / html[data-boot] before first paint */}
        <InlineScript id="lv-preboot" html={PREBOOT_SCRIPT} />
      </head>
      <body>{children}</body>
    </html>
  );
}
