#!/usr/bin/env bash
# Полная подготовка контента одной очередью (Cerebras: 5 запросов/мин — без параллельных запросов).
# Каждый шаг делает только недостающее — скрипт можно перезапускать.
#   nohup ./scripts/run-content-ready.sh > logs/content-ready.out 2>&1 &
set -u
cd "$(dirname "$0")/.."
D=4000
MANDATORY="history-kz math-literacy reading-literacy"
PROFILE="math physics informatics biology chemistry geography world-history law english"
step() { echo "### $(date '+%F %H:%M') $*"; }

step "1. структура английского"
npx tsx scripts/build-curriculum.ts --subject english --max-topics 22 --delay $D

for pass in 1 2; do
  step "2.$pass конспекты: пустые и короче 1500 символов"
  npx tsx scripts/build-curriculum.ts --subject all --theory-only --min-length 1500 --delay $D
  step "3.$pass вопросы для тем без ИИ-вопросов (до 8 на тему)"
  for s in $MANDATORY; do npx tsx scripts/generate-questions.ts --subject "$s" --only-empty --count 8 --multi 0 --delay $D; done
  for s in $PROFILE; do npx tsx scripts/generate-questions.ts --subject "$s" --only-empty --count 6 --multi 2 --delay $D; done
done

step "4. казахский: закрыть пробелы"
npx tsx scripts/translate-kk.ts --what all --limit 1000

step "5. автопроверка и публикация вопросов"
npx tsx scripts/verify-questions.ts --subject all --publish --delay $D

step "CONTENT READY"
