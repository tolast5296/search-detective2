#!/usr/bin/env bash
# レコードID整合性チェックスクリプト
# records/ 配下のレコード管理IDの一意性と形式を検証する。
#
# チェック内容:
#   A: 管理IDの形式（R-{法域}{話数}-{連番}）
#   B: 管理IDの一意性（全ファイル横断で重複なし）
#   C: search_database_spec.md マスタ一覧との整合
#
# 使い方: bash scripts/check_record_ids.sh
# プロジェクトルートから実行すること。

set -uo pipefail
export LC_ALL=C.UTF-8

DOCS_DIR="docs"
RECORDS_DIR="${DOCS_DIR}/records"
OK_COUNT=0
NG_COUNT=0

ok() { echo "[OK]  $1"; OK_COUNT=$((OK_COUNT + 1)); }
ng() { echo "[NG]  $1"; NG_COUNT=$((NG_COUNT + 1)); }

# レコード一覧テーブルから管理IDを抽出
declare -a ALL_IDS=()
declare -A ID_SOURCE=()

echo "=== チェックA: 管理IDの形式 ==="
echo ""

# R-XX#-## の形式: TM=商標, PT=特許, DS=意匠, TMX/PTX/DSX=横断
ID_PATTERN='^R-[A-Z]{2,3}[0-9X]-[0-9]{2}$'

for rec_file in "${RECORDS_DIR}"/*.md; do
  bn=$(basename "$rec_file")
  # 「## 1. レコード一覧」セクション内のテーブルからのみ管理IDを抽出
  # 定義先が「本ファイル」のレコードのみを一意性チェック対象にする
  # 他ファイルの定義を参照しているレコード（cross_episode_records.md等）はスキップ
  while IFS= read -r table_line; do
    [ -z "$table_line" ] && continue
    id=$(echo "$table_line" | grep -oP '^\| (R-[A-Z]{2,3}[0-9X]-[0-9]{2})' | sed 's/^| //')
    [ -z "$id" ] && continue

    ALL_IDS+=("$id")

    if [[ "$id" =~ $ID_PATTERN ]]; then
      ok "${bn}: ${id} — 形式OK"
    else
      ng "${bn}: ${id} — 形式不正（期待: R-{法域}{話数}-{連番}）"
    fi

    # 「定義先: 本ファイル」の行のみ一意性チェック対象
    if [[ "$table_line" == *"本ファイル"* ]]; then
      ID_SOURCE["$id"]="${ID_SOURCE[$id]:-}${bn} "
    fi
  done < <(sed -n '/^## 1[. ]/,/^## [2-9]/p' "$rec_file" | grep '^\|' || true)
done

echo ""
echo "=== チェックB: 管理IDの一意性 ==="
echo ""

# ID_SOURCE に登録された（定義先=本ファイルの）IDのみ一意性チェック
dup_found=false
for id in "${!ID_SOURCE[@]}"; do
  sources="${ID_SOURCE[$id]}"
  # スペース区切りのファイル名を配列化
  read -ra src_arr <<< "$sources"
  if [ "${#src_arr[@]}" -gt 1 ]; then
    ng "${id}: ${#src_arr[@]}ファイルで定義（${sources}）"
    dup_found=true
  fi
done
if [ "$dup_found" = false ]; then
  ok "全定義レコードのIDが一意（定義先=本ファイルの重複なし）"
fi

echo ""
echo "=== チェックC: マスタ一覧との整合 ==="
echo ""

# search_database_spec.md のマスタ一覧テーブルからIDを抽出
MASTER="${DOCS_DIR}/search_database_spec.md"
declare -A MASTER_IDS=()
while IFS= read -r id; do
  [ -z "$id" ] && continue
  MASTER_IDS["$id"]=1
done < <(grep -oP '^\| (R-[A-Z]{2,3}[0-9X]-[0-9]{2})' "$MASTER" 2>/dev/null | sed 's/^| //')

# records/にあるがマスタにないID
for id in "${ALL_IDS[@]}"; do
  if [ -z "${MASTER_IDS[$id]+_}" ]; then
    ng "${id}: records/ に存在するがマスタ一覧に未登録"
  fi
done

# マスタにあるがrecords/にないID
for id in "${!MASTER_IDS[@]}"; do
  found=false
  for rid in "${ALL_IDS[@]}"; do
    if [ "$id" = "$rid" ]; then found=true; break; fi
  done
  if [ "$found" = false ]; then
    ng "${id}: マスタ一覧に登録されているがrecords/ に定義なし"
  fi
done

# 差分なしの場合
master_count=${#MASTER_IDS[@]}
if [ "$NG_COUNT" -eq 0 ] || { [ "$NG_COUNT" -eq 0 ] && [ "$master_count" -gt 0 ]; }; then
  ok "records/（${#ALL_IDS[@]}件）とマスタ一覧（${master_count}件）が整合"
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
