#!/usr/bin/env bash
# MVP/Extendedスコープ同期チェックスクリプト
# game_design_spec.md §3.5のスコープタグとdesign_roadmap.mdの
# スコープ分類表の整合性を検証する。
#
# 使い方: bash scripts/check_scope_sync.sh
# プロジェクトルートから実行すること。

set -uo pipefail
export LC_ALL=C.UTF-8

GDS="docs/game_design_spec.md"
ROADMAP="docs/design_roadmap.md"

OK_COUNT=0
NG_COUNT=0
WARN_COUNT=0

ok()   { echo "[OK]  $1"; OK_COUNT=$((OK_COUNT + 1)); }
ng()   { echo "[NG]  $1"; NG_COUNT=$((NG_COUNT + 1)); }
warn() { echo "[注意] $1"; WARN_COUNT=$((WARN_COUNT + 1)); }

echo "=== MVP/Extendedスコープ同期チェック ==="
echo ""

# --- チェックA: game_design_spec.md §3.5のタグ付きセクション抽出 ---
echo "--- チェックA: §3.5 タグ付きセクション ---"
echo ""

# §3.5.x の見出しから [MVP] / [Extended] タグを抽出
declare -A GDS_TAGS  # セクション番号→タグ

while IFS= read -r line; do
  # セクション番号を抽出（3.5.1〜3.5.7）
  if [[ "$line" =~ ^"####".*"3.5."([0-9]+) ]]; then
    sec_num="3.5.${BASH_REMATCH[1]}"

    # タグ抽出
    if [[ "$line" == *'`[MVP]`'* ]] && [[ "$line" != *"Extended"* ]]; then
      GDS_TAGS["$sec_num"]="MVP"
    elif [[ "$line" == *'`[Extended]`'* ]] && [[ "$line" != *"MVP"* ]]; then
      GDS_TAGS["$sec_num"]="Extended"
    elif [[ "$line" == *"MVP"* ]] && [[ "$line" == *"Extended"* ]]; then
      GDS_TAGS["$sec_num"]="MVP/Extended"
    else
      GDS_TAGS["$sec_num"]="タグなし"
    fi
  fi
done < "$GDS"

# §3.5.1〜3.5.7 全てにタグがあるか
for i in 1 2 3 4 5 6 7; do
  sec="3.5.${i}"
  if [ -z "${GDS_TAGS[$sec]+_}" ]; then
    ng "game_design_spec.md: §${sec} の見出しが見つかりません"
  elif [ "${GDS_TAGS[$sec]}" = "タグなし" ]; then
    ng "game_design_spec.md: §${sec} にMVP/Extendedタグがありません"
  else
    ok "game_design_spec.md §${sec}: [${GDS_TAGS[$sec]}]"
  fi
done

echo ""
echo "--- チェックB: design_roadmap.md スコープ分類表との照合 ---"
echo ""

# design_roadmap.md のスコープ分類表から §3.5.x への参照を抽出
# | 機構 | 対応 §3.5 | MVP | Extended | 備考 |
in_scope_table=false
scope_items_found=0

while IFS= read -r line; do
  if [[ "$line" == *"機構"*"MVP"*"Extended"* ]]; then
    in_scope_table=true
    continue
  fi
  [[ "$line" == *"---"* ]] && continue

  if [ "$in_scope_table" = true ]; then
    [[ "$line" != \|* ]] && { in_scope_table=false; continue; }

    name=$(echo "$line" | awk -F'|' '{gsub(/^ +| +$/,"",$2); print $2}')
    sec_ref=$(echo "$line" | awk -F'|' '{gsub(/^ +| +$/,"",$3); print $3}')
    mvp_col=$(echo "$line" | awk -F'|' '{gsub(/^ +| +$/,"",$4); print $4}')
    ext_col=$(echo "$line" | awk -F'|' '{gsub(/^ +| +$/,"",$5); print $5}')

    [ -z "$name" ] && continue
    scope_items_found=$((scope_items_found + 1))

    # セクション番号を抽出
    sec_num=$(echo "$sec_ref" | grep -oP '3\.5\.\d+' | head -1)
    [ -z "$sec_num" ] && continue

    # ロードマップのMVP/Extended分類を判定
    roadmap_tag=""
    if [[ "$mvp_col" == "✓" ]] && [[ "$ext_col" == "—" ]]; then
      roadmap_tag="MVP"
    elif [[ "$mvp_col" == "—" ]] && [[ "$ext_col" == "✓" ]]; then
      roadmap_tag="Extended"
    elif [[ "$mvp_col" == "✓" ]] && [[ "$ext_col" == "✓" ]]; then
      roadmap_tag="MVP/Extended"
    elif [[ "$mvp_col" == "△" ]] || [[ "$ext_col" == "△" ]]; then
      roadmap_tag="MVP/Extended"  # 部分的
    fi

    # game_design_spec.md のタグと照合
    gds_tag="${GDS_TAGS[$sec_num]:-不明}"
    if [ "$roadmap_tag" = "$gds_tag" ]; then
      ok "§${sec_num}「${name}」: 両文書で [${roadmap_tag}] 一致"
    elif [ -z "$roadmap_tag" ]; then
      warn "§${sec_num}「${name}」: design_roadmap.md のMVP/Extended列が不明"
    elif [ "$gds_tag" = "MVP/Extended" ]; then
      # 親セクションが MVP/Extended なら、個別項目が MVP or Extended は整合
      ok "§${sec_num}「${name}」: [${roadmap_tag}] ⊂ 親セクション [${gds_tag}]"
    else
      ng "§${sec_num}「${name}」: game_design_spec=[${gds_tag}] vs design_roadmap=[${roadmap_tag}]"
    fi
  fi
done < "$ROADMAP"

if [ "$scope_items_found" -eq 0 ]; then
  warn "design_roadmap.md にスコープ分類表が見つかりません"
fi

echo ""
echo "--- チェックC: #33 ステータス確認 ---"
echo ""

# game_design_spec.md §7 の #33 のステータスを確認
item33=$(grep -P '^\| 33 \|' "$GDS" 2>/dev/null | head -1)
if [ -n "$item33" ]; then
  status33=$(echo "$item33" | awk -F'|' '{gsub(/^ +| +$/,"",$4); print $4}')
  clean_status=$(echo "$status33" | sed 's/\*\*//g')
  if [[ "$clean_status" == "確定" ]]; then
    ok "#33 ステータス: 確定"
  else
    warn "#33 ステータス: ${clean_status}（ユーザー承認待ち）"
  fi
else
  ng "game_design_spec.md §7 に #33 が見つかりません"
fi

echo ""

# --- 結果サマリー ---
TOTAL=$((OK_COUNT + NG_COUNT))
echo "========================================"
echo "結果: ${OK_COUNT}/${TOTAL} チェック通過"
if [ "$NG_COUNT" -gt 0 ]; then
  echo "  スコープ不整合: ${NG_COUNT} 件"
fi
if [ "$WARN_COUNT" -gt 0 ]; then
  echo "  注意: ${WARN_COUNT} 件"
fi
echo "========================================"

if [ "$NG_COUNT" -gt 0 ]; then
  exit 1
fi
