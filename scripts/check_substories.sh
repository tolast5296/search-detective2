#!/usr/bin/env bash
# サブストーリー参加レコードチェックスクリプト
# records/ のsubstoriesフィールドに記載されたSS-IDが
# search_database_spec.md セクション4 に定義されているか検証する。
#
# 使い方: bash scripts/check_substories.sh
# プロジェクトルートから実行すること。

set -uo pipefail
export LC_ALL=C.UTF-8

DOCS_DIR="docs"
RECORDS_DIR="${DOCS_DIR}/records"
DB_SPEC="${DOCS_DIR}/search_database_spec.md"
OK_COUNT=0
NG_COUNT=0

ok() { echo "[OK]  $1"; OK_COUNT=$((OK_COUNT + 1)); }
ng() { echo "[NG]  $1"; NG_COUNT=$((NG_COUNT + 1)); }

# search_database_spec.md セクション4 からSS-IDを収集
declare -A VALID_SS=()
while IFS= read -r ss_id; do
  [ -z "$ss_id" ] && continue
  VALID_SS["$ss_id"]=1
done < <(grep -oP 'SS-[0-9]+' "$DB_SPEC" 2>/dev/null | sort -u)

echo "=== サブストーリー参加レコードの整合性 ==="
echo ""
echo "定義済みSS-ID: ${!VALID_SS[*]}"
echo ""

ss_ref_count=0

for rec_file in "${RECORDS_DIR}"/*.md; do
  bn=$(basename "$rec_file")

  # レコード一覧テーブルのSS-ID列、およびsubstoriesフィールドからSS-IDを抽出
  while IFS= read -r ss_id; do
    [ -z "$ss_id" ] && continue
    ss_ref_count=$((ss_ref_count + 1))

    if [ -n "${VALID_SS[$ss_id]+_}" ]; then
      ok "${bn}: ${ss_id} — search_database_spec.md に定義あり"
    else
      ng "${bn}: ${ss_id} — search_database_spec.md に定義なし"
    fi
  done < <(grep -oP 'SS-[0-9]+' "$rec_file" 2>/dev/null | sort -u)
done

if [ "$ss_ref_count" -eq 0 ]; then
  ok "SS-ID参照なし"
fi

echo ""

# --- 結果サマリー ---
TOTAL=$((OK_COUNT + NG_COUNT))
echo "========================================"
echo "結果: ${OK_COUNT}/${TOTAL} チェック通過"
if [ "$NG_COUNT" -gt 0 ]; then
  echo "  不整合: ${NG_COUNT} 件"
fi
echo "========================================"

if [ "$NG_COUNT" -gt 0 ]; then
  exit 1
fi
