import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/app/page-header";
import { Bar } from "@/components/learn/bar";
import { Badge } from "@/components/ui/badge";
import type { Locale } from "@/config/site";
import { cn } from "@/lib/utils";
import { requirePageUser } from "@/server/auth/current";
import { pickText } from "@/server/lib/i18n-fields";
import { subjectsWithProgress } from "@/server/services/learning";

/* у каждого предмета своя цветная полоска скотча — как закладки в тетради */
const TAPES = ["bg-st-peach", "bg-st-sky", "bg-st-mint", "bg-st-lilac", "bg-st-butter", "bg-st-rose"];

export default async function LearnPage() {
  const user = await requirePageUser("STUDENT");
  const t = await getTranslations();
  const locale = (await getLocale()) as Locale;
  const subjects = await subjectsWithProgress(user.id);
  return (
    <div>
      <PageHeader title={t("student.learnTitle")} description={t("student.learnText")} />
      <ul className="grid gap-x-6 gap-y-9 pt-3 sm:grid-cols-2 xl:grid-cols-3">
        {subjects.map((s, i) => (
          <li key={s.id}>
            <Link href={`/student/learn/${s.id}`} className="sheet lift relative flex h-full flex-col gap-3 p-6 pt-7 focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:outline-none">
              <span aria-hidden className={cn("absolute -top-3 left-6 h-6 w-24 -rotate-2 opacity-90", TAPES[i % TAPES.length])} />
              <div className="flex flex-wrap gap-2">
                <Badge variant={s.mandatory ? "default" : "secondary"}>{s.mandatory ? t("landing.mandatory") : t("landing.profile")}</Badge>
                {s.inProgram && !s.mandatory && <Badge variant="outline">{t("student.inProgram")}</Badge>}
              </div>
              <h2 className="text-xl leading-snug font-bold tracking-tight">{pickText(s, "name", locale)}</h2>
              <div className="mt-auto">
                <div className="mb-2 text-[0.95rem] text-muted-foreground">{t("student.topicsDone", { done: s.done, total: s.total })}</div>
                <Bar value={s.total ? (s.done / s.total) * 100 : 0} label={pickText(s, "name", locale)} />
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
