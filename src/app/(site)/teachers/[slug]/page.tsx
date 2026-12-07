import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowLeft } from "lucide-react";
import { TickDoodle } from "@/components/site/decor";
import { TeacherCard } from "@/components/site/teacher-card";
import type { Locale } from "@/config/site";
import { TEACHERS, findTeacher, type TeacherBlock } from "@/config/teachers";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/teachers/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const teacher = findTeacher(slug);
  if (!teacher) return {};
  const text = teacher.text[(await getLocale()) as Locale];
  const first = text.intro[0] ?? text.sections[0]?.blocks.find((b) => b.type === "p")?.text;
  return { title: text.title, description: first };
}

function Block({ block }: { block: TeacherBlock }) {
  if (block.type === "p") return <p className="mt-3 text-[1.05rem] leading-8">{block.text}</p>;
  if (block.type === "quote")
    return (
      <blockquote className="sticker mt-4 -rotate-[0.6deg] bg-st-butter px-6 py-5 text-[1.1rem] leading-8 font-semibold">
        «{block.text}»
      </blockquote>
    );
  if (block.ordered)
    return (
      <ol className="mt-4 space-y-3.5">
        {block.items.map((item, i) => (
          <li key={i} className="flex gap-3.5 text-[1.05rem] leading-7">
            <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-[50%_46%_52%_48%] border-2 border-pen font-hand text-[1.3rem] leading-none font-bold text-pen">
              {i + 1}
            </span>
            <span className="pt-0.5">{item}</span>
          </li>
        ))}
      </ol>
    );
  return (
    <ul className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
      {block.items.map((item, i) => (
        <li key={i} className="flex items-start gap-3 text-[1.05rem] leading-7">
          <TickDoodle className="mt-1 size-5 shrink-0 text-pen" />
          {item}
        </li>
      ))}
    </ul>
  );
}

export default async function TeacherPage({ params }: PageProps<"/teachers/[slug]">) {
  const { slug } = await params;
  const teacher = findTeacher(slug);
  if (!teacher) notFound();
  const t = await getTranslations("landing");
  const locale = (await getLocale()) as Locale;
  const text = teacher.text[locale];
  const others = TEACHERS.filter((x) => x.slug !== teacher.slug);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <Link href="/#teachers" className="inline-flex items-center gap-1.5 rounded-sm text-[0.95rem] font-semibold text-ink hover:text-pen focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:outline-none">
        <ArrowLeft className="size-4" aria-hidden /> {t("teachersAll")}
      </Link>

      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[340px_1fr] lg:gap-14">
        <figure className="sheet tape mx-auto w-full max-w-[280px] sm:max-w-[340px] -rotate-1 p-3 pb-4 shadow-paper lg:sticky lg:top-8">
          <Image src={teacher.photo} alt={text.title} width={900} height={1200} priority sizes="340px" className="aspect-[3/4] w-full rounded-[2px] object-cover" />
          <figcaption className="px-2 pt-3 text-center font-hand text-[1.5rem] leading-tight text-ink">{text.title}</figcaption>
        </figure>

        <article className="sheet page-margin py-7 pr-5 pl-12 sm:py-10 sm:pr-10 sm:pl-16">
          <p className="font-hand text-[1.5rem] leading-tight text-pen">{text.role}</p>
          <h1 className="mt-2 text-[2rem] leading-tight text-ink sm:text-[2.6rem]">{text.title}</h1>
          {text.intro.map((para, i) => (
            <p key={i} className={i === 0 ? "mt-5 text-lg leading-8 sm:text-[1.2rem]" : "mt-3 text-[1.05rem] leading-8 text-muted-foreground"}>
              {para}
            </p>
          ))}
          {text.sections.map((section) => (
            <section key={section.title} className="mt-9 border-t border-dashed border-dash pt-7">
              <h2 className="text-[1.5rem] leading-tight font-bold text-ink">{section.title}</h2>
              {section.blocks.map((block, i) => (
                <Block key={i} block={block} />
              ))}
            </section>
          ))}
          <p className="mt-10 border-t border-dashed border-dash pt-7 font-hand text-[1.9rem] leading-snug font-bold text-ink">
            <span className="marker">{text.motto}</span>
          </p>
        </article>
      </div>

      {others.length > 0 && (
        <section aria-labelledby="other-teachers" className="mt-16">
          <h2 id="other-teachers" className="text-[1.6rem] leading-tight text-ink sm:text-[2rem]">{t("teachersOther")}</h2>
          <div className="mt-8 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((x, i) => (
              <TeacherCard key={x.slug} teacher={x} text={x.text[locale]} readLabel={t("teachersRead")} className={i % 2 ? "rotate-1" : "-rotate-1"} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
