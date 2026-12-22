import Image from "next/image";
import Link from "next/link";
import { getDestinations, getGallery, getPosts, type PostView } from "@/lib/data/content";
import { getCategoryNames, getSiteSettings, getVehicles } from "@/lib/data/public";
import { renderBody } from "@/lib/content/render";
import { getDictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import { fmt, formatDate } from "@/lib/i18n/format";
import { breadcrumbLd, faqLd, getSiteUrl, jsonLd } from "@/lib/seo";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { PageWhatsAppMessage } from "@/components/site/page-whatsapp";
import { Accordion } from "./accordion";
import { Breadcrumbs } from "./breadcrumbs";
import { PhotoCredit } from "./credit";
import { DestinationCard } from "./destination-card";
import { GalleryGrid } from "./gallery-grid";
import { PostCard } from "./post-card";
import { ReadingProgress, ShareLinks, Toc } from "./reading";
import { pickVehicles, RelatedSection, RelatedVehicles, SourceList } from "./related";
import { WhatsAppBand } from "./whatsapp-band";

const DAY = 24 * 60 * 60 * 1000;

export async function ArticleView({ post, locale }: { post: PostView; locale: Locale }) {
  const dict = getDictionary(locale);
  const { blog: t, whatsapp, nav, common } = dict.content;
  const [posts, destinations, vehicles, gallery, settings, categories, siteUrl] = await Promise.all([
    getPosts(locale), getDestinations(locale), getVehicles(locale), getGallery(locale), getSiteSettings(), getCategoryNames(locale), getSiteUrl(),
  ]);
  const number = settings.contact.whatsappNumber;
  const message = post.whatsappMessage || fmt(whatsapp.post, { title: post.title });
  const whatsappUrl = buildWhatsAppUrl(number, message);
  const { html, toc } = renderBody(post.body, { locale, posts, destinations, vehicles, whatsappUrl, creditLabel: common.photo });
  const showToc = toc.filter((e) => e.level === 2).length > 2;

  const others = posts.filter((p) => p.id !== post.id);
  const chosen = post.relatedIds.flatMap((id) => others.find((p) => p.id === id) ?? []);
  const related = [...chosen, ...others.filter((p) => !chosen.includes(p) && p.category?.id === post.category?.id)].slice(0, 3);
  const places = post.destinationIds.flatMap((id) => destinations.find((d) => d.id === id) ?? []).slice(0, 3);
  const photos = gallery.filter((g) => g.postId === post.id);
  const updated = post.publishedAt && Date.parse(post.updatedAt) - Date.parse(post.publishedAt) > DAY;

  const path = `/${locale}/blog/${post.slug}`;
  const crumbs = [{ name: dict.nav.home, path: `/${locale}` }, { name: nav.blog, path: `/${locale}/blog` }, { name: post.title, path }];
  const absolute = (url: string) => (url.startsWith("/") ? `${siteUrl}${url}` : url);
  const articleLd = {
    "@context": "https://schema.org", "@type": "Article", headline: post.title, description: post.excerpt, inLanguage: locale, mainEntityOfPage: `${siteUrl}${path}`,
    ...(post.coverUrl ? { image: [absolute(post.coverUrl)] } : {}),
    ...(post.publishedAt ? { datePublished: post.publishedAt } : {}),
    dateModified: post.updatedAt,
    author: { "@type": "Organization", name: settings.general.companyName, url: `${siteUrl}/${locale}/about` },
    publisher: { "@type": "Organization", name: settings.general.companyName, logo: { "@type": "ImageObject", url: `${siteUrl}/brand/fumes-logo-1280w.png` } },
  };

  return (
    <>
      <PageWhatsAppMessage message={message} />
      <ReadingProgress target="article-body" />
      <article data-track={`post:${post.key}`} className="bg-white pt-28 pb-16 md:pt-36 md:pb-24">
        <header className="container-x">
          <Breadcrumbs items={crumbs} label={nav.breadcrumb} />
          <div className="mt-10 max-w-4xl md:mt-14">
            {post.category && <Link href={`/${locale}/blog?category=${post.category.slug}`} className="text-sm font-semibold text-muted hover:text-coal hover:underline">{post.category.name}</Link>}
            <h1 className="font-display mt-4 text-[length:var(--text-headline)] leading-[var(--text-headline--line-height)] text-balance">{post.title}</h1>
            {post.excerpt && <p className="mt-6 max-w-3xl text-lg leading-relaxed text-muted md:text-xl">{post.excerpt}</p>}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-x-10 gap-y-2 text-sm text-muted">
              <p>
                {post.publishedAt && <>{t.published}: <time dateTime={post.publishedAt}>{formatDate(post.publishedAt, locale)}</time><span aria-hidden> · </span></>}
                {updated && <>{t.updated}: <time dateTime={post.updatedAt}>{formatDate(post.updatedAt, locale)}</time><span aria-hidden> · </span></>}
                {fmt(t.minutes, { n: post.minutes })}
              </p>
              <ShareLinks title={post.title} labels={t} />
            </div>
          </div>
        </header>
        {post.coverUrl && (
          <figure className="mt-8 mx-auto max-w-[88rem] md:px-10 xl:px-16 md:mt-10">
            <div className="relative aspect-[3/2] overflow-hidden bg-mist md:aspect-[21/9]">
              <Image src={post.coverUrl} alt={post.coverAlt} fill priority quality={80} sizes="(min-width: 768px) 92vw, 100vw" className="object-cover" />
            </div>
            <figcaption className="max-md:px-5"><PhotoCredit label={common.photo} credit={post.coverCredit} url={post.coverCreditUrl} className="mt-2" /></figcaption>
          </figure>
        )}
        <div className="container-x mt-12 grid gap-10 md:mt-16 lg:grid-cols-12 lg:gap-14">
          {showToc && (
            <aside className="lg:col-span-3">
              <details className="border-y border-coal/12 py-4 lg:hidden">
                <summary className="min-h-8 cursor-pointer font-semibold">{t.toc}</summary>
                <ol className="mt-3 space-y-1">{toc.filter((e) => e.level === 2).map((e) => <li key={e.id}><a href={`#${e.id}`} className="block py-1.5 text-muted">{e.text}</a></li>)}</ol>
              </details>
              <Toc entries={toc} title={t.toc} className="hidden lg:sticky lg:top-32 lg:block" />
            </aside>
          )}
          <div className={showToc ? "min-w-0 lg:col-span-8" : "min-w-0 lg:col-span-8 lg:col-start-3"}>
            <div id="article-body" className="rich-content max-w-[46rem] text-[1.0625rem] text-coal/90 md:text-lg" dangerouslySetInnerHTML={{ __html: html }} />
            <div className="max-w-[46rem]">
              {post.faqs.length > 0 && (
                <section className="mt-16">
                  <h2 className="text-2xl font-semibold">{t.faqs}</h2>
                  <Accordion className="mt-6" items={post.faqs.map((f, i) => ({ id: String(i), question: f.q, answer: f.a }))} />
                </section>
              )}
              <SourceList sources={post.sources} verifiedOn={post.verifiedOn} locale={locale} dict={dict} />
              {post.tags.length > 0 && (
                <ul aria-label={t.tags} className="mt-8 flex flex-wrap gap-x-5 text-sm">
                  {post.tags.map((x) => <li key={x.id}><Link href={`/${locale}/blog?tag=${x.slug}`} className="flex min-h-11 items-center font-semibold text-muted hover:text-coal hover:underline">{x.name}</Link></li>)}
                </ul>
              )}
            </div>
          </div>
        </div>
      </article>
      {photos.length > 0 && <RelatedSection title={dict.content.destinations.gallery}><GalleryGrid items={photos} t={dict.content.gallery} creditLabel={common.photo} rtl={locale === "ar"} /></RelatedSection>}
      {places.length > 0 && (
        <RelatedSection title={t.destinations}>
          <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{places.map((d) => <li key={d.id}><DestinationCard destination={d} locale={locale} t={dict.content.destinations} /></li>)}</ul>
        </RelatedSection>
      )}
      <RelatedVehicles vehicles={pickVehicles(vehicles, post.vehicleIds)} locale={locale} dict={dict} categories={categories} whatsappNumber={number} title={t.vehicles} note={t.vehiclesNote} />
      <WhatsAppBand title={t.ctaTitle} text={t.ctaText} label={dict.common.inquire} href={whatsappUrl} />
      {related.length > 0 && (
        <RelatedSection title={t.related}>
          <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{related.map((p) => <li key={p.id}><PostCard post={p} locale={locale} t={t} /></li>)}</ul>
        </RelatedSection>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(articleLd)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(breadcrumbLd(siteUrl, crumbs))} />
      {post.faqs.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(faqLd(post.faqs))} />}
    </>
  );
}
