#!/usr/bin/env bash
# コード品質チェック統合スクリプト
# typecheck / lint / test / ファイル行数を一括チェックし、サマリーを出力する。
#
# 使い方:
#   bash scripts/check_code.sh              — 全チェック実行
#   bash scripts/check_code.sh --quick      — 高速チェックのみ（quickモードと同一）
#   bash scripts/check_code.sh --verbose    — 詳細出力
#
# プロジェクトルートから実行すること。

set -uo pipefail

QUICK=false
VERBOSE=false
for arg in "$@"; do
  case "$arg" in
    --quick)   QUICK=true ;;
    --verbose) VERBOSE=true ;;
  esac
done

# --- チェック項目定義 ---
# 形式: "コマンド|表示名|quickフラグ"
CHECKS=(
  "pnpm typecheck|型チェック|quick"
  "pnpm lint|リント|quick"
  "pnpm test|テスト|quick"
  "bash scripts/check_file_size.sh|ファイル行数|quick"
)

# --- 実行 ---
declare -a NAMES
declare -a RESULTS
TOTAL_PASS=0
TOTAL_FAIL=0
idx=0

echo ""
if [ "$QUICK" = true ]; then
  echo "=== コード品質チェック（quick モード） ==="
else
  echo "=== コード品質チェック 総合レポート ==="
fi
echo ""

for entry in "${CHECKS[@]}"; do
  IFS='|' read -r cmd name mode <<< "$entry"

  if [ "$QUICK" = true ] && [ "$mode" = "full" ]; then
    continue
  fi

  if [ "$VERBOSE" = true ]; then
    echo "────────────────────────────────────────"
    echo "  ${name} (${cmd})"
    echo "────────────────────────────────────────"
    output=$(eval "$cmd" 2>&1) && cmd_exit=0 || cmd_exit=$?
    echo "$output"
    echo ""
  else
    output=$(eval "$cmd" 2>&1) && cmd_exit=0 || cmd_exit=$?
  fi

  if [ "$cmd_exit" -eq 0 ]; then
    RESULTS[$idx]="✓ 通過"
    TOTAL_PASS=$((TOTAL_PASS + 1))
  else
    RESULTS[$idx]="NG"
    TOTAL_FAIL=$((TOTAL_FAIL + 1))
  fi

  NAMES[$idx]="$name"
  idx=$((idx + 1))
done

# --- サマリー出力 ---
echo ""
TOTAL_CHECKS=$((TOTAL_PASS + TOTAL_FAIL))

for i in $(seq 0 $((idx - 1))); do
  printf "  %2d. %-16s: %s\n" "$((i + 1))" "${NAMES[$i]}" "${RESULTS[$i]}"
done

echo ""
echo "========================================"
echo "  結果: ${TOTAL_PASS}/${TOTAL_CHECKS} チェック通過"
echo "========================================"

if [ "$TOTAL_FAIL" -gt 0 ]; then
  exit 1
fi
