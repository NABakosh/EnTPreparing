import Link from "next/link";
import { Newspaper } from "lucide-react";
import type { News } from "@prisma/client";
import { LOCALE_TAG, type Locale } from "@/config/site";
import { cn } from "@/lib/utils";
import { pickText } from "@/server/lib/i18n-fields";

const TONES = ["bg-st-sky", "bg-st-mint", "bg-st-peach", "bg-st-lilac", "bg-st-butter"] as const;

export function NewsCard({ news, locale }: { news: News; locale: Locale }) {
  const title = pickText(news, "title", locale);
  const excerpt = pickText(news, "excerpt", locale);
  const tone = TONES[[...news.id].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7) % TONES.length];
  return (
    <article className="sheet lift relative flex flex-col overflow-hidden">
      {news.coverUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={news.coverUrl} alt="" className="aspect-[16/9] w-full border-b-2 border-line object-cover" loading="lazy" />
      ) : (
        <div aria-hidden className={cn("grid aspect-[16/9] place-items-center border-b-2 border-line text-sticker-ink", tone)}>
          <Newspaper className="size-12 -rotate-6" strokeWidth={1.5} />
        </div>
      )}
      <div className="flex flex-1 flex-col gap-2 p-5">
        <time dateTime={news.publishedAt.toISOString()} className="font-hand text-xl leading-none font-bold text-pen">
          {news.publishedAt.toLocaleDateString(LOCALE_TAG[locale], { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Almaty" })}
        </time>
        <h3 className="text-lg leading-snug font-extrabold">
          {/* ссылка растянута на всю карточку */}
          <Link
            href={`/news/${news.slug}`}
            className="decoration-pen decoration-2 underline-offset-4 after:absolute after:inset-0 hover:underline focus-visible:underline focus-visible:outline-none"
          >
            {title}
          </Link>
        </h3>
        {excerpt && <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">{excerpt}</p>}
      </div>
    </article>
  );
}
