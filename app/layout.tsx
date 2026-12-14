import type React from "react"
import type { Metadata } from "next"
import { Manrope } from "next/font/google"
import "./globals.css"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"
import { Suspense } from "react"
import { serializeJsonLd } from "@/lib/json-ld"
import { klientAdsense } from "@/lib/reklamy"
import Script from "next/script"

const adsenseClient = klientAdsense()

// latin-ext jest niezbędny dla polskich diakrytyków (ą, ę, ż, ó...) —
// bez niego przeglądarka renderuje je z fontu zastępczego.
const manrope = Manrope({
  subsets: ["latin", "latin-ext"],
  display: "swap",
  variable: "--font-manrope",
})

export const metadata: Metadata = {
  metadataBase: new URL("https://czypolskafirma.pl"),
  title: {
    default: "CzyPolskaFirma: sprawdź, czy firma jest polska",
    template: "%s | CzyPolskaFirma.pl",
  },
  description: "Sprawdź, czy marka jest polska. Pochodzenie kapitału i ostateczny właściciel ponad 1500 firm i marek działających w Polsce, od sklepów po banki.",
  // Uwaga: bez globalnego `alternates.canonical` — każda strona ustawia canonical na samą siebie.
  // Uwaga: bez `keywords` — Google ignoruje meta keywords, to tylko szum.
  // Bez `url`: og:url z layoutu dziedziczyły wszystkie strony bez własnego openGraph
  // (/blog, /metodologia, /o-projekcie, /companies), więc udostępnienie ich na Facebooku
  // wskazywało stronę główną. Bez og:url platformy biorą adres strony albo canonical.
  openGraph: {
    title: "CzyPolskaFirma: sprawdź pochodzenie kapitału firmy",
    description: "Wybieraj świadomie. Sprawdź, czy firma jest polska oraz jaka jest jej struktura właścicielska.",
    type: "website",
    locale: "pl_PL",
    siteName: "CzyPolskaFirma",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 510,
        alt: "CzyPolskaFirma Banner",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "CzyPolskaFirma: sprawdź pochodzenie kapitału firmy",
    description: "Wybieraj świadomie. Sprawdź, czy firma jest polska oraz jaka jest jej struktura właścicielska.",
    creator: "@CzyPolskaFirma",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: "/icon.png",
    apple: "/icon.png",
  },
  // Weryfikacja witryny w AdSense (metoda „tag meta”), gdy reklamy są włączone.
  ...(adsenseClient ? { other: { "google-adsense-account": adsenseClient } } : {}),
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://czypolskafirma.pl/#website",
        "name": "CzyPolskaFirma",
        "url": "https://czypolskafirma.pl",
        "description": "Niezależna baza danych polskiego kapitału i struktury właścicielskiej firm.",
        "potentialAction": {
          "@type": "SearchAction",
          "target": "https://czypolskafirma.pl/szukaj?q={search_term_string}",
          "query-input": "required name=search_term_string"
        }
      },
      {
        "@type": "Organization",
        "@id": "https://czypolskafirma.pl/#organization",
        "name": "CzyPolskaFirma",
        "url": "https://czypolskafirma.pl",
        "logo": "https://czypolskafirma.pl/logo.png",
        "foundingDate": "2023",
        "description": "Niezależny projekt obywatelski promujący patriotyzm gospodarczy poprzez dostarczanie sprawdzonych informacji o pochodzeniu kapitału przedsiębiorstw działających w Polsce.",
        "sameAs": [
          "https://x.com/czypolskafirma"
        ]
      }
    ]
  }

  return (
    <html lang="pl-PL" className={`${manrope.variable} antialiased`} suppressHydrationWarning>
      <head>
        <script defer src="https://cloud.umami.is/script.js" data-website-id="d7fcfe14-5859-4a38-9101-1ea0565f2b4e"></script>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(websiteJsonLd) }}
        />
      </head>
      <body className="font-sans" suppressHydrationWarning>
        <Header />
        {children}
        <Footer />
        <Analytics />
        <SpeedInsights />
        {/* Google AdSense (i jego komunikat o zgodach RODO) — tylko gdy w data/reklamy.json jest
            identyfikator wydawcy. Przez next/script, bo skrypt dopisuje własne tagi do <head>
            i jako zwykły <script> w <head> psuł hydratację Reacta. */}
        {adsenseClient && (
          <Script
            id="adsense"
            async
            strategy="afterInteractive"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}`}
            crossOrigin="anonymous"
          />
        )}
      </body>
    </html>
  )
}
