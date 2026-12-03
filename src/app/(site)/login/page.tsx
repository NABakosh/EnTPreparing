import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { StarDoodle } from "@/components/site/decor";
import { LoginForm } from "./login-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth");
  return { title: t("title") };
}

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const t = await getTranslations("auth");
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : undefined;
  return (
    <div className="relative mx-auto flex max-w-md flex-col px-4 py-12 sm:py-20">
      <div className="sheet tape relative p-6 pt-9 sm:p-9 sm:pt-11">
        <StarDoodle className="absolute -top-6 -right-4 size-11 rotate-12 text-pen" />
        <h1 className="text-3xl font-black">{t("title")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("subtitle")}</p>
        <div className="mt-6">
          <LoginForm next={next} />
        </div>
        <p className="mt-6 text-sm text-muted-foreground">{t("noAccount")}</p>
      </div>
    </div>
  );
}
