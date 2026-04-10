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

# --- チェック1: マークダウンリンクのファイル参照 ---
echo "=== チェック1: ファイル参照リンクの有効性 ==="
echo ""

for md_file in $(find "$DOCS_DIR" -name "*.md" | sort); do
  dir=$(dirname "$md_file")

  matches=$(grep -noP '\[.*?\]\((?!https?://|#)([^)#]+)' "$md_file" 2>/dev/null || true)
  if [ -z "$matches" ]; then
    continue
  fi

  while IFS= read -r match; do
    line_num="${match%%:*}"
    link_path=$(echo "$match" | grep -oP '\((?!https?://|#)\K[^)#]+' || true)

    if [ -z "$link_path" ]; then
      continue
    fi

    target="${dir}/${link_path}"

    if [ -f "$target" ] || [ -d "$target" ]; then
      ok "$(basename "$md_file"):${line_num} → ${link_path}"
    else
      ng "$(basename "$md_file"):${line_num} → ${link_path}（ファイルが見つかりません）"
    fi
  done <<< "$matches"
done

echo ""

# --- チェック2: セクション番号参照の有効性 ---
echo "=== チェック2: セクション番号参照の有効性 ==="
echo ""

for md_file in $(find "$DOCS_DIR" -name "*.md" | sort); do
  file_name=$(basename "$md_file")

  refs=$(grep -noE 'セクション[0-9]+\.[0-9]+(\.[0-9]+)?' "$md_file" 2>/dev/null || true)

  if [ -z "$refs" ]; then
    continue
  fi

  while IFS= read -r ref_line; do
    line_num="${ref_line%%:*}"
    ref=$(echo "$ref_line" | grep -oE 'セクション[0-9]+\.[0-9]+(\.[0-9]+)?' || true)
    sec_num=$(echo "$ref" | grep -oE '[0-9]+\.[0-9]+(\.[0-9]+)?' || true)

    if [ -z "$sec_num" ]; then
      continue
    fi

    # HTMLコメント内の参照はスキップ（ファイル内部の番号体系等の誤検出を防止）
    in_comment=$(awk -v target="$line_num" '
      BEGIN { in_c=0 }
      /<!--/ { in_c=1 }
      NR==target { print in_c; exit }
      /-->/ { in_c=0 }
    ' "$md_file")
    if [ "$in_comment" = "1" ]; then
      continue
    fi

    line_content=$(sed -n "${line_num}p" "$md_file")

    # 旧セクション番号（リネーム履歴）はスキップ
    if echo "$line_content" | grep -qP "旧${ref}|旧セクション[0-9.]*${sec_num}"; then
      continue
    fi

    # 例示テキスト内のセクション番号はスキップ（例：「セクション4.7.4参照」）
    if echo "$line_content" | grep -qP '例.*「[^」]*'"${ref}"'[^」]*」'; then
      continue
    fi

    target_file=""

    # 1. Markdownリンクから明示的なターゲットファイルを抽出
    # 例: [episodes/episode4.md セクション8.4](../episodes/episode4.md#84-...) → episode4.md
    explicit_target=$(echo "$line_content" | grep -oE "\[([^]]*${ref}[^]]*)\]\(([^)]+)\)" | grep -oE '\]\([^)]+\)' | grep -oE '\(.*\)' | tr -d '()' | head -1)
    if [ -n "$explicit_target" ]; then
      explicit_file="${explicit_target%%#*}"
      resolved_file=$(cd "$(dirname "$md_file")" && realpath -q "$explicit_file" 2>/dev/null || echo "")
      if [ -n "$resolved_file" ] && [ -f "$resolved_file" ]; then
        target_file="$resolved_file"
      fi
    fi

    # 2. プレーンテキスト内のファイル参照を検出（例: "episode5.md セクション10.4"）
    #    ファイル名から80文字以内にセクション参照がある場合のみ対象とし、
    #    最も近い（最後にマッチした）ファイル名を採用する
    if [ -z "$target_file" ]; then
      plain_ref_file=$(echo "$line_content" | grep -oP '[a-zA-Z0-9_/]+\.md(?=.{0,80}'"${ref}"')' | tail -1)
      if [ -n "$plain_ref_file" ]; then
        found_file=$(find "$DOCS_DIR" -name "$(basename "$plain_ref_file")" -type f 2>/dev/null | head -1)
        if [ -n "$found_file" ]; then
          target_file="$found_file"
        fi
      fi
    fi

    # 3. 自ファイルのセクションを確認（変更履歴での自己参照）
    if [ -z "$target_file" ] && grep -qE "^#{1,6} ${sec_num}" "$md_file" 2>/dev/null; then
      ok "${file_name}:${line_num} → ${ref}: $(basename "$md_file") に見出しあり（自己参照）"
      continue
    fi

    # 4. デフォルト: game_design_spec.md または foreshadowing_management.md
    if [ -z "$target_file" ]; then
      if echo "$line_content" | grep -qv 'foreshadowing_management.md' || echo "$line_content" | grep -q "game_design_spec.md.*${ref}"; then
        target_file="${DOCS_DIR}/game_design_spec.md"
      else
        target_file="${DOCS_DIR}/foreshadowing_management.md"
      fi
    fi

    if grep -qE "^#{1,6} ${sec_num}" "$target_file" 2>/dev/null; then
      ok "${file_name}:${line_num} → ${ref}: $(basename "$target_file") に見出しあり"
    else
      warn "${file_name}:${line_num} → ${ref}: $(basename "$target_file") に直接の見出しなし（複合参照の可能性）"
    fi
  done <<< "$refs"
done

echo ""

# --- チェック3: #xx（未決定事項番号）参照の有効性 ---
echo "=== チェック3: 未決定事項番号（#xx）参照の有効性 ==="
echo ""

GAME_SPEC="${DOCS_DIR}/game_design_spec.md"

# セクション7に存在する項目番号を収集
mapfile -t VALID_ITEMS < <(sed -n '/^## 7\. 未決定事項/,/^---$/p' "$GAME_SPEC" | grep -oP '^\| \K[0-9]+' | sort -n)

for md_file in $(find "$DOCS_DIR" -name "*.md" | sort); do
  file_name=$(basename "$md_file")

  matches=$(grep -noP '(?<![#/\w])#([0-9]{1,2})(?!\d)' "$md_file" 2>/dev/null || true)
  if [ -z "$matches" ]; then
    continue
  fi

  while IFS= read -r match; do
    line_num="${match%%:*}"
    item_num=$(echo "$match" | grep -oP '#\K[0-9]+' || true)

    if [ -z "$item_num" ]; then
      continue
    fi

    line_content=$(sed -n "${line_num}p" "$md_file")
    if echo "$line_content" | grep -qE "^#{1,6} "; then
      continue
    fi

    found=false
    for valid in "${VALID_ITEMS[@]}"; do
      if [ "$item_num" = "$valid" ]; then
        found=true
        break
      fi
    done

    if [ "$found" = true ]; then
      ok "${file_name}:${line_num} → #${item_num}: セクション7に存在"
    else
      warn "${file_name}:${line_num} → #${item_num}: セクション7に該当項目なし（異なる文脈の可能性）"
    fi
  done <<< "$matches"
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
