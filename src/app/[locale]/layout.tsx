import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { IBM_Plex_Sans_Arabic, Manrope } from "next/font/google";
import "../globals.css";
import { isLocale, locales, localeMeta } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n";
import { getPageContent, getSiteSettings, assetUrl } from "@/lib/data/public";
import { buildMetadata, getSiteUrl, jsonLd } from "@/lib/seo";
import { buildWhatsAppUrl, generalWhatsAppMessage } from "@/lib/whatsapp";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { FloatingWhatsApp } from "@/components/site/floating-whatsapp";
import { MotionProvider } from "@/components/site/motion-provider";

const manrope = Manrope({
  subsets: ["latin", "latin-ext"],
  variable: "--font-manrope",
  display: "swap",
});

const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-plex-arabic",
  display: "swap",
});

// Static HTML, refreshed hourly and immediately after any admin change.
export const dynamic = "force-static";
export const revalidate = 3600;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: "#0d0e11",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return buildMetadata({ locale, path: "" });
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const [settings, footer, siteUrl] = await Promise.all([
    getSiteSettings(),
    getPageContent("footer", locale),
    getSiteUrl(),
  ]);
  const whatsappUrl = buildWhatsAppUrl(settings.contact.whatsappNumber, generalWhatsAppMessage(dict));
  const logoUrl = assetUrl(settings.general.logoPath);
  const { social, contact, general } = settings;

  const organization = {
    "@context": "https://schema.org",
    "@type": "AutoRental",
    name: general.companyName,
    url: `${siteUrl}/${locale}`,
    ...(logoUrl ? { logo: logoUrl, image: logoUrl } : {}),
    telephone: `+${contact.whatsappNumber}`,
    ...(contact.email ? { email: contact.email } : {}),
    ...(contact.address ? { address: contact.address } : {}),
    sameAs: Object.values(social).filter(Boolean),
    contactPoint: {
      "@type": "ContactPoint",
      telephone: `+${contact.whatsappNumber}`,
      contactType: "customer service",
      availableLanguage: ["Turkish", "Arabic", "English"],
    },
  };

  return (
    <html
      lang={localeMeta[locale].htmlLang}
      dir={localeMeta[locale].dir}
      className={`${manrope.variable} ${plexArabic.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only z-[60] rounded-xs bg-gold px-4 py-2 text-ink focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
        >
          {dict.nav.skipToContent}
        </a>
        <MotionProvider>
          <Header
            locale={locale}
            labels={dict.nav}
            whatsappUrl={whatsappUrl}
            logoUrl={logoUrl}
            companyName={general.companyName}
          />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer
            locale={locale}
            dict={dict}
            settings={settings}
            content={footer}
            whatsappUrl={whatsappUrl}
            logoUrl={logoUrl}
          />
          <FloatingWhatsApp href={whatsappUrl} label={dict.whatsapp.floating} />
        </MotionProvider>
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(organization)} />
      </body>
    </html>
  );
}
