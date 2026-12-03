import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ChevronRight, Users } from "lucide-react";
import { EmptyState, PageHeader } from "@/components/app/page-header";
import { requirePageUser } from "@/server/auth/current";
import { listClasses } from "@/server/services/classes";

export default async function TeacherHome() {
  const actor = await requirePageUser("TEACHER", "ADMIN");
  const t = await getTranslations();
  const classes = await listClasses(actor);
  return (
    <div>
      <PageHeader title={t("teacher.classesTitle")} />
      {classes.length === 0 ? (
        <EmptyState text={t("teacher.noClasses")} />
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {classes.map((c) => (
            <li key={c.id}>
              <Link href={`/teacher/class/${c.id}`} className="sheet lift flex items-center gap-4 p-5 focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:outline-none">
                <span className="grid size-14 shrink-0 -rotate-3 place-items-center rounded-lg border-2 border-sticker-line bg-st-sky text-xl font-black text-sticker-ink shadow-hard-sm">{c.name}</span>
                <span className="flex-1">
                  <span className="block font-extrabold">{t("teacher.classTitle", { name: c.name })}</span>
                  <span className="flex items-center gap-1 text-sm text-muted-foreground"><Users className="size-4" aria-hidden />{t("teacher.studentsCount", { count: c._count.students })}</span>
                </span>
                <ChevronRight className="size-5 text-muted-foreground" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
