#!/usr/bin/env bash
# 未決定事項ステータス整合チェックスクリプト
# game_design_spec.md §7 の未決定事項テーブルと文書内容の整合性を検証する。
#
# 使い方: bash scripts/check_undecided_consistency.sh
# プロジェクトルートから実行すること。

set -uo pipefail
export LC_ALL=C.UTF-8

DOCS_DIR="docs"
GDS="docs/game_design_spec.md"
GLOSSARY="docs/glossary.md"

OK_COUNT=0
NG_COUNT=0
WARN_COUNT=0

ok()   { echo "[OK]  $1"; OK_COUNT=$((OK_COUNT + 1)); }
ng()   { echo "[NG]  $1"; NG_COUNT=$((NG_COUNT + 1)); }
warn() { echo "[注意] $1"; WARN_COUNT=$((WARN_COUNT + 1)); }

if [ ! -f "$GDS" ]; then
  echo "[NG] game_design_spec.md が見つかりません: ${GDS}"
  exit 1
fi

echo "=== 未決定事項ステータス整合チェック ==="
echo ""

# --- §7テーブルのパース ---
# | # | 項目 | ステータス | 備考 | の形式
declare -A ITEM_STATUS   # 番号→ステータス
declare -A ITEM_NAME     # 番号→項目名
declare -A ITEM_NOTES    # 番号→備考
declare -a DEPRECATED_ITEMS  # 廃止/統合された番号

in_section7=false
while IFS= read -r line; do
  if [[ "$line" =~ ^"## 7." ]]; then
    in_section7=true
    continue
  fi
  if [ "$in_section7" = true ] && [[ "$line" =~ ^"---" ]]; then
    break
  fi
  if [ "$in_section7" = true ] && [[ "$line" == \|* ]] && [[ "$line" != *"---"* ]] && [[ "$line" != *"# |"* ]]; then
    num=$(echo "$line" | awk -F'|' '{gsub(/^ +| +$/,"",$2); print $2}')
    name=$(echo "$line" | awk -F'|' '{gsub(/^ +| +$/,"",$3); print $3}')
    status=$(echo "$line" | awk -F'|' '{gsub(/^ +| +$/,"",$4); print $4}')
    notes=$(echo "$line" | awk -F'|' '{gsub(/^ +| +$/,"",$5); print $5}')

    # 番号が数値でない場合スキップ
    [[ "$num" =~ ^[0-9]+$ ]] || continue

    ITEM_STATUS[$num]="$status"
    ITEM_NAME[$num]="$name"
    ITEM_NOTES[$num]="$notes"

    # 廃止/統合の判定
    if [[ "$status" == *"廃止"* ]] || [[ "$status" == *"統合"* ]]; then
      DEPRECATED_ITEMS+=("$num")
    fi
  fi
done < "$GDS"

MAX_ITEM=0
for num in "${!ITEM_STATUS[@]}"; do
  if [ "$num" -gt "$MAX_ITEM" ]; then
    MAX_ITEM="$num"
  fi
done

echo "--- チェックA: 確定項目の未確定表現残存 ---"
echo ""

for num in "${!ITEM_STATUS[@]}"; do
  status="${ITEM_STATUS[$num]}"
  notes="${ITEM_NOTES[$num]}"

  # 確定ステータス（太字マーカー除去して判定）
  clean_status=$(echo "$status" | sed 's/\*\*//g')
  is_confirmed=false
  if [[ "$clean_status" == "確定" ]] || [[ "$clean_status" == "全話確定" ]] || [[ "$clean_status" == "構造確定" ]]; then
    is_confirmed=true
  fi

  [ "$is_confirmed" = false ] && continue

  # 「（仮）」残存チェック
  if [[ "$notes" == *"（仮）"* ]]; then
    ng "#${num}「${ITEM_NAME[$num]}」: ステータス「${clean_status}」だが備考に「（仮）」が残存"
  fi

  # 未確定表現チェック
  for expr in "検討中" "TBD" "未定" "要検討" "予定（※"; do
    if [[ "$notes" == *"${expr}"* ]]; then
      ng "#${num}「${ITEM_NAME[$num]}」: ステータス「${clean_status}」だが備考に「${expr}」が残存"
    fi
  done
done

# #7 の特別チェック: 項目名にも（仮）が含まれる場合
for num in "${!ITEM_STATUS[@]}"; do
  status="${ITEM_STATUS[$num]}"
  name="${ITEM_NAME[$num]}"
  clean_status=$(echo "$status" | sed 's/\*\*//g')
  is_confirmed=false
  if [[ "$clean_status" == "確定" ]] || [[ "$clean_status" == "全話確定" ]] || [[ "$clean_status" == "構造確定" ]]; then
    is_confirmed=true
  fi
  [ "$is_confirmed" = false ] && continue

  # 項目名自体の（仮）チェックは不要（項目名は変更しないルール）
