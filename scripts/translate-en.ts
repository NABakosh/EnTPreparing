/**
 * Английские версии контента из русских текстов (источник — *Ru; если пусто — *Kk).
 * Заполняет только пустые *En-поля, поэтому скрипт можно перезапускать после обрыва.
 *
 *   npm run translate-en -- [--what subjects,modules,topics,questions,news,settings|all] [--limit 100000] [--batch 6] [--delay 12000] [--dry-run]
 *
 * Модель берётся из env (CEREBRAS_MODEL, по умолчанию gpt-oss-120b).
 */
import "dotenv/config";
import { chat, getProvider, parseJsonLoose, withRetry } from "@/server/ai/provider";
import { prisma } from "@/server/db";
import { args, logger } from "./lib";

type Opt = { ru: string; kk: string; en?: string };

const SYSTEM =
  "You are a professional translator of school study materials for the Kazakhstan Unified National Testing (UNT/ҰБТ). " +
  "Translate the JSON values from Russian (or Kazakh) into clear, natural English. Keep the JSON keys unchanged. " +
  "Preserve markdown, HTML tags, LaTeX formulas, numbers, units, code and line breaks exactly. " +
  "Keep Kazakh proper names, place names and historical terms transliterated (e.g. Abylai Khan, Zhuz, Kazakh Khanate). " +
  "For quotations in Kazakh or Russian literature tasks, translate the meaning. Reply with JSON only.";

const a = args();
const log = logger("translate-en");
const limit = Number(a.limit ?? 100000);
const batch = Number(a.batch ?? 6);
const delay = Number(a.delay ?? 12000);
const dry = Boolean(a["dry-run"]);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function translate(fields: Record<string, string>, maxTokens = 8000): Promise<Record<string, string>> {
  const raw = await withRetry(
    () =>
      chat(
        [
          { role: "system", content: SYSTEM },
          { role: "user", content: `Translate the values into English:\n${JSON.stringify(fields)}` },
        ],
        { json: true, temperature: 0.1, maxTokens, timeoutMs: 180_000 },
      ),
    6,
  );
  const out = parseJsonLoose<Record<string, string>>(raw);
  for (const k of Object.keys(fields)) if (typeof out[k] !== "string" || !out[k].trim()) throw new Error(`missing key ${k}`);
  return out;
}

const src = (ru: string, kk: string) => (ru.trim() ? ru : kk);

async function simple<T extends { id: string }>(
  label: string,
  rows: T[],
  toFields: (r: T) => Record<string, string>,
  save: (r: T, tr: Record<string, string>) => Promise<unknown>,
) {
  // мелкие записи (названия) пачками по 20 ключей
  for (let i = 0; i < rows.length; i += 20) {
    const chunk = rows.slice(i, i + 20);
    const fields: Record<string, string> = {};
    chunk.forEach((r, j) => Object.entries(toFields(r)).forEach(([k, v]) => (fields[`${j}_${k}`] = v)));
    try {
      const tr = await translate(fields);
      if (!dry)
        for (const [j, r] of chunk.entries()) {
          const own: Record<string, string> = {};
          for (const k of Object.keys(toFields(r))) own[k] = tr[`${j}_${k}`];
          await save(r, own);
        }
      log(`${label}: ${Math.min(i + 20, rows.length)}/${rows.length}`);
    } catch (e) {
      log(`${label} пачка ${i}: ОШИБКА ${(e as Error).message}`);
    }
    await sleep(delay);
  }
}

