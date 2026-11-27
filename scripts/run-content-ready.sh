#!/usr/bin/env bash
# Полная подготовка контента. Каждый шаг делает только недостающее — скрипт можно перезапускать.
#   nohup ./scripts/run-content-ready.sh > logs/content-ready.out 2>&1 &
#   --with-structure — сначала достроить структуру английского (нужно один раз)
# Генерация — qwen-3.8-27b (лимиты Cerebras: 450 запросов/мин, не делит лимит с ИИ-ментором на gpt-oss-120b).
# Автопроверка — тоже qwen с AI_REASONING_EFFORT=high: модель решает вопросы заново без ключа (gpt-oss-120b слишком медленный по лимитам и делит лимит с ИИ-ментором).
set -u
cd "$(dirname "$0")/.."
GEN_ENV="CEREBRAS_MODEL=qwen-3.8-27b AI_MIN_COMPLETION_TOKENS=24000 AI_REASONING_EFFORT=medium"
D=500
MANDATORY="history-kz math-literacy reading-literacy"
PROFILE="math physics informatics biology chemistry geography world-history law english"
step() { echo "### $(date '+%F %H:%M') $*"; }
gen() { env $GEN_ENV npx tsx "$@"; }

if [ "${1:-}" = "--with-structure" ]; then
  step "1. структура английского"
  gen scripts/build-curriculum.ts --subject english --max-topics 22 --delay $D
fi

for pass in 1 2 3; do
  step "2.$pass конспекты: пустые и короче 1500 символов"
  gen scripts/build-curriculum.ts --subject all --theory-only --min-length 1500 --delay $D
  step "3.$pass вопросы для тем без ИИ-вопросов"
  for s in $MANDATORY; do gen scripts/generate-questions.ts --subject "$s" --only-empty --count 8 --multi 0 --delay $D; done
  for s in $PROFILE; do gen scripts/generate-questions.ts --subject "$s" --only-empty --count 6 --multi 2 --delay $D; done
done

step "4. казахский: закрыть пробелы"
gen scripts/translate-kk.ts --what all --limit 1000

step "5. автопроверка (qwen, глубокие рассуждения) и публикация"
CEREBRAS_MODEL=qwen-3.8-27b AI_MIN_COMPLETION_TOKENS=32000 AI_REASONING_EFFORT=high npx tsx scripts/verify-questions.ts --subject all --publish --delay $D

step "CONTENT READY"
