import type { Metadata, Viewport } from "next";
import { Caveat, Golos_Text } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { Analytics } from "@vercel/analytics/next";
import { ThemeSync } from "@/components/site/theme-toggle";
import { Toaster } from "@/components/ui/sonner";
import { BRAND, type Locale } from "@/config/site";
import { THEME_SCRIPT } from "@/lib/theme";
import "katex/dist/katex.min.css";
import "./globals.css";

/* Оба шрифта с полной казахской кириллицей (Ә Ғ Қ Ң Ө Ұ Ү Һ І) — проверено по cmap. */
const golos = Golos_Text({ variable: "--font-golos", subsets: ["latin", "cyrillic", "cyrillic-ext"] });
const caveat = Caveat({ variable: "--font-caveat", subsets: ["latin", "cyrillic", "cyrillic-ext"] });

const META: Record<Locale, { tagline: string; description: string }> = {
  kk: { tagline: "ҰБТ-ға дайындық", description: "ҰБТ-ға тегін дайындық платформасы" },
  ru: { tagline: "подготовка к ҰБТ", description: "Бесплатная платформа подготовки к ҰБТ" },
  en: { tagline: "UNT preparation", description: "Free platform to prepare for the UNT (Unified National Testing)" },
};

export async function generateMetadata(): Promise<Metadata> {
  const m = META[(await getLocale()) as Locale] ?? META.kk;
  return { title: { default: `${BRAND} — ${m.tagline}`, template: `%s · ${BRAND}` }, description: m.description };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfaf5" },
    { media: "(prefers-color-scheme: dark)", color: "#141a2b" },
  ],
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = await getLocale();
  return (
    <html lang={locale} className={`${golos.variable} ${caveat.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col" suppressHydrationWarning>
        <ThemeSync />
        <NextIntlClientProvider>
          {children}
          <Toaster position="top-center" />
        </NextIntlClientProvider>
        <Analytics />
      </body>
    </html>
  );
}
