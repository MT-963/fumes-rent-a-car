import type { SocialSettings } from "@/content/types";
import { FacebookIcon, InstagramIcon, LinkedinIcon, TikTokIcon, XIcon, YoutubeIcon } from "@/components/icons/brand";

const items = [
  { key: "instagram", label: "Instagram", Icon: InstagramIcon },
  { key: "facebook", label: "Facebook", Icon: FacebookIcon },
  { key: "x", label: "X", Icon: XIcon },
  { key: "tiktok", label: "TikTok", Icon: TikTokIcon },
  { key: "youtube", label: "YouTube", Icon: YoutubeIcon },
  { key: "linkedin", label: "LinkedIn", Icon: LinkedinIcon },
] as const;

/** Renders only the networks the admin configured. */
export function SocialLinks({ social }: { social: SocialSettings }) {
  const configured = items.filter((i) => social[i.key]);
  if (!configured.length) return null;
  return (
    <ul className="flex items-center gap-2">
      {configured.map(({ key, label, Icon }) => (
        <li key={key}>
          <a
            href={social[key]}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className="flex size-10 items-center justify-center rounded-xs border border-white/15 text-white/70 transition-colors hover:border-gold hover:text-gold"
          >
            <Icon className="size-4" />
          </a>
        </li>
      ))}
    </ul>
  );
}

export function hasSocial(social: SocialSettings) {
  return items.some((i) => social[i.key]);
}
