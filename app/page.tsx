
import type { Metadata } from "next";
import HomeClient from "./HomeClient";

const siteUrl = "https://bigdealz.org";
const iconUrl = `${siteUrl}/icon.svg`;

const socialLinks = [
  "https://www.instagram.com/bigdealzorg/?hl=en",
  "https://www.facebook.com/bigdealzqa/",
];

// SEO Metadata Configuration
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: "Best Supermarket Deals & Daily Offers in Qatar | Big Dealz",
  description:
    "Discover the latest supermarket offers, flyers and daily discounts in Qatar. Compare deals from LuLu, Carrefour, Safari, Al Meera and more with Big Dealz.",

  keywords: [
    "Big Dealz Qatar",
    "Qatar deals",
    "Doha supermarket offers",
    "Carrefour Qatar promotions",
    "LuLu Hypermarket deals",
    "Qatar grocery discounts",
    "Al Meera offers",
    "Safari Qatar offers",
    "Monoprix Qatar offers",
    "Qatar flyers and promotions",
    "Supermarket discounts Doha",
  ],

  authors: [{ name: "Quantlogics" }],
  creator: "Big Dealz",
  publisher: "Big Dealz",

  alternates: {
    canonical: "/",
  },

  // Use your actual SVG icon instead of a PNG logo
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },

  openGraph: {
    title: "Big Dealz Qatar | Best Supermarket Deals & Offers",
    description:
      "Find daily discounts, supermarket promotions and flyers from Qatar's leading retailers, all in one place.",
    url: siteUrl,
    siteName: "Big Dealz Qatar",
    locale: "en_QA",
    type: "website",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Big Dealz - Supermarket Deals in Qatar",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Big Dealz Qatar | Supermarket Deals & Discounts",
    description:
      "Discover daily grocery deals and supermarket offers across Qatar.",
    images: ["/og-image.jpg"],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
};

export default function Home() {
  // Structured data for Google Search
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: "Big Dealz",
        url: siteUrl,
        logo: {
          "@type": "ImageObject",
          url: iconUrl,
        },
        sameAs: socialLinks,
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        name: "Big Dealz Qatar",
        url: siteUrl,
        description:
          "Daily supermarket deals, flyers and promotions across Doha and Qatar.",
        publisher: {
          "@id": `${siteUrl}/#organization`,
        },
        inLanguage: "en",
        potentialAction: {
          "@type": "SearchAction",
          target: `${siteUrl}/deals?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <HomeClient />
    </>
  );
}
