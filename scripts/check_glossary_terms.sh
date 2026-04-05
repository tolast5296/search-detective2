#!/usr/bin/env bash
# 用語表記チェックスクリプト
# 指定ファイル（または全ドキュメント）内の非推奨表記を検出する。
# glossary.md セクション4「表記揺れ対応表」を基準にチェック。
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

ng() { echo "[NG]  $1"; NG_COUNT=$((NG_COUNT + 1)); }
ok() { echo "[OK]  $1"; OK_COUNT=$((OK_COUNT + 1)); }

# glossary.md セクション4 から非推奨表記を抽出
# 形式: | 推奨表記 | 非推奨表記 | 備考 |
# 非推奨表記には「、」区切りで複数ある場合がある

declare -A TERM_MAP
# 手動定義（glossary.mdの表記揺れ対応表に基づく）
# キー=非推奨表記の検索パターン、値=推奨表記
TERM_MAP["どんでん返し"]="おっふ"
TERM_MAP["オチ"]="おっふ"
TERM_MAP["Phase"]="フェーズ"

# 「ツクモ」は文脈依存（検索キーワード文脈での使用は許容）なので除外
# 「分野」もIP文脈限定なので自動チェック困難 → 除外

# チェック対象ファイルの決定
if [ $# -ge 1 ]; then
  FILES=("$@")
else
  # docs/ 配下の全mdファイル（glossary.md自体は除外）
  mapfile -t FILES < <(find "$DOCS_DIR" -name "*.md" ! -name "glossary.md" | sort)
fi

echo "=== 用語表記チェック ==="
echo ""

for file in "${FILES[@]}"; do
  if [ ! -f "$file" ]; then
    ng "${file}: ファイルが見つかりません"
    continue
  fi

  file_has_issue=false

  for term in "${!TERM_MAP[@]}"; do
    recommended="${TERM_MAP[$term]}"

    # glossary.md自体はスキップ（定義のため非推奨表記が含まれる）
    if [[ "$file" == *"glossary.md" ]]; then
      continue
    fi

    matches=$(grep -n "$term" "$file" 2>/dev/null || true)
    if [ -n "$matches" ]; then
      while IFS= read -r match; do
        line_num="${match%%:*}"
        line_content="${match#*:}"

        # game_design_spec.md L80 の「どんでん返し」は既知（glossaryの備考に記載）
        # ただし報告はする（修正予定のため）
        ng "${file}:${line_num}: 「${term}」→推奨表記「${recommended}」: ${line_content}"
        file_has_issue=true
      done <<< "$matches"
    fi
  done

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
echo "========================================"

if [ "$NG_COUNT" -gt 0 ]; then
  exit 1
fi
