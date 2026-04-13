#!/usr/bin/env bash
# 相互参照チェックスクリプト
# ドキュメント内のマークダウンリンク・セクション番号参照の存在を検証する。
#
# 使い方: bash scripts/check_cross_references.sh
# プロジェクトルートから実行すること。

set -uo pipefail
export LC_ALL=C.UTF-8

DOCS_DIR="docs"
OK_COUNT=0
NG_COUNT=0
WARN_COUNT=0

ok()   { echo "[OK]  $1"; OK_COUNT=$((OK_COUNT + 1)); }
ng()   { echo "[NG]  $1"; NG_COUNT=$((NG_COUNT + 1)); }
warn() { echo "[注意] $1"; WARN_COUNT=$((WARN_COUNT + 1)); }

# --- 事前キャッシュ ---
mapfile -t MD_FILES < <(find "$DOCS_DIR" -name "*.md" | sort)

# ファイル名→パスのマッピング
declare -A FILENAME_TO_PATH
for f in "${MD_FILES[@]}"; do
  FILENAME_TO_PATH[$(basename "$f")]="$f"
done

# 全ファイルの見出しセクション番号をキャッシュ（改行区切り文字列）
declare -A HEADING_CACHE
for f in "${MD_FILES[@]}"; do
  HEADING_CACHE["$f"]=$'\n'"$(grep -oE '^#{1,6} [0-9]+(\.[0-9]+)*' "$f" 2>/dev/null | grep -oE '[0-9]+(\.[0-9]+)*' || true)"$'\n'
done

has_heading() {
  [[ "${HEADING_CACHE[$1]:-}" == *$'\n'"$2"$'\n'* ]]
}

# --- チェック1: マークダウンリンクのファイル参照 ---
echo "=== チェック1: ファイル参照リンクの有効性 ==="
echo ""

