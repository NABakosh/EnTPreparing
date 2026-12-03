import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { buttonVariants } from "@/components/ui/button";

export default async function NotFound() {
  const t = await getTranslations("common");
  return (
    <main className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center gap-4 px-4 py-20 text-center">
      <p className="pen-circle font-hand text-7xl leading-none font-bold text-pen">404</p>
      <h1 className="mt-4 text-2xl font-black">{t("notFound")}</h1>
      <Link href="/" className={buttonVariants({ size: "lg" })}>{t("toHome")}</Link>
    </main>
  );
}
