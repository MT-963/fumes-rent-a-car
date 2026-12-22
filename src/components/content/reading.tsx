"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Check, Link2, Share2 } from "lucide-react";
import { FacebookIcon, WhatsAppIcon, XIcon } from "@/components/icons/brand";
import type { TocEntry } from "@/lib/content/render";
import { cn } from "@/lib/utils";

/** Thin line under the header that grows as the article is read. */
export function ReadingProgress({ target }: { target: string }) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const el = document.getElementById(target);
      if (!el) return;
      const { top, height } = el.getBoundingClientRect();
      setProgress(Math.min(1, Math.max(0, -(top - 100) / Math.max(1, height - window.innerHeight + 100))));
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [target]);
  return <div aria-hidden className="fixed inset-x-0 top-16 z-40 h-0.5 origin-left bg-gold lg:top-20 rtl:origin-right" style={{ transform: `scaleX(${progress})` }} />;
}

export function Toc({ entries, title, className }: { entries: TocEntry[]; title: string; className?: string }) {
  const [active, setActive] = useState("");
  useEffect(() => {
    const seen = new IntersectionObserver((list) => {
      const visible = list.filter((e) => e.isIntersecting);
      if (visible.length) setActive(visible[0].target.id);
    }, { rootMargin: "-15% 0px -70% 0px" });
    entries.forEach((e) => {
      const el = document.getElementById(e.id);
      if (el) seen.observe(el);
    });
    return () => seen.disconnect();
  }, [entries]);
  return (
    <nav aria-label={title} className={className}>
      <p className="text-sm font-semibold">{title}</p>
      <ol className="mt-4 space-y-1 border-s border-coal/12">
        {entries.filter((e) => e.level === 2).map((e) => (
          <li key={e.id}>
            <a href={`#${e.id}`} aria-current={active === e.id ? "true" : undefined}
              className={cn("-ms-px block border-s-2 py-1.5 ps-4 text-sm leading-snug transition-colors", active === e.id ? "border-gold text-coal" : "border-transparent text-muted hover:text-coal")}>{e.text}</a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function ShareLinks({ title, labels }: { title: string; labels: { share: string; copyLink: string; copied: string } }) {
  const path = usePathname();
  const [copied, setCopied] = useState(false);
  const open = (build: (url: string) => string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    // The address is only known in the browser, so the link is completed when it is used.
    e.currentTarget.href = build(`${window.location.origin}${path}`);
  };
  const enc = encodeURIComponent;
  const cls = "flex size-11 items-center justify-center text-muted transition-colors hover:text-coal";
  const share = async () => {
    const url = `${window.location.origin}${path}`;
    if (navigator.share) return navigator.share({ title, url }).catch(() => {});
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };
  return (
    <div role="group" aria-label={labels.share} className="-ms-3 flex items-center">
      <a className={cls} aria-label={`${labels.share}: WhatsApp`} target="_blank" rel="noopener noreferrer" href="https://wa.me/" onClick={open((u) => `https://wa.me/?text=${enc(`${title}\n${u}`)}`)}><WhatsAppIcon className="size-5" /></a>
      <a className={cls} aria-label={`${labels.share}: X`} target="_blank" rel="noopener noreferrer" href="https://x.com/" onClick={open((u) => `https://x.com/intent/tweet?text=${enc(title)}&url=${enc(u)}`)}><XIcon className="size-4" /></a>
      <a className={cls} aria-label={`${labels.share}: Facebook`} target="_blank" rel="noopener noreferrer" href="https://www.facebook.com/" onClick={open((u) => `https://www.facebook.com/sharer/sharer.php?u=${enc(u)}`)}><FacebookIcon className="size-5" /></a>
      <button type="button" className={cls} aria-label={labels.copyLink} onClick={share}>{copied ? <Check className="size-5" /> : <><Share2 className="size-5 md:hidden" /><Link2 className="hidden size-5 md:block" /></>}</button>
      <span role="status" className="text-sm text-muted">{copied ? labels.copied : ""}</span>
    </div>
  );
}
