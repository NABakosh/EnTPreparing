/**
 * messages/en.json из messages/ru.json через ИИ (Cerebras, модель из env).
 * Переводит только отсутствующие в en.json ключи — существующие переводы не трогаются.
 *
 *   npx tsx scripts/i18n/translate-messages.ts
 */
import "dotenv/config";
import fs from "node:fs";
import { chat, parseJsonLoose, withRetry } from "@/server/ai/provider";

type Tree = { [k: string]: string | Tree };
const read = (p: string): Tree => (fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : {});
const flat = (o: Tree, pre = ""): [string, string][] =>
  Object.entries(o).flatMap(([k, v]) => (typeof v === "object" ? flat(v, `${pre}${k}.`) : [[`${pre}${k}`, v] as [string, string]]));
function set(o: Tree, path: string, v: string) {
  const parts = path.split(".");
  let cur = o;
  for (const p of parts.slice(0, -1)) cur = (cur[p] ??= {}) as Tree;
  cur[parts.at(-1)!] = v;
}
/** Порядок ключей как в ru.json */
function ordered(ref: Tree, src: Tree): Tree {
  const out: Tree = {};
  for (const [k, v] of Object.entries(ref)) {
    if (src[k] === undefined) continue;
    out[k] = typeof v === "object" ? ordered(v, src[k] as Tree) : src[k];
  }
  return out;
}

const SYSTEM =
  "You translate the user interface of an educational web platform that prepares Kazakhstan school students for the UNT (Unified National Testing, ҰБТ/ЕНТ). " +
  "Translate the JSON values from Russian into concise, natural UI English. Keep keys unchanged. " +
  "Keep ICU MessageFormat syntax intact: placeholders like {count}, {name}, and plural/select blocks (translate only the human text inside them, keep keywords one/few/many/other). " +
  "Keep the brand 'ENT Preparing'. Use 'UNT' for ЕНТ/ҰБТ. Reply with JSON only.";

async function main() {
  const ru = read("messages/ru.json");
  const en = read("messages/en.json");
  const have = new Set(flat(en).map(([k]) => k));
  const todo = flat(ru).filter(([k]) => !have.has(k));
  console.log(`к переводу: ${todo.length}`);
  for (let i = 0; i < todo.length; i += 80) {
    const chunk = Object.fromEntries(todo.slice(i, i + 80));
    const raw = await withRetry(
      () => chat([{ role: "system", content: SYSTEM }, { role: "user", content: JSON.stringify(chunk) }], { json: true, temperature: 0.1, maxTokens: 12000, timeoutMs: 180_000 }),
      6,
    );
    const tr = parseJsonLoose<Record<string, string>>(raw);
    for (const k of Object.keys(chunk)) {
      if (typeof tr[k] === "string" && tr[k].trim()) set(en, k, tr[k]);
      else console.log(`нет перевода: ${k}`);
    }
    fs.writeFileSync("messages/en.json", JSON.stringify(ordered(ru, en), null, 2) + "\n");
    console.log(`${Math.min(i + 80, todo.length)}/${todo.length}`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