done

if [ "$NG_COUNT" -eq 0 ]; then
  ok "確定項目に未確定表現なし"
fi

echo ""
echo "--- チェックB: 廃止/統合項目の外部参照 ---"
echo ""

check_b_ng=0
for dep_num in "${DEPRECATED_ITEMS[@]}"; do
  # 他のdocsファイルで #N が有効に参照されていないか確認
  # game_design_spec.md 自体は除外（§7テーブル内の記述は許容）
  mapfile -t ref_files < <(find "$DOCS_DIR" -name "*.md" ! -name "game_design_spec.md" | sort)

  for ref_file in "${ref_files[@]}"; do
    # #N パターンを検索（前後の文脈で判定）
    # テーブル内の「#N」参照を検出
    # アンカー参照（#N-xxx）を除外するため、#N の直後がハイフンでないことを要求
    matches=$(grep -nP "(^|[^0-9#])#${dep_num}([^0-9\-]|$)" "$ref_file" 2>/dev/null || true)
    if [ -n "$matches" ]; then
      while IFS= read -r match; do
        line_num="${match%%:*}"
        line_content="${match#*:}"
        # 変更履歴セクション内はスキップ
        if echo "$line_content" | grep -qP '^\| \d{4}-\d{2}-\d{2}' 2>/dev/null; then
          continue
        fi
        # Van Dine等の外部ルール参照はスキップ（#Nが未決定事項ではない文脈）
        if echo "$line_content" | grep -qiP 'Van Dine|Knox|Fair Play' 2>/dev/null; then
          continue
        fi
        ng "#${dep_num}（${ITEM_STATUS[$dep_num]}）が ${ref_file}:${line_num} で参照されています"
        check_b_ng=$((check_b_ng + 1))
      done <<< "$matches"
    fi
  done
done

if [ "$check_b_ng" -eq 0 ]; then
  ok "廃止/統合項目の外部参照なし"
fi

echo ""
echo "--- チェックC: glossary.md §5 ID体系の番号範囲 ---"
echo ""

# glossary.md §5 の #xx 記載と実際の最大番号の一致チェック
glossary_range=$(grep -oP '#\d+〜#\d+' "$GLOSSARY" 2>/dev/null | head -1)
if [ -n "$glossary_range" ]; then
  glossary_max=$(echo "$glossary_range" | grep -oP '\d+$')
  if [ "$glossary_max" -ne "$MAX_ITEM" ]; then
    ng "glossary.md §5 の記載「${glossary_range}」と実際の最大番号 #${MAX_ITEM} が不一致"
  else
    ok "glossary.md §5 のID範囲が最新（${glossary_range}）"
  fi
else
  warn "glossary.md §5 に #xx 範囲の記述が見つかりません"
fi

echo ""
echo "--- チェックD: ハブ文書ヘッダーステータス ---"
echo ""

# 各ハブ文書のステータス記述を確認
check_hub_status() {
  local file="$1" expected_pattern="$2" description="$3"
  if [ ! -f "$file" ]; then
    warn "${file} が見つかりません"
    return
  fi
  # 先頭30行以内のステータス表記を確認
  local header
  header=$(head -30 "$file")
  if echo "$header" | grep -qP "$expected_pattern" 2>/dev/null; then
    ok "${file}: ${description}"
  else
    warn "${file}: ヘッダーステータスの確認推奨（${description}）"
  fi
}

check_hub_status "docs/game_design_spec.md" "設計途中|v0\." "バージョン表記あり"
check_hub_status "docs/search_database_spec.md" "ステータス" "ステータス記載あり"
check_hub_status "docs/technical_design.md" "ステータス" "ステータス記載あり"
check_hub_status "docs/ui_spec.md" "ステータス" "ステータス記載あり"

echo ""

# --- 結果サマリー ---
TOTAL=$((OK_COUNT + NG_COUNT))
echo "========================================"
echo "結果: ${OK_COUNT}/${TOTAL} チェック通過"
if [ "$NG_COUNT" -gt 0 ]; then
  echo "  ステータス不整合: ${NG_COUNT} 件"
fi
if [ "$WARN_COUNT" -gt 0 ]; then
  echo "  注意: ${WARN_COUNT} 件"
fi
echo "========================================"

if [ "$NG_COUNT" -gt 0 ]; then
  exit 1
fi
