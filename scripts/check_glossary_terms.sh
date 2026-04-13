#!/usr/bin/env bash
# 用語表記チェックスクリプト
# 指定ファイル（または全ドキュメント）内の非推奨表記を検出する。
# glossary.md セクション4「表記揺れ対応表」からパターンを動的に抽出してチェック。
#
# 使い方:
#   bash scripts/check_glossary_terms.sh <ファイル>   — 指定ファイルをチェック
#   bash scripts/check_glossary_terms.sh              — docs/ 配下全ファイルをチェック
#
# プロジェクトルートから実行すること。

set -euo pipefail
export LC_ALL=C.UTF-8

DOCS_DIR="docs"
GLOSSARY="${DOCS_DIR}/glossary.md"

OK_COUNT=0
NG_COUNT=0
WARN_COUNT=0

ng()   { echo "[NG]  $1"; NG_COUNT=$((NG_COUNT + 1)); }
ok()   { echo "[OK]  $1"; OK_COUNT=$((OK_COUNT + 1)); }
warn() { echo "[注意] $1"; WARN_COUNT=$((WARN_COUNT + 1)); }

if [ ! -f "$GLOSSARY" ]; then
  echo "[NG] glossary.md が見つかりません: ${GLOSSARY}"
  exit 1
fi

# --- glossary.md セクション4 から表記揺れ対応表を動的に抽出 ---
# 形式: | 推奨表記 | 非推奨表記 | 備考 |
# 非推奨表記は「、」区切りで複数の場合あり
# 備考に「許容」「文脈」を含む or 非推奨表記に（補足）がある → 文脈依存（[注意]レベル）

declare -A TERM_MAP           # 非推奨表記→推奨表記（[NG]レベル）
declare -A CONTEXT_TERM_MAP   # 文脈依存の非推奨表記→推奨表記（[注意]レベル）

in_section4=false
while IFS= read -r line; do
  if [[ "$line" =~ ^"## 4." ]]; then
    in_section4=true
    continue
  fi
  if [ "$in_section4" = true ] && [[ "$line" =~ ^"##" ]]; then
    break
  fi
  # テーブル行を処理（ヘッダー行とセパレータ行を除外）
  if [ "$in_section4" = true ] && [[ "$line" == \|* ]] && [[ "$line" != *"---"* ]] && [[ "$line" != *"推奨表記"* ]]; then
    recommended=$(echo "$line" | awk -F'|' '{gsub(/^ +| +$/,"",$2); print $2}')
    non_rec_raw=$(echo "$line" | awk -F'|' '{gsub(/^ +| +$/,"",$3); print $3}')
    notes=$(echo "$line" | awk -F'|' '{gsub(/^ +| +$/,"",$4); print $4}')

    # 文脈依存かどうか判定
    is_context=false
    if [[ "$notes" == *"許容"* ]] || [[ "$notes" == *"文脈"* ]] || [[ "$non_rec_raw" == *"（"* ]]; then
      is_context=true
    fi

    # 「、」で分割して各非推奨パターンを登録
    while IFS= read -r raw_term; do
      [ -z "$raw_term" ] && continue
      # 括弧内の補足を除去して検索パターンを抽出
      search_term=$(echo "$raw_term" | sed 's/（[^）]*）//g' | sed 's/^ *//;s/ *$//')
      [ -z "$search_term" ] && continue

      if [ "$is_context" = true ]; then
        CONTEXT_TERM_MAP["$search_term"]="$recommended"
      else
        TERM_MAP["$search_term"]="$recommended"
      fi
    done < <(printf '%s' "$non_rec_raw" | awk -v RS='、' '{gsub(/^ +| +$/,""); if(length>0) print}')
  fi
done < "$GLOSSARY"

