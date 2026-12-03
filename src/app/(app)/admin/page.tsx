import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/app/page-header";
import { requirePageUser } from "@/server/auth/current";
import { adminOverview } from "@/server/services/admin-stats";

const TONES = ["bg-st-butter", "bg-st-sky", "bg-st-mint", "bg-st-lilac", "bg-st-peach", "bg-st-rose"];

export default async function AdminHome() {
  const actor = await requirePageUser("ADMIN");
  const t = await getTranslations("admin");
  const s = await adminOverview(actor);
  const cards = [
    { label: t("countUsers"), value: s.users, href: "/admin/users" },
    { label: t("countClasses"), value: s.classes, href: "/admin/classes" },
    { label: t("countQuestions"), value: s.published, href: "/admin/questions" },
    { label: t("countDrafts"), value: s.review, href: "/teacher/review" },
    { label: t("countFeedback"), value: s.feedback, href: "/admin/feedback" },
    { label: t("countAttempts"), value: s.attempts, href: "/admin/users" },
  ];
  return (
    <div>
      <PageHeader title={t("overviewTitle")} />
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c, i) => (
          <li key={c.label}>
            {/* счётчики — цветные стикеры по кругу */}
            <Link href={c.href} className={`sticker lift block p-5 focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:outline-none ${TONES[i % TONES.length]}`}>
              <div className="text-sm font-bold">{c.label}</div>
              <div className="mt-1 text-4xl font-black tabular-nums">{c.value}</div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
