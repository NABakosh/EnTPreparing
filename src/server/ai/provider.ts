/**
 * Слой ИИ-провайдера. Оба провайдера — OpenAI-совместимый Chat Completions API.
 * AI_PROVIDER=cerebras|openai. Ключи только в env.
 */
export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };
export type ChatOptions = { temperature?: number; maxTokens?: number; json?: boolean; timeoutMs?: number; reasoningEffort?: "low" | "medium" | "high" };

export interface AIProvider {
  name: string;
  model: string;
  chat(messages: ChatMessage[], opts?: ChatOptions): Promise<string>;
}

export class AIError extends Error {
  constructor(public code: "ai_not_configured" | "ai_timeout" | "ai_failed" | "ai_rate_limited", message?: string) {
    super(message ?? code);
  }
}

function openAICompatible(name: string, baseUrl: string, apiKey: string | undefined, model: string): AIProvider {
  return {
    name,
    model,
    async chat(messages, opts = {}) {
      if (!apiKey) throw new AIError("ai_not_configured", `${name}: API key is not set`);
      const ctrl = new AbortController();
      const timeout = setTimeout(() => ctrl.abort(), opts.timeoutMs ?? Number(process.env.AI_TIMEOUT_MS || 30000));
      try {
        const res = await fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
          method: "POST",
          signal: ctrl.signal,
          headers: { "content-type": "application/json", authorization: `Bearer ${apiKey}` },
          body: JSON.stringify({
            model,
            messages,
            temperature: opts.temperature ?? 0.2,
            // AI_MIN_COMPLETION_TOKENS: запас под рассуждения у reasoning-моделей (для скриптов генерации)
            max_completion_tokens: Math.max(opts.maxTokens ?? 1200, Number(process.env.AI_MIN_COMPLETION_TOKENS || 0)),
            ...(opts.reasoningEffort || process.env.AI_REASONING_EFFORT ? { reasoning_effort: opts.reasoningEffort || process.env.AI_REASONING_EFFORT } : {}),
            ...(opts.json ? { response_format: { type: "json_object" } } : {}),
          }),
        });
        if (res.status === 429) throw new AIError("ai_rate_limited", `${name}: 429`);
        if (!res.ok) throw new AIError("ai_failed", `${name}: HTTP ${res.status} ${(await res.text()).slice(0, 300)}`);
        const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
        const text = data.choices?.[0]?.message?.content?.trim();
        if (!text) throw new AIError("ai_failed", `${name}: empty response`);
        return text;
      } catch (e) {
        if (e instanceof AIError) throw e;
        if ((e as Error).name === "AbortError") throw new AIError("ai_timeout");
        throw new AIError("ai_failed", (e as Error).message);
      } finally {
        clearTimeout(timeout);
      }
    },
  };
}

export function getProvider(): AIProvider {
  const which = (process.env.AI_PROVIDER || "cerebras").toLowerCase();
  if (which === "openai") {
    return openAICompatible("openai", process.env.OPENAI_BASE_URL || "https://api.openai.com/v1", process.env.OPENAI_API_KEY, process.env.OPENAI_MODEL || "gpt-6.1-terra");
  }
  return openAICompatible("cerebras", process.env.CEREBRAS_BASE_URL || "https://api.cerebras.ai/v1", process.env.CEREBRAS_API_KEY, process.env.CEREBRAS_MODEL || "gpt-oss-120b");
}

export function chat(messages: ChatMessage[], opts?: ChatOptions) {
  return getProvider().chat(messages, opts);
}

/** Повторные попытки с экспоненциальной задержкой (для скриптов). */
export async function withRetry<T>(fn: () => Promise<T>, attempts = 3, baseMs = 2000): Promise<T> {
  let last: unknown;
  let limit = attempts;
  for (let i = 0; i < limit; i++) {
    try {
      return await fn();
    } catch (e) {
      last = e;
      if (e instanceof AIError && e.code === "ai_not_configured") throw e;
      // лимит запросов — не ошибка данных: даём до 6 попыток
      if (e instanceof AIError && e.code === "ai_rate_limited") limit = Math.max(limit, 6);
      // при 429 ждём дольше: лимиты провайдера считаются поминутно
      const wait = e instanceof AIError && e.code === "ai_rate_limited" ? 15_000 * (i + 1) : baseMs * 2 ** i;
      await new Promise((r) => setTimeout(r, wait));
    }
  }
  throw last;
}

/** Достаёт JSON из ответа модели (на случай обёртки ```json). */
export function parseJsonLoose<T>(text: string): T {
  // сначала как есть: внутри JSON-строк бывают свои блоки ``` (код в конспектах информатики)
  try {
    return JSON.parse(text.trim()) as T;
  } catch {}
  const m = text.trim().startsWith("{") || text.trim().startsWith("[") ? null : text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const raw = (m ? m[1] : text).trim();
  const start = raw.search(/[[{]/);
  const body = start > 0 ? raw.slice(start) : raw;
  try {
    return JSON.parse(body) as T;
  } catch {
    // частая ошибка модели: одиночные обратные слэши в формулах (\frac, \( …) — экранируем
    return JSON.parse(body.replace(/\\(?!["\\/bfnrtu])/g, "\\\\")) as T;
  }
}
