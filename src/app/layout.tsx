import { JetBrains_Mono } from "next/font/google";
import { GeistSans } from "geist/font/sans";
import "./globals.css";
import AppProviders from "@/next/AppProviders";
import { Footer } from "@/components/ui/footer";
import { Header } from "@/components/internal/header";
import Script from "next/script";
import React from "react";
import { Metadata, Viewport } from "next";
import { Agentation } from "agentation";
import { getRegistryStats } from "@/lib/registry-stats";
import {
  BILLING_EMAIL,
  DISCORD_URL,
  GITHUB_URL,
  LICENSE_URL,
  MENDSPIRE_URL,
  LINKEDIN_URL,
  NPM_URL,
  PACKAGE_VERSION,
  PUBLISHED_DATE,
  SITE_NAME,
  SITE_URL,
  UPDATED_DATE,
} from "@/lib/site-config";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const registryStats = getRegistryStats();
const BASE_URL = `${SITE_URL}/`;

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),

  // ─── Primary Meta ───────────────────────────────────────────────────────────
  title: {
    default: `${SITE_NAME} — React 19 & Next.js Component Library`,
    template: `%s | ${SITE_NAME}`,
  },
  description: `Future UI is a React 19 & Next.js component library with Tailwind CSS 4 & Framer Motion. Install ${registryStats.registryCount} free CLI components and ${registryStats.iconsCount}+ animated icons.`,

  // ─── Keywords ───────────────────────────────────────────────────────────────
  keywords: [
    "React 19 component library",
    "React UI library",
    "Next.js component library",
    "Tailwind CSS 4 UI components",
    "Framer Motion components",
    "Future UI",
    "futureuikit",
    "open source React components",
    "accessible UI components",
    "modern UI library",
    "React design system",
    "animated React components",
    "UI kit React",
    "TypeScript UI components",
  ],

  // ─── Authorship & Canonical ──────────────────────────────────────────────────
  authors: [{ name: "Aryan Hooda", url: GITHUB_URL }],
  creator: "Aryan Hooda",
  publisher: "MendSpire",
  category: "Technology",
  alternates: {
    canonical: "/",
  },

  // ─── Open Graph ─────────────────────────────────────────────────────────────
  openGraph: {
    type: "website",
    locale: "en_US",
    url: BASE_URL,
    siteName: SITE_NAME,
    title: `${SITE_NAME} — React 19 & Next.js Component Library`,
    description: `React 19 & Tailwind CSS 4 UI components for Next.js. ${registryStats.registryCount} free CLI components, ${registryStats.iconsCount}+ animated icons, and ${registryStats.colorThemesCount} color themes.`,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: `${SITE_NAME} — React 19 Component Library`,
        type: "image/png",
      },
    ],
  },

  // ─── Twitter / X Card ───────────────────────────────────────────────────────
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — React 19 & Next.js Component Library`,
    description: `Ship React 19 & Tailwind CSS 4 UIs fast. ${registryStats.registryCount} free CLI components + ${registryStats.iconsCount}+ animated icons with Framer Motion.`,
    images: ["/og-image.png"],
  },

  // ─── Icons ──────────────────────────────────────────────────────────────────
  icons: {
    icon: [
      { url: "/FUI.ico?v=2", sizes: "any" },
      { url: "/FUI.webp?v=2", type: "image/webp" },
      { url: "/icon-192.webp?v=2", sizes: "192x192", type: "image/webp" },
      { url: "/icon-512.webp?v=2", sizes: "512x512", type: "image/webp" },
    ],
    shortcut: "/FUI.webp?v=2",
    apple: "/FUI.webp?v=2",
  },

  // ─── Manifest ───────────────────────────────────────────────────────────────
  manifest: "/site.webmanifest",

  // ─── Robots ─────────────────────────────────────────────────────────────────
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  // ─── Verification ───────────────────────────────────────────────────────────
  verification: {
    google: "PrvjZ6MJSP4TCXj26hfV4wj7yqaQZLfk-DUaL8VE3Ok",
  },

  // ─── App Links & Classification ─────────────────────────────────────────────
  applicationName: SITE_NAME,
  referrer: "origin-when-cross-origin",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
  ],
};

// ─── JSON-LD Structured Data ──────────────────────────────────────────────────
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: SITE_NAME,
  alternateName: "futureuikit",
  applicationCategory: "DeveloperApplication",
  operatingSystem: "Web",
  url: SITE_URL,
  codeRepository: GITHUB_URL,
  sameAs: [GITHUB_URL, NPM_URL, DISCORD_URL, LINKEDIN_URL],
  description: `Future UI is a React 19 & Next.js component library built with Tailwind CSS 4 and Framer Motion, featuring ${registryStats.registryCount} free CLI components, ${registryStats.totalLibraryCount}+ total components, ${registryStats.iconsCount}+ animated icons, and ${registryStats.colorThemesCount}+ color themes.`,
  featureList: [
    `${registryStats.registryCount} free CLI-installable React 19 components`,
    `${registryStats.totalLibraryCount}+ total components and page sections`,
    `${registryStats.iconsCount}+ built-in animated icons via futureuikit/icons`,
    `${registryStats.colorThemesCount}+ built-in color themes across light and dark modes`,
    "Tailwind CSS 4 and Framer Motion native",
  ],
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  author: {
    "@type": "Person",
    name: "Aryan Hooda",
    url: GITHUB_URL,
    sameAs: [GITHUB_URL, LINKEDIN_URL],
  },
  publisher: {
    "@type": "Organization",
    "@id": MENDSPIRE_URL + "#organization",
    name: "MendSpire",
    url: MENDSPIRE_URL,
  },
  datePublished: PUBLISHED_DATE,
  dateModified: UPDATED_DATE,
  keywords:
    "React component library, React 19, Tailwind CSS 4, Framer Motion, Next.js UI components, futureuikit, open source",
  softwareVersion: PACKAGE_VERSION,
  license: LICENSE_URL,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script
          id="json-ld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Script
          id="dark-mode"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('fui-theme');var isDark=t?t==='dark':true;document.documentElement.classList.toggle('dark',isDark);document.documentElement.style.colorScheme=isDark?'dark':'light';}catch(_){document.documentElement.classList.add('dark');}})();`,
          }}
        />
      </head>
      <body
        className="antialiased bg-background text-foreground overflow-x-clip selection:bg-secondary/30"
        suppressHydrationWarning
      >
        <div className="fixed inset-0 noise-overlay z-100" aria-hidden="true" />
        <AppProviders>
          <div className="flex flex-col min-h-screen @container">
            <Header />
            {children}
            <Footer
              refundHref="/refunds"
              attribution={
                <span className="inline-flex flex-wrap gap-x-4 gap-y-2 text-sm">
                  <a href={MENDSPIRE_URL} className="font-medium text-foreground hover:underline underline-offset-4">
                    A product by MendSpire
                  </a>
                  <a href={"mailto:" + BILLING_EMAIL} className="text-muted-foreground hover:underline underline-offset-4">
                    {BILLING_EMAIL}
                  </a>
                </span>
              }
            />
          </div>
          {process.env.NODE_ENV === "development" && <Agentation />}
        </AppProviders>
      </body>
    </html>
  );
}