async function main() {
  const what = String(a.what ?? "all");
  const whats = new Set(what.split(","));
  const all = whats.has("all");
  log(`модель ${getProvider().name}/${getProvider().model}, what=${what}`);

  if (all || whats.has("subjects")) {
    const subs = await prisma.subject.findMany({ where: { nameEn: "" } });
    await simple("предметы", subs, (s) => ({ name: src(s.nameRu, s.nameKk) }), (s, t) => prisma.subject.update({ where: { id: s.id }, data: { nameEn: t.name } }));
    const tpls = await prisma.examTemplate.findMany({ where: { nameEn: "" } });
    await simple("шаблоны", tpls, (s) => ({ name: src(s.nameRu, s.nameKk) }), (s, t) => prisma.examTemplate.update({ where: { id: s.id }, data: { nameEn: t.name } }));
  }

  if (all || whats.has("modules")) {
    const mods = await prisma.module.findMany({ where: { titleEn: "" }, take: limit });
    await simple("модули", mods, (m) => ({ title: src(m.titleRu, m.titleKk) }), (m, t) => prisma.module.update({ where: { id: m.id }, data: { titleEn: t.title } }));
  }

  if (all || whats.has("topics")) {
    const topics = await prisma.topic.findMany({
      where: { OR: [{ titleEn: "" }, { theoryEn: "" }, { summaryEn: "" }] },
      orderBy: [{ module: { subject: { order: "asc" } } }, { module: { order: "asc" } }, { order: "asc" }],
      take: limit,
    });
    let n = 0;
    for (const t of topics) {
      n++;
      const f: Record<string, string> = {};
      if (!t.titleEn) f.title = src(t.titleRu, t.titleKk);
      const theory = src(t.theoryRu, t.theoryKk);
      if (!t.theoryEn && theory.trim()) f.theory = theory;
      const summary = src(t.summaryRu, t.summaryKk);
      if (!t.summaryEn && summary.trim()) f.summary = summary;
      if (!Object.keys(f).length) continue;
      try {
        const tr = await translate(f, 12000);
        if (!dry)
          await prisma.topic.update({
            where: { id: t.id },
            data: { titleEn: t.titleEn || tr.title || "", theoryEn: t.theoryEn || tr.theory || "", summaryEn: t.summaryEn || tr.summary || "" },
          });
        log(`тема ${n}/${topics.length} «${t.titleRu}»`);
      } catch (e) {
        log(`тема ${t.id}: ОШИБКА ${(e as Error).message}`);
      }
      await sleep(delay);
    }
  }

  if (all || whats.has("questions")) {
    const gap = await prisma.$queryRaw<{ id: string }[]>`
      SELECT q.id FROM "Question" q
      WHERE q."textEn" = '' OR (q."explanationRu" || q."explanationKk" <> '' AND q."explanationEn" = '')
         OR EXISTS (SELECT 1 FROM jsonb_array_elements(q.options) o WHERE coalesce(o->>'en', '') = '')
      ORDER BY (q.status = 'PUBLISHED') DESC, q."createdAt"
      LIMIT ${limit}`;
    const qs = await prisma.question.findMany({ where: { id: { in: gap.map((g) => g.id) } } });
    const order = new Map(gap.map((g, i) => [g.id, i]));
    qs.sort((x, y) => order.get(x.id)! - order.get(y.id)!);
    for (let i = 0; i < qs.length; i += batch) {
      const chunk = qs.slice(i, i + batch);
      const f: Record<string, string> = {};
      chunk.forEach((q, j) => {
        f[`${j}_text`] = src(q.textRu, q.textKk);
        const ex = src(q.explanationRu, q.explanationKk);
        if (ex.trim()) f[`${j}_explanation`] = ex;
        (q.options as Opt[]).forEach((o, k) => (f[`${j}_o${k}`] = src(o.ru, o.kk) || "—"));
      });
      try {
        const tr = await translate(f, 12000);
        if (!dry)
          for (const [j, q] of chunk.entries()) {
            await prisma.question.update({
              where: { id: q.id },
              data: {
                textEn: q.textEn || tr[`${j}_text`],
                explanationEn: q.explanationEn || tr[`${j}_explanation`] || "",
                options: (q.options as Opt[]).map((o, k) => ({ ...o, en: o.en || tr[`${j}_o${k}`] })),
                // updatedAt не трогаем: от него зависит синхронизация контента в прод
                updatedAt: q.updatedAt,
              },
            });
          }
        log(`вопросы ${Math.min(i + batch, qs.length)}/${qs.length}`);
      } catch (e) {
        log(`вопросы пачка ${i}: ОШИБКА ${(e as Error).message}`);
      }
      await sleep(delay);
    }
  }

  if (all || whats.has("news")) {
    for (const n of await prisma.news.findMany({ where: { OR: [{ titleEn: "" }, { bodyEn: "" }] } })) {
      try {
        const f: Record<string, string> = { title: src(n.titleRu, n.titleKk) };
        const ex = src(n.excerptRu, n.excerptKk);
        if (ex.trim()) f.excerpt = ex;
        const body = src(n.bodyRu, n.bodyKk);
        if (body.trim()) f.body = body;
        const tr = await translate(f, 12000);
        if (!dry)
          await prisma.news.update({
            where: { id: n.id },
            data: { titleEn: tr.title, excerptEn: tr.excerpt ?? "", bodyEn: tr.body ?? "", updatedAt: n.updatedAt },
          });
        log(`новость «${n.titleRu}»`);
      } catch (e) {
        log(`новость ${n.id}: ОШИБКА ${(e as Error).message}`);
      }
      await sleep(delay);
    }
  }
  if (all || whats.has("settings")) {
    // FAQ и адрес в таблице Setting (JSON): добавляем qEn/aEn/addressEn
    const faqRow = await prisma.setting.findUnique({ where: { key: "faq" } });
    const faq = (Array.isArray(faqRow?.value) ? faqRow.value : []) as Record<string, string>[];
    const f: Record<string, string> = {};
    faq.forEach((x, i) => {
      if (!x.qEn) f[`${i}_q`] = src(x.qRu ?? "", x.qKk ?? "");
      if (!x.aEn) f[`${i}_a`] = src(x.aRu ?? "", x.aKk ?? "");
    });
    const cRow = await prisma.setting.findUnique({ where: { key: "contacts" } });
    const contacts = (cRow?.value ?? {}) as Record<string, string>;
    const addr = src(contacts.addressRu ?? "", contacts.addressKk ?? "");
    if (addr.trim() && !contacts.addressEn) f.address = addr;
    if (Object.keys(f).length) {
      try {
        const tr = await translate(f, 12000);
        if (!dry) {
          if (faqRow) await prisma.setting.update({ where: { key: "faq" }, data: { value: faq.map((x, i) => ({ ...x, qEn: x.qEn || tr[`${i}_q`] || "", aEn: x.aEn || tr[`${i}_a`] || "" })) } });
          if (cRow && f.address) await prisma.setting.update({ where: { key: "contacts" }, data: { value: { ...contacts, addressEn: tr.address } } });
        }
        log(`настройки: ${Object.keys(f).length} строк`);
      } catch (e) {
        log(`настройки: ОШИБКА ${(e as Error).message}`);
      }
    }
  }
  log("Готово");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
