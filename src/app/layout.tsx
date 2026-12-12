import type { Metadata, Viewport } from "next";
import { Inter, Fraunces } from "next/font/google";
import "./globals.css";
import { SITE } from "@/config/site";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AppProviders } from "@/components/providers/AppProviders";
import { JsonLd } from "@/components/seo/JsonLd";
import { organizationSchema } from "@/lib/seo/schema";

const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });
const fraunces = Fraunces({ subsets: ["latin"], display: "swap", variable: "--font-fraunces", weight: ["600", "700"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.homeTitle, template: `%s` },
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.name, url: SITE.url }],
  creator: SITE.name,
  publisher: SITE.name,
  formatDetection: { telephone: false, email: false, address: false },
  alternates: {
    canonical: "/",
    languages: { "it-IT": "/", "x-default": "/" },
    types: { "application/rss+xml": [{ url: "/feed.xml", title: `Blog di ${SITE.name}` }] },
  },
  openGraph: { type: "website", locale: SITE.locale, siteName: SITE.name, url: SITE.url },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  verification: {
    google: SITE.verification.google || undefined,
    other: SITE.verification.bing ? { "msvalidate.01": SITE.verification.bing } : undefined,
  },
  icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }], apple: "/apple-icon.png" },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfaf7" },
    { media: "(prefers-color-scheme: dark)", color: "#12161c" },
  ],
};

/** Applies theme + high contrast before first paint (no flash, no CLS). */
const themeScript = `(function(){try{var s=JSON.parse(localStorage.getItem('paroli:settings')||'{}');var t=s.theme||'system';var d=t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);var c=document.documentElement.classList;if(d)c.add('dark');if(s.highContrast)c.add('hc');if(s.keyboard===false)c.add('no-kbd');}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" className={`${inter.variable} ${fraunces.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {SITE.plausibleDomain ? (
          <script defer data-domain={SITE.plausibleDomain} src="https://plausible.io/js/script.js" />
        ) : null}
        <JsonLd data={organizationSchema()} />
      </head>
      <body className="min-h-dvh flex flex-col">
        <a href="#contenuto" className="sr-only-focusable fixed left-3 top-3 z-50 rounded-lg bg-[var(--card)] px-3 py-2 shadow">
          Vai al contenuto
        </a>
        <AppProviders>
          <Header />
          <main id="contenuto" className="flex-1">
            {children}
          </main>
          <Footer />
        </AppProviders>
      </body>
    </html>
  );
}
