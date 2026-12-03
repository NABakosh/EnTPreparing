import { getTranslations } from "next-intl/server";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const t = await getTranslations("common");
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">
        {t("skipToContent")}
      </a>
      {/* красная линия полей тетради — только на широких экранах, где есть свободное поле */}
      <div aria-hidden className="pointer-events-none fixed inset-y-0 left-[calc(50vw-38.5rem)] hidden w-0.5 bg-pen/40 xl:block" />
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
