/**
 * Автопроверка ИИ-вопросов перед публикацией без учителя.
 *
 *   npx tsx scripts/verify-questions.ts [--subject <slug>|all] [--publish] [--delay 3000] [--limit 0]
 *
 * Берёт черновики (DRAFT, aiGenerated) и пачками по теме даёт модели решить их БЕЗ ключа.
 * Совпал ответ модели с ключом — вопрос проверен: с --publish он публикуется (PUBLISHED).
 * Не совпал или вопрос некорректен — статус REVIEW: остаётся в очереди «Проверка вопросов» для учителя.
 */
import "dotenv/config";
import { z } from "zod";
import { chat, parseJsonLoose, withRetry } from "@/server/ai/provider";
import { prisma } from "@/server/db";
import { args, logger } from "./lib";

const answerSchema = z.object({
  answers: z.array(
    z.object({
      n: z.coerce.number().int(),
      correct: z.union([z.coerce.number().int(), z.array(z.coerce.number().int())]),
      ok: z.boolean().optional().default(true),
    }),
  ),
});

const same = (a: number[], b: number[]) => a.length === b.length && [...a].sort().every((x, i) => x === [...b].sort()[i]);

async function main() {
  const a = args();
  const log = logger("verify");
  const delay = Number(a.delay ?? 3000);
  const limit = Number(a.limit ?? 0);
  const subjectWhere = a.subject && a.subject !== "all" ? { subject: { slug: String(a.subject) } } : {};
  const qs = await prisma.question.findMany({
    where: { status: "DRAFT", aiGenerated: true, ...subjectWhere },
    include: { topic: { select: { titleRu: true } }, subject: { select: { nameRu: true } } },
    orderBy: [{ subjectId: "asc" }, { topicId: "asc" }, { createdAt: "asc" }],
    ...(limit ? { take: limit } : {}),
  });
  const byTopic = new Map<string, typeof qs>();
  for (const q of qs) byTopic.set(q.topicId, [...(byTopic.get(q.topicId) ?? []), q]);
  log(`Черновиков: ${qs.length}, тем: ${byTopic.size}, публикация: ${a.publish ? "да" : "нет (только отметка)"}`);
  let passed = 0;
  let failed = 0;
  for (const group of byTopic.values()) {
    const head = `${group[0].subject.nameRu} / ${group[0].topic.titleRu}`;
    for (let i = 0; i < group.length; i += 8) {
      const batch = group.slice(i, i + 8);
      const list = batch
        .map((q, n) => {
          const opts = (q.options as { ru: string }[]).map((o, k) => `  ${k}) ${o.ru}`).join("\n");
          return `${n + 1}. ${q.type === "MULTIPLE" ? "[несколько верных] " : ""}${q.textRu}\n${opts}`;
        })
        .join("\n\n");
      const prompt = `Реши задания ҰБТ (${head}). Для каждого дай индексы верных вариантов (0–3): для обычного — одно число, для «[несколько верных]» — массив.
Если задание некорректно (нет верного варианта, верных больше, чем положено, ошибка в условии, спорный факт) — ok: false.
Решай самостоятельно и внимательно, вычисления проверяй.

${list}

Ответ JSON: {"answers":[{"n":1,"correct":0,"ok":true}]}`;
      try {
        const parsed = await withRetry(async () => {
          const raw = await chat(
            [
              { role: "system", content: "Ты строгий эксперт-проверяющий заданий ҰБТ (Казахстан). Отвечай только JSON." },
              { role: "user", content: prompt },
            ],
            { json: true, temperature: 0, maxTokens: 6000, timeoutMs: 150_000 },
          );
          const r = answerSchema.safeParse(parseJsonLoose(raw));
          if (!r.success) throw new Error("проверка: неверный JSON");
          return r.data;
        });
        for (const [n, q] of batch.entries()) {
          const ans = parsed.answers.find((x) => x.n === n + 1);
          const key = q.correct as number[];
          const got = ans ? (Array.isArray(ans.correct) ? ans.correct : [ans.correct]) : null;
          const ok = Boolean(ans && ans.ok && got && same(got, key));
          if (ok) passed++;
          else failed++;
          await prisma.question.update({ where: { id: q.id }, data: { status: ok ? (a.publish ? "PUBLISHED" : "DRAFT") : "REVIEW" } });
        }
        log(`[${head}] проверено ${batch.length}`);
      } catch (e) {
        log(`[${head}] ОШИБКА: ${(e as Error).message}`);
      }
      await new Promise((r) => setTimeout(r, delay));
    }
  }
  log(`Готово. Прошли проверку: ${passed}, отправлены учителю (REVIEW): ${failed}.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
