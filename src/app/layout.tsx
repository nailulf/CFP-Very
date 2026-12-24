import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Source_Serif_4, IBM_Plex_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { SiteChrome } from "@/components/layout/SiteChrome";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import { SITE_NAME, SITE_URL } from "@/lib/structured-data";

// Plus Jakarta Sans was drawn by Tokotype for the city of Jakarta — the
// house face. Source Serif 4 italic carries the few editorial lines
// (service quotes); IBM Plex Mono sets labels, figures and overlines.
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
});
const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  style: ["italic"],
  weight: ["400", "600"],
  variable: "--font-source-serif",
});
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-plex-mono",
});

// The homepage's title and description, and the fallback for pages without their own.
const SITE_TITLE = `${SITE_NAME}: Pelatihan & Konsultasi Keuangan Bersama CFP®`;
const SITE_DESCRIPTION =
  "Aditya Very Cleverina, CFP®, perencana keuangan untuk pelatihan keuangan karyawan serta konsultasi pribadi, pasangan, dan keluarga.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  // No canonical here: child pages inherit it, which would mark them all as
  // copies of the homepage. Each public page sets its own.
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "id_ID",
    url: "https://www.temantumbuh.com",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
  },
  other: {
    "google-adsense-account": "ca-pub-6515526325251643",
  },
  icons: {
    icon: [{ url: '/icon_1.png?v=2', type: 'image/png', sizes: '192x192' }],
    shortcut: [{ url: '/icon_1.png?v=2', type: 'image/png' }],
    apple: [{ url: '/icon_1.png?v=2', type: 'image/png', sizes: '180x180' }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // The font variables must live on <html>, not <body>: globals.css declares
    // `--font-sans: var(--font-jakarta)` inside @theme, which Tailwind emits on
    // :root. A variable defined on <body> is not visible at :root, so the
    // reference silently fails to resolve and font-sans falls back to the
    // default ui-sans-serif stack.
    <html
      lang="id"
      className={`${jakarta.variable} ${sourceSerif.variable} ${plexMono.variable} scroll-smooth`}
    >
      <body className="font-sans antialiased">
        <GoogleAnalytics />
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6515526325251643"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
