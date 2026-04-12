#!/usr/bin/env bash
# 文書整合性チェック統合スクリプト
# 全チェックスクリプトを一括実行し、サマリーレポートを出力する。
#
# 使い方:
#   bash scripts/check_all.sh              — 全チェック実行（サマリーのみ）
#   bash scripts/check_all.sh --quick      — 高優先度チェックのみ
#   bash scripts/check_all.sh --verbose    — 全チェック実行（詳細出力）
#
# プロジェクトルートから実行すること。

set -uo pipefail

# --- オプション解析 ---
QUICK=false
VERBOSE=false
for arg in "$@"; do
  case "$arg" in
    --quick)   QUICK=true ;;
    --verbose) VERBOSE=true ;;
  esac
done

# --- チェック項目定義 ---
# 形式: "スクリプトパス|表示名|quickフラグ"
CHECKS=(
  "scripts/check_glossary_terms.sh|用語表記|quick"
  "scripts/check_foreshadowing.sh|伏線整合|quick"
  "scripts/check_cross_references.sh|相互参照|quick"
  "scripts/check_anchor_references.sh|アンカー検証|quick"
  "scripts/check_record_ids.sh|レコードID|full"
  "scripts/check_record_references.sh|レコード参照|full"
  "scripts/check_substories.sh|サブストーリー|full"
  "scripts/check_record_fields.sh|レコードフィールド|full"
  "scripts/check_undecided_consistency.sh|未決定事項|full"
  "scripts/check_scope_sync.sh|スコープ同期|full"
)

# --- 実行 ---
declare -a NAMES
declare -a RESULTS
declare -a SUMMARIES
TOTAL_PASS=0
TOTAL_FAIL=0
TOTAL_NG=0
TOTAL_WARN=0
idx=0

echo ""
if [ "$QUICK" = true ]; then
  echo "=== 文書整合性チェック（quick モード） ==="
else
  echo "=== 文書整合性チェック 総合レポート ==="
fi
echo ""

for entry in "${CHECKS[@]}"; do
  IFS='|' read -r script name mode <<< "$entry"

  # quickモードではfull項目をスキップ
  if [ "$QUICK" = true ] && [ "$mode" = "full" ]; then
    continue
  fi

  # スクリプトの存在チェック
  if [ ! -f "$script" ]; then
    NAMES[$idx]="$name"
    RESULTS[$idx]="SKIP"
    SUMMARIES[$idx]="スクリプト未検出"
    idx=$((idx + 1))
    continue
  fi

  # 実行
  if [ "$VERBOSE" = true ]; then
    echo "────────────────────────────────────────"
    echo "  ${name} (${script})"
    echo "────────────────────────────────────────"
    output=$(bash "$script" 2>&1) || true
    echo "$output"
    echo ""
  else
    output=$(bash "$script" 2>&1) || true
  fi

  # 結果解析: 最終行付近から「結果: X/Y チェック通過」を抽出
  summary_line=$(echo "$output" | grep -P '結果: \d+/\d+ チェック通過' | tail -1)
  ng_count=$(echo "$output" | grep -oP '表記揺れ: \d+ 件|アンカー不整合: \d+ 件|ステータス不整合: \d+ 件|フィールド不整合: \d+ 件|スコープ不整合: \d+ 件|\d+ 件' | grep -oP '\d+' | head -1)
  warn_line=$(echo "$output" | grep -oP '注意: \d+ 件|文脈依存の注意: \d+ 件' | head -1)

  if [ -n "$summary_line" ]; then
    pass=$(echo "$summary_line" | grep -oP '\d+(?=/)')
    total=$(echo "$summary_line" | grep -oP '(?<=/)\d+')
    fail=$((total - pass))

    if [ "$fail" -eq 0 ]; then
      RESULTS[$idx]="PASS"
      SUMMARIES[$idx]="✓ 通過 (${pass}/${total})"
      TOTAL_PASS=$((TOTAL_PASS + 1))
    else
      RESULTS[$idx]="FAIL"
      SUMMARIES[$idx]="NG ${fail}件 (${pass}/${total})"
      TOTAL_FAIL=$((TOTAL_FAIL + 1))
      TOTAL_NG=$((TOTAL_NG + fail))
    fi

    # 注意件数を加算
    if [ -n "$warn_line" ]; then
      wc=$(echo "$warn_line" | grep -oP '\d+')
      TOTAL_WARN=$((TOTAL_WARN + wc))
      SUMMARIES[$idx]="${SUMMARIES[$idx]}  ${warn_line}"
    fi
  else
    # 結果行が見つからない場合
    RESULTS[$idx]="UNKNOWN"
    SUMMARIES[$idx]="結果解析不能"
    TOTAL_FAIL=$((TOTAL_FAIL + 1))
  fi

  NAMES[$idx]="$name"
  idx=$((idx + 1))
done

# --- サマリー出力 ---
if [ "$VERBOSE" = true ]; then
  echo ""
  echo "════════════════════════════════════════"
fi

echo ""
TOTAL_CHECKS=$((TOTAL_PASS + TOTAL_FAIL))

for i in $(seq 0 $((idx - 1))); do
  printf "  %2d. %-20s: %s\n" "$((i + 1))" "${NAMES[$i]}" "${SUMMARIES[$i]}"
done

echo ""
echo "========================================"
echo "  総合: ${TOTAL_PASS}/${TOTAL_CHECKS} カテゴリ通過"
if [ "$TOTAL_NG" -gt 0 ]; then
  echo "  NG合計: ${TOTAL_NG} 件"
fi
if [ "$TOTAL_WARN" -gt 0 ]; then
  echo "  注意合計: ${TOTAL_WARN} 件"
fi
echo "========================================"

if [ "$TOTAL_FAIL" -gt 0 ]; then
  exit 1
fi
