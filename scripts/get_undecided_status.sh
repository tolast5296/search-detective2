#!/usr/bin/env bash
# 未決定事項ステータス抽出スクリプト
# game_design_spec.md セクション7 の未決定事項を抽出する。
# 引数なしで全件、引数ありで該当番号のみ表示。
#
# 使い方:
#   bash scripts/get_undecided_status.sh          — 全件表示
#   bash scripts/get_undecided_status.sh 7         — #7のみ表示
#   bash scripts/get_undecided_status.sh 確定       — ステータスでフィルタ
#   bash scripts/get_undecided_status.sh 未定       — ステータスでフィルタ
#
# プロジェクトルートから実行すること。

set -euo pipefail
export LC_ALL=C.UTF-8

DOCS_DIR="docs"
GAME_SPEC="${DOCS_DIR}/game_design_spec.md"

# セクション7を抽出（次の「## 」まで）
SECTION7=$(sed -n '/^## 7\. 未決定事項/,/^---$/p' "$GAME_SPEC")

echo "=== 未決定事項（game_design_spec.md セクション7） ==="
echo ""

if [ $# -eq 0 ]; then
  # 全件表示
  echo "$SECTION7"
else
  FILTER="$1"

  # 数値なら項目番号でフィルタ
  if [[ "$FILTER" =~ ^[0-9]+$ ]]; then
    echo "$SECTION7" | head -3  # ヘッダー行
    echo "$SECTION7" | grep -E "^\| ${FILTER} \|" || echo "(#${FILTER} は見つかりません)"
  else
    # テキストでフィルタ（ステータスやキーワード）
    echo "$SECTION7" | head -3  # ヘッダー行
    echo "$SECTION7" | grep -E "$FILTER" || echo "(「${FILTER}」に一致する項目はありません)"
  fi
fi
