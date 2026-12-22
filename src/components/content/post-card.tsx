import Image from "next/image";
import Link from "next/link";
import type { PostCard as Post } from "@/lib/data/content";
import type { ContentDictionary } from "@/lib/i18n/dictionaries/content-tr";
import type { Locale } from "@/lib/i18n/config";
import { fmt, formatDate } from "@/lib/i18n/format";
import { cn } from "@/lib/utils";

/** The parts of an article a card needs, small enough to send to the browser for searching. */
export type PostSummary = Pick<Post, "id" | "slug" | "title" | "excerpt" | "coverUrl" | "coverAlt" | "category" | "tags" | "minutes" | "publishedAt" | "featured">;
export const postSummary = ({ id, slug, title, excerpt, coverUrl, coverAlt, category, tags, minutes, publishedAt, featured }: Post): PostSummary => ({ id, slug, title, excerpt, coverUrl, coverAlt, category, tags, minutes, publishedAt, featured });

type Props = { post: PostSummary; locale: Locale; t: Pick<ContentDictionary["blog"], "minutes">; large?: boolean; priority?: boolean; as?: "h2" | "h3" };

export function PostCard({ post, locale, t, large, priority, as: H = "h3" }: Props) {
  return (
    <article className={cn("group relative", large && "grid items-center gap-8 lg:grid-cols-12 lg:gap-14")}>
      <div className={cn("relative overflow-hidden bg-mist", large ? "aspect-[3/2] lg:col-span-8 lg:aspect-[16/9]" : "aspect-[3/2]")}>
        {post.coverUrl && (
          <Image src={post.coverUrl} alt={post.coverAlt} fill priority={priority} quality={80} sizes={large ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"}
            className="object-cover transition-transform duration-[1.2s] ease-[var(--ease-premium)] motion-safe:group-hover:scale-[1.03]" />
        )}
      </div>
      <div className={cn(large ? "lg:col-span-4" : "mt-5")}>
        {post.category && <p className="text-sm font-semibold text-muted">{post.category.name}</p>}
        <H className={cn("mt-2 text-balance", large ? "font-display text-3xl leading-tight md:text-4xl" : "text-xl leading-snug font-semibold")}>
          <Link href={`/${locale}/blog/${post.slug}`} className="decoration-gold decoration-2 underline-offset-4 after:absolute after:inset-0 group-hover:underline">{post.title}</Link>
        </H>
        <p className={cn("mt-3 leading-relaxed text-muted", large ? "line-clamp-5 text-lg" : "line-clamp-3")}>{post.excerpt}</p>
        <p className="mt-4 text-sm text-muted">
          {post.publishedAt && <><time dateTime={post.publishedAt}>{formatDate(post.publishedAt, locale)}</time><span aria-hidden> · </span></>}
          {fmt(t.minutes, { n: post.minutes })}
        </p>
      </div>
    </article>
  );
}
