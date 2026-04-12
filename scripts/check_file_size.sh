#!/usr/bin/env bash
# ソースファイル行数チェック
# コードファイル: 200行上限、テストファイル: 300行上限
# 上限を超えたファイルを警告として報告する。
#
# 使い方:
#   bash scripts/check_file_size.sh
#
# プロジェクトルートから実行すること。

set -uo pipefail

CODE_LIMIT=200
TEST_LIMIT=300

TOTAL=0
OVER=0
DETAILS=""

while IFS= read -r file; do
  [ -z "$file" ] && continue
  lines=$(wc -l < "$file")
  TOTAL=$((TOTAL + 1))

  # テストファイル判定
  if [[ "$file" =~ \.(test|spec)\.(ts|tsx)$ ]]; then
    limit=$TEST_LIMIT
    kind="テスト"
  else
    limit=$CODE_LIMIT
    kind="コード"
  fi

  if [ "$lines" -gt "$limit" ]; then
    OVER=$((OVER + 1))
    DETAILS="${DETAILS}  NG: ${file} (${lines}行 > ${kind}上限${limit}行)\n"
  fi
done < <(find src/ -type f \( -name '*.ts' -o -name '*.tsx' \) 2>/dev/null)

PASS=$((TOTAL - OVER))

if [ -n "$DETAILS" ]; then
  echo -e "$DETAILS"
fi

echo "結果: ${PASS}/${TOTAL} チェック通過"
if [ "$OVER" -gt 0 ]; then
  echo "注意: ${OVER} 件のファイルが行数上限を超過しています"
  exit 1
fi
