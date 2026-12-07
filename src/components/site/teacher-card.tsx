import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Teacher, TeacherText } from "@/config/teachers";
import { cn } from "@/lib/utils";

/** Карточка-«полароид» на скотче: фото, ФИО, предмет и девиз от руки. Вся карточка — ссылка на резюме. */
export function TeacherCard({ teacher, text, readLabel, className }: { teacher: Teacher; text: TeacherText; readLabel: string; className?: string }) {
  return (
    <article className={cn("group sheet tape relative flex flex-col p-3 pb-6 shadow-paper transition-transform hover:-translate-y-1 hover:rotate-0", className)}>
      <Image
        src={teacher.photo}
        alt={text.title}
        width={900}
        height={1200}
        sizes="(min-width: 1024px) 340px, (min-width: 640px) 45vw, 90vw"
        className="aspect-[3/4] w-full rounded-[2px] object-cover"
      />
      <div className="flex flex-1 flex-col px-2 pt-4">
        <h3 className="text-xl leading-snug font-bold">
          <Link
            href={`/teachers/${teacher.slug}`}
            className="rounded-sm after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:ring-3 focus-visible:after:ring-ring/60"
          >
            {text.title}
          </Link>
        </h3>
        <p className="mt-1 text-[0.95rem] text-muted-foreground">{text.role}</p>
        <p className="mt-3 font-hand text-[1.45rem] leading-tight text-pen">{text.motto}</p>
        <p aria-hidden className="mt-auto inline-flex items-center self-start pt-4 gap-1.5 font-semibold text-ink decoration-pen decoration-wavy decoration-[1.5px] underline-offset-[5px] group-hover:underline">
          {readLabel}
          <ArrowRight className="size-4" />
        </p>
      </div>
    </article>
  );
}
