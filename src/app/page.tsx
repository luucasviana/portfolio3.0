import type { Metadata } from "next";
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "@/lib/site";
import { PROFILE, SOCIALS } from "./_portfolio/content";
import PortfolioClient from "./PortfolioClient";

// Link previews (WhatsApp, LinkedIn, X…); the image comes from app/opengraph-image.png
export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "/",
    siteName: "Lucas Viana",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

// Structured data for search engines (schema.org Person)
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: PROFILE.name,
  jobTitle: PROFILE.subtitle,
  description: PROFILE.description,
  url: SITE_URL,
  sameAs: [SOCIALS.linkedin, SOCIALS.instagram],
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <PortfolioClient />
    </>
  );
}
