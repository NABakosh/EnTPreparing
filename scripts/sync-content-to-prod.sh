#!/usr/bin/env bash
# Переносит в продакшн ТОЛЬКО контент: предметы, модули, темы, вопросы, профильные пары, фрагменты учебников.
# Пользователи, классы, попытки, прогресс, сертификаты, новости — не трогаются. Ничего не удаляется.
#   PROD_URL="postgresql://…(unpooled)" ./scripts/sync-content-to-prod.sh
# Совпадение по id (продакшн изначально — копия локальной базы): новые строки добавляются, существующие обновляются.
# Вопрос в продакшне обновляется, только если локальная версия новее (updatedAt) — правки учителей на сайте не затираются.
set -euo pipefail
cd "$(dirname "$0")/.."
: "${PROD_URL:?Укажите PROD_URL (прямое подключение к продакшн-базе)}"
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
local_psql() { docker compose exec -T db psql -U ubt -d ubt -v ON_ERROR_STOP=1 -tA "$@"; }

# таблица : режим (update | newer | insert)
TABLES="Subject:update Module:update Topic:update Question:newer ProfilePair:insert BookChunk:insert"
SQL="$TMP/apply.sql"
echo "BEGIN;" > "$SQL"
for item in $TABLES; do
  t=${item%%:*}; mode=${item##*:}
  cols=$(local_psql -c "select string_agg(format('%I', column_name), ',' order by ordinal_position) from information_schema.columns where table_schema='public' and table_name='$t' and is_generated='NEVER'")
  sets=$(local_psql -c "select string_agg(format('%I = excluded.%I', column_name, column_name), ', ') from information_schema.columns where table_schema='public' and table_name='$t' and is_generated='NEVER' and column_name <> 'id'")
  local_psql -c "\\copy (select $cols from \"$t\") to stdout with csv" > "$TMP/$t.csv"
  echo "  $t: выгружено ($mode)"
  case $mode in
    update) conflict="on conflict (id) do update set $sets" ;;
    newer) conflict="on conflict (id) do update set $sets where \"$t\".\"updatedAt\" < excluded.\"updatedAt\"" ;;
    insert) conflict="on conflict do nothing" ;;
  esac
  cat >> "$SQL" <<EOF
create temp table "_in_$t" (like "$t" including defaults) on commit drop;
\\copy "_in_$t" ($cols) from '$TMP/$t.csv' with csv
insert into "$t" ($cols) select $cols from "_in_$t" $conflict;
EOF
done
echo "COMMIT;" >> "$SQL"
psql "$PROD_URL" -v ON_ERROR_STOP=1 -q -f "$SQL"
psql "$PROD_URL" -tA -c "select 'В продакшне: тем ' || (select count(*) from \"Topic\") || ', опубликованных вопросов ' || (select count(*) from \"Question\" where status='PUBLISHED')"
