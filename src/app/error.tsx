"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations("common");
  return (
    <main className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center gap-4 px-4 py-20 text-center">
      <p aria-hidden className="font-hand text-6xl leading-none font-bold text-pen">?!</p>
      <h1 className="text-2xl font-black">{t("somethingWrong")}</h1>
      <Button size="lg" onClick={reset}>{t("tryAgain")}</Button>
    </main>
  );
}
