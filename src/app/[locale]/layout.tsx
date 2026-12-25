import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { fontVariables } from "@/lib/fonts";
import "../globals.css";
import { isLocale, locales, localeMeta } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n";
import { getPageContent, getSiteSettings, getVehicles, assetUrl } from "@/lib/data/public";
import { getSections } from "@/lib/data/content";
import { buildMetadata, getSiteUrl, jsonLd } from "@/lib/seo";
import { ORIGINAL_LOGO } from "@/components/site/logo";
import { PageWhatsAppProvider } from "@/components/site/page-whatsapp";
import { InquiryProvider } from "@/components/inquiry/provider";
import { inquiryVehicle } from "@/components/inquiry/vehicle";
import { activeServices } from "@/lib/inquiry/services";
import { CompareTray } from "@/components/compare/compare-tray";
import { Tracker } from "@/components/site/tracker";
import { siteMenus } from "@/components/site/menus";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { FloatingWhatsApp } from "@/components/site/floating-whatsapp";
import { MotionProvider } from "@/components/site/motion-provider";

// Static HTML, refreshed immediately after any admin change and at least every five
// minutes, so scheduled articles appear and ended offers disappear on time.
export const revalidate = 300;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: "#0b0b0d",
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
  const [settings, footer, siteUrl, vehicles, sections] = await Promise.all([
    getSiteSettings(),
    getPageContent("footer", locale),
    getSiteUrl(),
    getVehicles(locale),
    getSections(locale),
  ]);
  const logoUrl = assetUrl(settings.general.logoPath);
  const { social, contact, general } = settings;
  const vehicleNames = Object.fromEntries(vehicles.map((v) => [v.slug, v.name]));
  const wa = dict.content.whatsapp;
  const menus = siteMenus(locale, dict, sections);

  const organization = {
    "@context": "https://schema.org",
    "@type": "AutoRental",
    name: general.companyName,
    url: `${siteUrl}/${locale}`,
    logo: logoUrl ?? `${siteUrl}${ORIGINAL_LOGO}`,
    image: logoUrl ?? `${siteUrl}${ORIGINAL_LOGO}`,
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
      className={`${fontVariables} site`}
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
          <PageWhatsAppProvider number={contact.whatsappNumber} messages={dict.whatsapp} vehicles={vehicleNames}
            sections={{ faq: wa.faq, services: wa.services, blog: wa.blog, destinations: wa.destinations, offers: wa.offers, compare: wa.compare, "find-my-car": wa.find, gallery: wa.gallery }}>
          <InquiryProvider locale={locale} t={dict.inquiry} vehicles={vehicles.map((v) => inquiryVehicle(v, dict))}
            services={activeServices(settings.inquiry.disabledServices)} whatsappNumber={contact.whatsappNumber}>
          <Header
            locale={locale}
            labels={dict.nav}
            navLabels={dict.content.nav}
            links={menus.main}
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
            links={menus.footer}
            logoUrl={logoUrl}
          />
          {settings.analytics.enabled && <Tracker locale={locale} />}
          <CompareTray locale={locale} vehicles={vehicleNames} t={dict.content.compare} />
          <FloatingWhatsApp label={dict.whatsapp.floating} />
          </InquiryProvider>
          </PageWhatsAppProvider>
        </MotionProvider>
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(organization)} />
      </body>
    </html>
  );
}