# --- チェック対象ファイルの決定 ---
if [ $# -ge 1 ]; then
  FILES=("$@")
else
  mapfile -t FILES < <(find "$DOCS_DIR" -name "*.md" ! -name "glossary.md" | sort)
fi

echo "=== 用語表記チェック ==="
echo ""

# --- 用語チェック関数 ---
# check_term <file> <term> <recommended> <severity>
# severity: "ng" | "warn"
# CODE_BLOCK_LINES はグローバル連想配列として参照
# 戻り値: 0=問題検出あり, 1=問題なし
check_term() {
  local file="$1" term="$2" recommended="$3" severity="$4"
  local found=false

  local matches
  matches=$(grep -n "$term" "$file" 2>/dev/null || true)
  [ -z "$matches" ] && return 1

  while IFS= read -r match; do
    local line_num="${match%%:*}"
    local line_content="${match#*:}"

    # コードブロック内はスキップ
    [ -n "${CODE_BLOCK_LINES[$line_num]+_}" ] && continue

    # インラインコード除去後に再チェック
    local stripped
    stripped=$(echo "$line_content" | sed 's/`[^`]*`//g')
    echo "$stripped" | grep -q "$term" 2>/dev/null || continue

    # 「Phase」固有のスキップルール
    if [ "$term" = "Phase" ]; then
      local cleaned
      cleaned=$(echo "$stripped" | sed -E 's/Phase[A-Za-z0-9_]+//g; s/Phase [0-9][A-Za-z0-9._-]*//g; s/\bphase\b//gi; s/\bsubPhase\b//gi')
      echo "$cleaned" | grep -q "Phase" 2>/dev/null || continue
    fi

    # 文脈依存: TSUKUMO/ツクモはナラティブ系ファイルで常に許容
    if [ "$severity" = "warn" ] && [[ "$term" == "TSUKUMO" || "$term" == "ツクモ" ]]; then
      case "$file" in
        *episodes/*|*records/*|*game_design_spec*|*foreshadowing_management*|*brand_concept*|*evaluation/*)
          continue
          ;;
      esac
    fi

    # 文脈依存: 分野はIP法文脈の行のみ警告（一般的な「技術分野」等は許容）
    if [ "$severity" = "warn" ] && [ "$term" = "分野" ]; then
      if ! echo "$stripped" | grep -qE '(特許|商標|意匠|知的財産|知財|法域)'; then
        continue
      fi
    fi

    if [ "$severity" = "ng" ]; then
      ng "${file}:${line_num}: 「${term}」→推奨表記「${recommended}」: ${line_content}"
    else
      # 文脈依存パターンは個別出力せずカウントのみ（ノイズ抑制）
      WARN_COUNT=$((WARN_COUNT + 1))
    fi
    found=true
  done <<< "$matches"

  [ "$found" = true ] && return 0 || return 1
}

# --- 各ファイルのチェック ---
for file in "${FILES[@]}"; do
  if [ ! -f "$file" ]; then
    ng "${file}: ファイルが見つかりません"
    continue
  fi

  # glossary.md自体はスキップ（定義のため非推奨表記が含まれる）
  if [[ "$file" == *"glossary.md" ]]; then
    ok "${file}: 非推奨表記なし"
    continue
  fi

  file_has_issue=false

  # コードブロック（```〜```）内の行番号を事前計算
  declare -A CODE_BLOCK_LINES
  in_code_block=false
  line_idx=0
  while IFS= read -r line || [ -n "$line" ]; do
    line_idx=$((line_idx + 1))
    if [[ "$line" =~ ^\`\`\` ]]; then
      if [ "$in_code_block" = true ]; then
        in_code_block=false
      else
        in_code_block=true
      fi
      CODE_BLOCK_LINES[$line_idx]=1
    elif [ "$in_code_block" = true ]; then
      CODE_BLOCK_LINES[$line_idx]=1
    fi
  done < "$file"

  # [NG]レベル: 明確な非推奨表記
  for term in "${!TERM_MAP[@]}"; do
    if check_term "$file" "$term" "${TERM_MAP[$term]}" "ng"; then
      file_has_issue=true
    fi
  done

  # [注意]レベル: 文脈依存の非推奨表記（カウントのみ、file_has_issueは変更しない）
  for term in "${!CONTEXT_TERM_MAP[@]}"; do
    check_term "$file" "$term" "${CONTEXT_TERM_MAP[$term]}" "warn" || true
  done

  unset CODE_BLOCK_LINES

  if [ "$file_has_issue" = false ]; then
    ok "${file}: 非推奨表記なし"
  fi
done

echo ""

# --- 結果サマリー ---
TOTAL=$((OK_COUNT + NG_COUNT))
echo "========================================"
echo "結果: ${OK_COUNT}/${TOTAL} チェック通過"
if [ "$NG_COUNT" -gt 0 ]; then
  echo "  表記揺れ: ${NG_COUNT} 件"
fi
if [ "$WARN_COUNT" -gt 0 ]; then
  echo "  文脈依存の注意: ${WARN_COUNT} 件"
fi
echo "========================================"

if [ "$NG_COUNT" -gt 0 ]; then
  exit 1
fi