for md_file in "${MD_FILES[@]}"; do
  dir=$(dirname "$md_file")
  bn=$(basename "$md_file")

  while IFS= read -r match; do
    [ -z "$match" ] && continue
    line_num="${match%%:*}"
    rest="${match#*:}"
    # リンクパスを抽出: ](path の形からpathを取得
    link_path=""
    re_lp=']\(([^)#]+)'
    if [[ "$rest" =~ $re_lp ]]; then
      link_path="${BASH_REMATCH[1]}"
    fi
    [ -z "$link_path" ] && continue
    # http(s)リンクはスキップ
    [[ "$link_path" == http://* || "$link_path" == https://* ]] && continue

    target="${dir}/${link_path}"
    if [ -f "$target" ] || [ -d "$target" ]; then
      ok "${bn}:${line_num} → ${link_path}"
    else
      ng "${bn}:${line_num} → ${link_path}（ファイルが見つかりません）"
    fi
  done < <(grep -noP '\[.*?\]\((?!https?://|#)([^)#]+)' "$md_file" 2>/dev/null || true)
done

echo ""

# --- チェック2: セクション番号参照の有効性 ---
echo "=== チェック2: セクション番号参照の有効性 ==="
echo ""

for md_file in "${MD_FILES[@]}"; do
  file_name=$(basename "$md_file")

  refs=$(grep -noE 'セクション[0-9]+\.[0-9]+(\.[0-9]+)?' "$md_file" 2>/dev/null || true)
  [ -z "$refs" ] && continue

  # HTMLコメント範囲をawk一発で計算（行番号カンマ区切り）
  comment_lines=",$(awk '/<!--/{c=1} c{printf NR","} /-->/{c=0}' "$md_file"),"

  # 必要な行番号を収集して一括取得
  declare -A NEEDED_LINES
  while IFS= read -r ref_line; do
    ln="${ref_line%%:*}"
    NEEDED_LINES[$ln]=1
  done <<< "$refs"

  # sed で必要な行だけ抽出
  declare -A LINE_CONTENTS
  sed_expr=""
  for ln in "${!NEEDED_LINES[@]}"; do
    sed_expr+="${ln}p;"
  done
  while IFS= read -r numbered_line; do
    [ -z "$numbered_line" ] && continue
    ln="${numbered_line%%	*}"
    content="${numbered_line#*	}"
    LINE_CONTENTS[$ln]="$content"
  done < <(awk -v lines="${!NEEDED_LINES[*]}" 'BEGIN{split(lines,a," ");for(i in a)m[a[i]]=1} m[NR]{print NR "\t" $0}' "$md_file")

  while IFS= read -r ref_line; do
    line_num="${ref_line%%:*}"
    rest="${ref_line#*:}"

    # セクション番号を抽出（bash正規表現）
    if [[ "$rest" =~ セクション([0-9]+\.[0-9]+(\.[0-9]+)?) ]]; then
      ref="セクション${BASH_REMATCH[1]}"
      sec_num="${BASH_REMATCH[1]}"
    else
      continue
    fi

    # HTMLコメント内はスキップ
    [[ "$comment_lines" == *",${line_num},"* ]] && continue

    line_content="${LINE_CONTENTS[$line_num]:-}"

    # 旧セクション番号はスキップ
    [[ "$line_content" == *"旧${ref}"* || "$line_content" == *"旧セクション"*"${sec_num}"* ]] && continue

    # 例示テキスト内のセクション参照はスキップ（「例：」「例:」の後に出現）
    [[ "$line_content" == *"例："*"${ref}"* || "$line_content" == *"例:"*"${ref}"* ]] && continue

    target_file=""

    # 1. Markdownリンクから明示的なターゲットファイルを抽出
    re_link=']\(([^)]+)\)'
    if [[ "$line_content" =~ $re_link ]]; then
      explicit_target="${BASH_REMATCH[1]}"
      explicit_file="${explicit_target%%#*}"
      if [ -n "$explicit_file" ]; then
        resolved_file=$(cd "$(dirname "$md_file")" && realpath -q "$explicit_file" 2>/dev/null || echo "")
        if [ -n "$resolved_file" ] && [ -f "$resolved_file" ]; then
          # 絶対パスを相対パスに変換（HEADING_CACHEのキーと一致させる）
          target_file=$(realpath --relative-to="$(pwd)" "$resolved_file")
        fi
      fi
    fi

    # 2. プレーンテキスト内のファイル参照
    if [ -z "$target_file" ]; then
      plain_ref_file=$(echo "$line_content" | grep -oP '[a-zA-Z0-9_/]+\.md(?=.{0,80}'"${ref}"')' | tail -1)
      if [ -n "$plain_ref_file" ]; then
        bn=$(basename "$plain_ref_file")
        target_file="${FILENAME_TO_PATH[$bn]:-}"
      fi
    fi

    # 3. 自ファイルのセクション
    if [ -z "$target_file" ] && has_heading "$md_file" "$sec_num"; then
      ok "${file_name}:${line_num} → ${ref}: $(basename "$md_file") に見出しあり（自己参照）"
      continue
    fi

    # 4. デフォルト
    if [ -z "$target_file" ]; then
      if [[ "$line_content" != *"foreshadowing_management.md"* ]] || [[ "$line_content" == *"game_design_spec.md"*"${ref}"* ]]; then
        target_file="${DOCS_DIR}/game_design_spec.md"
      else
        target_file="${DOCS_DIR}/foreshadowing_management.md"
      fi
    fi

    if has_heading "$target_file" "$sec_num"; then
      ok "${file_name}:${line_num} → ${ref}: $(basename "$target_file") に見出しあり"
    else
      warn "${file_name}:${line_num} → ${ref}: $(basename "$target_file") に直接の見出しなし（複合参照の可能性）"
    fi
  done <<< "$refs"

  unset NEEDED_LINES LINE_CONTENTS
done

echo ""

# --- チェック3: #xx（未決定事項番号）参照の有効性 ---
echo "=== チェック3: 未決定事項番号（#xx）参照の有効性 ==="
echo ""

GAME_SPEC="${DOCS_DIR}/game_design_spec.md"

declare -A VALID_ITEMS_MAP
while IFS= read -r item; do
  VALID_ITEMS_MAP["$item"]=1
done < <(sed -n '/^## 7\. 未決定事項/,/^---$/p' "$GAME_SPEC" | grep -oP '^\| \K[0-9]+' | sort -n)

# セクション7の最大項目番号を算出（超過分はGitHub Issue参照として除外）
MAX_ITEM=0
for item in "${!VALID_ITEMS_MAP[@]}"; do
  [ "$item" -gt "$MAX_ITEM" ] && MAX_ITEM="$item"
done

for md_file in "${MD_FILES[@]}"; do
  file_name=$(basename "$md_file")

  matches=$(grep -noP '(?<![#/\w])#([0-9]{1,2})(?!\d)' "$md_file" 2>/dev/null || true)
  [ -z "$matches" ] && continue

  # 必要な行番号を収集して一括取得
  declare -A NEEDED_LINES3
  while IFS= read -r match; do
    ln="${match%%:*}"
    NEEDED_LINES3[$ln]=1
  done <<< "$matches"

  declare -A LINE_CONTENTS3
  while IFS= read -r numbered_line; do
    [ -z "$numbered_line" ] && continue
    ln="${numbered_line%%	*}"
    content="${numbered_line#*	}"
    LINE_CONTENTS3[$ln]="$content"
  done < <(awk -v lines="${!NEEDED_LINES3[*]}" 'BEGIN{split(lines,a," ");for(i in a)m[a[i]]=1} m[NR]{print NR "\t" $0}' "$md_file")

  while IFS= read -r match; do
    line_num="${match%%:*}"
    rest="${match#*:}"

    # 項目番号を抽出
    re_item='#([0-9]+)'
    if [[ "$rest" =~ $re_item ]]; then
      item_num="${BASH_REMATCH[1]}"
    else
      continue
    fi

    # セクション7の範囲外はGitHub Issue参照として除外
    [ "$item_num" -gt "$MAX_ITEM" ] && continue

    line_content="${LINE_CONTENTS3[$line_num]:-}"
    # 見出し行はスキップ
    [[ "$line_content" == "#"* ]] && continue

    if [ -n "${VALID_ITEMS_MAP[$item_num]+_}" ]; then
      ok "${file_name}:${line_num} → #${item_num}: セクション7に存在"
    else
      warn "${file_name}:${line_num} → #${item_num}: セクション7に該当項目なし（異なる文脈の可能性）"
    fi
  done <<< "$matches"

  unset NEEDED_LINES3 LINE_CONTENTS3
done

echo ""

# --- 結果サマリー ---
TOTAL=$((OK_COUNT + NG_COUNT + WARN_COUNT))
echo "========================================"
echo "結果: ${OK_COUNT}/${TOTAL} チェック通過"
if [ "$NG_COUNT" -gt 0 ]; then
  echo "  不整合: ${NG_COUNT} 件"
fi
if [ "$WARN_COUNT" -gt 0 ]; then
  echo "  注意: ${WARN_COUNT} 件"
fi
echo "========================================"

if [ "$NG_COUNT" -gt 0 ]; then
  exit 1
fi
