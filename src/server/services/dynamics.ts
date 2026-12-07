import { prisma } from "@/server/db";

/** Окно динамики: последние N недель, включая текущую. */
export const DYNAMICS_WEEKS = 12;
/** Минимум ответов за неделю, чтобы процент верных считался точкой на графике (меньше — шум). */
const MIN_WEEK_ANSWERS = 5;
const MIN_SUBJECT_WEEK_ANSWERS = 3;
/** Казахстан с 2024 года живёт в одном поясе UTC+5 без перехода на летнее время. */
const TZ_OFFSET_H = 5;
const DAY_MS = 86400_000;

export type WeekRow = { userId: string; subjectId: string; week: string; total: number; correct: number; last?: Date };
type Agg = { total: number; correct: number };

const pct = (a: Agg) => Math.round((a.correct / a.total) * 100);

/** Понедельник недели (по времени Алматы) в виде YYYY-MM-DD. */
export function weekKey(ms: number): string {
  const local = new Date(ms + TZ_OFFSET_H * 3600_000);
  const fromMonday = (local.getUTCDay() + 6) % 7;
  return new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() - fromMonday)).toISOString().slice(0, 10);
}

/** Ключи недель окна (по возрастанию) и момент начала окна в UTC. */
export function dynamicsWindow(nowMs: number, weeks = DYNAMICS_WEEKS) {
  const current = Date.parse(weekKey(nowMs));
  const keys = Array.from({ length: weeks }, (_, i) => new Date(current - (weeks - 1 - i) * 7 * DAY_MS).toISOString().slice(0, 10));
  return { keys, since: new Date(Date.parse(keys[0]) - TZ_OFFSET_H * 3600_000) };
}

/** Первая и последняя «полноценная» точка и разница между ними (в процентных пунктах). */
function trend(points: (number | null)[]) {
  const q = points.filter((p): p is number => p !== null);
  if (!q.length) return { start: null, now: null, delta: null };
  return { start: q[0], now: q.at(-1)!, delta: q.length > 1 ? q.at(-1)! - q[0] : null };
}

/**
 * Динамика одного ученика по недельным агрегатам. Окно начинается с первой недели, где были ответы,
 * чтобы у новичка не было десятка пустых недель. Чистая функция — без БД, покрыта тестом.
 */
export function buildDynamics(rows: WeekRow[], keys: string[]) {
  const byWeek = new Map<string, Agg>();
  const bySubject = new Map<string, Map<string, Agg>>();
  for (const r of rows) {
    const w = byWeek.get(r.week) ?? { total: 0, correct: 0 };
    w.total += r.total;
    w.correct += r.correct;
    byWeek.set(r.week, w);
    const sm = bySubject.get(r.subjectId) ?? new Map<string, Agg>();
    const s = sm.get(r.week) ?? { total: 0, correct: 0 };
    s.total += r.total;
    s.correct += r.correct;
    sm.set(r.week, s);
    bySubject.set(r.subjectId, sm);
  }
  const first = keys.findIndex((k) => byWeek.has(k));
  const span = first < 0 ? [] : keys.slice(first);
  const weeks = span.map((week) => {
    const a = byWeek.get(week);
    return { week, total: a?.total ?? 0, correct: a?.correct ?? 0, pct: a && a.total >= MIN_WEEK_ANSWERS ? pct(a) : null };
  });
  const subjects = [...bySubject.entries()]
    .map(([subjectId, sm]) => {
      const points = span.map((k) => {
        const a = sm.get(k);
        return a && a.total >= MIN_SUBJECT_WEEK_ANSWERS ? pct(a) : null;
      });
      const total = [...sm.values()].reduce((x, a) => x + a.total, 0);
      return { subjectId, points, total, ...trend(points) };
    })
    .sort((a, b) => b.total - a.total);
  const last = rows.reduce<Date | null>((m, r) => (r.last && (!m || r.last > m) ? r.last : m), null);
  return {
    weeks,
    lastAnswerAt: last ? last.toISOString() : null,
    ...trend(weeks.map((w) => w.pct)),
    activeWeeks: weeks.filter((w) => w.total > 0).length,
    spanWeeks: weeks.length,
    subjects,
  };
}
export type Dynamics = ReturnType<typeof buildDynamics>;

/**
 * Недельные агрегаты ответов по ученикам. Пропущенные задания (пустой ответ, например брошенный пробный
 * экзамен) не считаются: динамика — о заданиях, которые ученик действительно решал.
 * Проверку доступа делает вызывающий сервис (stats.ts) — отдельно эту функцию из обработчиков не вызывать.
 */
export async function dynamicsByUser(userIds: string[], nowMs = Date.now()): Promise<Map<string, Dynamics>> {
  const { keys, since } = dynamicsWindow(nowMs);
  const rows = userIds.length
    ? await prisma.$queryRaw<WeekRow[]>`
        SELECT "userId", "subjectId",
               to_char(date_trunc('week', "createdAt" + make_interval(hours => ${TZ_OFFSET_H}::int)), 'YYYY-MM-DD') AS week,
               count(*)::int AS total,
               (count(*) FILTER (WHERE "isCorrect"))::int AS correct,
               max("createdAt") AS last
        FROM "AttemptAnswer"
        WHERE "userId" = ANY(${userIds}) AND "createdAt" >= ${since} AND "selected" <> '[]'::jsonb
        GROUP BY 1, 2, 3`
    : [];
  const byUser = new Map<string, WeekRow[]>();
  for (const r of rows) byUser.set(r.userId, [...(byUser.get(r.userId) ?? []), r]);
  return new Map(userIds.map((id) => [id, buildDynamics(byUser.get(id) ?? [], keys)]));
}
