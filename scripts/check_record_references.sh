#!/usr/bin/env bash
# レコード間参照チェックスクリプト
# records/ 配下のレコード「参照（references）」フィールドが実在するIDを指しているか検証する。
#
# 使い方: bash scripts/check_record_references.sh
# プロジェクトルートから実行すること。

set -uo pipefail
export LC_ALL=C.UTF-8

RECORDS_DIR="docs/records"
OK_COUNT=0
NG_COUNT=0

ok() { echo "[OK]  $1"; OK_COUNT=$((OK_COUNT + 1)); }
ng() { echo "[NG]  $1"; NG_COUNT=$((NG_COUNT + 1)); }

# 全レコードIDを収集
declare -A ALL_IDS=()
for rec_file in "${RECORDS_DIR}"/*.md; do
  while IFS= read -r id; do
    [ -z "$id" ] && continue
    ALL_IDS["$id"]=1
  done < <(grep -oP '^\| (R-[A-Z]{2,3}[0-9X]-[0-9]{2})' "$rec_file" 2>/dev/null | sed 's/^| //')
done

echo "=== レコード間参照の存在確認 ==="
echo ""

ref_count=0

for rec_file in "${RECORDS_DIR}"/*.md; do
  bn=$(basename "$rec_file")

  # 「参照（references）」行から参照先IDを抽出
  while IFS= read -r line; do
    [ -z "$line" ] && continue
    # 「—」（なし）はスキップ
    [[ "$line" == *"—"* && "$line" != *"R-"* ]] && continue

    # R-xxx-xx パターンを抽出
    while IFS= read -r ref_id; do
      [ -z "$ref_id" ] && continue
      ref_count=$((ref_count + 1))

      if [ -n "${ALL_IDS[$ref_id]+_}" ]; then
        ok "${bn}: ${ref_id} への参照 — 参照先存在"
      else
        ng "${bn}: ${ref_id} への参照 — 参照先が存在しません"
      fi
    done < <(echo "$line" | grep -oP 'R-[A-Z]{2,3}[0-9X]-[0-9]{2}' || true)
  done < <(grep -i 'references\|参照' "$rec_file" 2>/dev/null | grep -v '^>' | grep -v '^#' || true)
done

if [ "$ref_count" -eq 0 ]; then
  ok "参照フィールドに有効な参照なし（全て「—」）"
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
