import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { Analytics } from "@vercel/analytics/next";
import { Toaster } from "@/components/ui/sonner";
import { BRAND, type Locale } from "@/config/site";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin", "cyrillic", "cyrillic-ext"] });

const META: Record<Locale, { tagline: string; description: string }> = {
  kk: { tagline: "ҰБТ-ға дайындық", description: "ҰБТ-ға тегін дайындық платформасы" },
  ru: { tagline: "подготовка к ҰБТ", description: "Бесплатная платформа подготовки к ҰБТ" },
  en: { tagline: "UNT preparation", description: "Free platform to prepare for the UNT (Unified National Testing)" },
};

export async function generateMetadata(): Promise<Metadata> {
  const m = META[(await getLocale()) as Locale] ?? META.kk;
  return { title: { default: `${BRAND} — ${m.tagline}`, template: `%s · ${BRAND}` }, description: m.description };
}

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#f0f1f5" };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = await getLocale();
  return (
    <html lang={locale} className={`${inter.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="flex min-h-full flex-col bg-background" suppressHydrationWarning>
        <NextIntlClientProvider>
          {children}
          <Toaster position="top-center" />
        </NextIntlClientProvider>
        <Analytics />
      </body>
    </html>
  );
}
