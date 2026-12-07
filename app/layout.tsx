import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { siteConfig } from "@/lib/site-config";
import { CartProvider } from "@/components/cart-provider";
import { CookieConsent } from "@/components/cookie-consent";
import { AuthRecoveryRedirect } from "@/components/auth-recovery-redirect";
import MetaPixel from "@/components/MetaPixel";
import { PageBackButton } from "@/components/page-back-button";
import { LocaleProvider } from "@/components/locale-provider";
import { getRequestLocale } from "@/lib/server-locale";
import { organizationSchema, websiteSchema } from "@/lib/seo";

export const metadata: Metadata = {
  title: {
    default: siteConfig.meta.title,
    template: "%s | LNC SPORTS",
  },
  description: siteConfig.meta.description,
  metadataBase: new URL(siteConfig.siteUrl),
  applicationName: "LNC SPORTS",
  openGraph: {
    title: siteConfig.meta.title,
    description: siteConfig.meta.description,
    url: siteConfig.siteUrl,
    siteName: "LNC SPORTS",
    locale: "es_MX",
    type: "website",
    images: [{ url: "/hero/atardecer-desktop.webp", alt: "LNC SPORTS" }],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.meta.title,
    description: siteConfig.meta.description,
    images: ["/hero/atardecer-desktop.webp"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  // Verificación de Search Console / Bing Webmaster: basta con definir la variable de entorno
  // (GOOGLE_SITE_VERIFICATION / BING_SITE_VERIFICATION) en Vercel y volver a desplegar.
  verification: {
    ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}),
    ...(process.env.BING_SITE_VERIFICATION ? { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } } : {}),
  },
  formatDetection: { telephone: false },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const locale = await getRequestLocale();
  return (
    <html lang={locale === "es" ? "es-MX" : locale === "zh" ? "zh-CN" : "en"} suppressHydrationWarning>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema()) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema()) }} />
        <MetaPixel />
        <CartProvider>
          <LocaleProvider locale={locale}>
            <AuthRecoveryRedirect />
            <div className="shell">
              <Header />
              <main className="page-wrap">
                <PageBackButton />
                {children}
              </main>
              <Footer />
              <CookieConsent />
            </div>
          </LocaleProvider>
        </CartProvider>
      </body>
    </html>
  );
}
