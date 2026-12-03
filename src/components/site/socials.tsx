import { Camera, MessageCircle, Music2, PlayCircle, Send } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SiteSettings } from "@/server/services/settings";

const ICONS = { instagram: Camera, telegram: Send, youtube: PlayCircle, tiktok: Music2, whatsapp: MessageCircle } as const;
const LABELS = { instagram: "Instagram", telegram: "Telegram", youtube: "YouTube", tiktok: "TikTok", whatsapp: "WhatsApp" } as const;
/** У каждой сети свой цвет стикера. */
const TONES = {
  instagram: "bg-st-rose",
  telegram: "bg-st-sky",
  youtube: "bg-st-peach",
  tiktok: "bg-st-lilac",
  whatsapp: "bg-st-mint",
} as const;

export function SocialLinks({ socials, variant = "pill" }: { socials: SiteSettings["socials"]; variant?: "pill" | "icon" }) {
  const entries = (Object.keys(ICONS) as (keyof typeof ICONS)[]).filter((k) => socials[k]);
  if (!entries.length) return null;
  return (
    <ul className={cn("flex flex-wrap", variant === "icon" ? "gap-2.5" : "gap-2")}>
      {entries.map((k) => {
        const Icon = ICONS[k];
        return (
          <li key={k}>
            <a
              href={socials[k]}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={variant === "icon" ? LABELS[k] : undefined}
              title={LABELS[k]}
              className={cn(
                "inline-flex items-center justify-center gap-2 rounded-[10px] border-2 border-sticker-line font-bold text-sticker-ink shadow-hard-sm transition-transform hover:-translate-x-px hover:-translate-y-px focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:outline-none motion-reduce:hover:translate-none",
                variant === "icon" ? "size-11" : "h-11 px-4 text-sm",
                TONES[k],
              )}
            >
              <Icon className="size-[1.15rem]" strokeWidth={2.25} aria-hidden />
              {variant === "pill" && LABELS[k]}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
