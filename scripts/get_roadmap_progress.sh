#!/usr/bin/env bash
# ロードマップ進捗確認スクリプト
#
# 使い方:
#   bash scripts/get_roadmap_progress.sh           — 進捗サマリーと次のマイルストーンを表示
#   bash scripts/get_roadmap_progress.sh --rework N — Phase N を修正する場合の影響分析
#
# プロジェクトルートから実行すること。

set -euo pipefail
export LC_ALL=C.UTF-8

ROADMAP="docs/design_roadmap.md"

if [ ! -f "$ROADMAP" ]; then
  echo "エラー: ${ROADMAP} が見つかりません。プロジェクトルートから実行してください。"
  exit 1
fi

# === Phase定義 ===
PHASE_NAMES=(
  [1]="物語設計の完成"
  [2]="レコード設計"
  [3]="UI仕様書"
  [4]="技術設計書"
  [5]="アセット管理表"
)

PHASE_SKILLS=(
  [1]="narrative-design.md（補助: spec-review.md）"
  [2]="search-database.md（補助: narrative-design.md）"
  [3]="ui-jpplatpat.md"
  [4]="electron-feature.md, save-system.md"
  [5]="（なし）"
)

# Phase間の依存関係: Phase N → 下流Phase
# Phase 1 → 2 → 3 → 4 → 5
PHASE_DOWNSTREAM_1="2 3 4 5"
PHASE_DOWNSTREAM_2="3 4 5"
PHASE_DOWNSTREAM_3="4 5"
PHASE_DOWNSTREAM_4="5"
PHASE_DOWNSTREAM_5=""

# Phase→関連する変更シナリオ
PHASE_SCENARIOS_1="2.3(oppu) 2.4(status) 2.5(story)"
PHASE_SCENARIOS_2="2.1(skill) 2.2(noise) 2.6(record) 2.8(record内容) 2.9(データモデル) 2.10(サブストーリー)"
PHASE_SCENARIOS_3="（変更シナリオなし — Phase 4技術設計に直結）"
PHASE_SCENARIOS_4="（変更シナリオなし — 実装に直結）"
PHASE_SCENARIOS_5="（なし）"

# === 進捗トラッカーセクションを抽出 ===
# 「## 進捗トラッカー」から「## 0. 現状サマリー」の直前まで
extract_tracker() {
  sed -n '/^## 進捗トラッカー$/,/^## 0\./p' "$ROADMAP" | sed '$d'
}

# === Phase別のマイルストーンを抽出 ===
# 引数: Phase番号
extract_phase_milestones() {
  local phase_num="$1"
  extract_tracker | sed -n "/^### Phase ${phase_num}:/,/^###/p" | sed '$d' | grep '^\- \[' || true
}

# === 進捗カウント ===
count_progress() {
  local phase_num="$1"
  local milestones
  milestones=$(extract_phase_milestones "$phase_num")
  if [ -z "$milestones" ]; then
    echo "0 0"
    return
  fi
  local done
  local total
  done=$(echo "$milestones" | grep -c '^\- \[x\]' || true)
  total=$(echo "$milestones" | wc -l | tr -d ' ')
  echo "$done $total"
}

# === 通常モード: 進捗サマリー ===
show_progress() {
  echo "=== ロードマップ進捗 ==="
  echo ""

  local grand_done=0
  local grand_total=0
  local current_phase=""

  for phase in 1 2 3 4 5; do
    read -r done total <<< "$(count_progress "$phase")"
    grand_done=$((grand_done + done))
    grand_total=$((grand_total + total))

    local status_mark=""
    if [ "$done" -eq "$total" ] && [ "$total" -gt 0 ]; then
      status_mark=" ✓"
    fi
    echo "  Phase ${phase}: ${done}/${total} 完了${status_mark}"

    # 最初の未完了Phaseを記録
    if [ -z "$current_phase" ] && [ "$done" -lt "$total" ]; then
      current_phase="$phase"
    fi
  done

  local pct=0
  if [ "$grand_total" -gt 0 ]; then
    pct=$((grand_done * 100 / grand_total))
  fi
  echo ""
  echo "  合計: ${grand_done}/${grand_total} (${pct}%)"

  # 現在のPhase
  echo ""
  if [ -z "$current_phase" ]; then
    echo "=== 全Phase完了 ==="
    echo "実装フェーズへ移行可能。GitHub Issuesでの管理を開始してください。"
  else
    echo "=== 現在のPhase ==="
    echo "  Phase ${current_phase}: ${PHASE_NAMES[$current_phase]}"

    # 次のマイルストーン
    echo ""
    echo "=== 次のマイルストーン ==="
    local next_milestone
    next_milestone=$(extract_phase_milestones "$current_phase" | grep '^\- \[ \]' | head -1)
    if [ -n "$next_milestone" ]; then
      echo "  ${next_milestone}"
    fi

    # 推奨スキル
    echo ""
    echo "=== 推奨スキル ==="
    echo "  .claude/skills/${PHASE_SKILLS[$current_phase]}"
  fi
}

# === 手戻りモード: 影響分析 ===
show_rework() {
  local target_phase="$1"

  if [ "$target_phase" -lt 1 ] || [ "$target_phase" -gt 5 ]; then
    echo "エラー: Phase番号は1〜5で指定してください。"
    exit 1
  fi

  echo "=== Phase ${target_phase}（${PHASE_NAMES[$target_phase]}）手戻り影響分析 ==="
  echo ""

  # 下流Phaseを取得
  local downstream_var="PHASE_DOWNSTREAM_${target_phase}"
  local downstream="${!downstream_var}"

  if [ -z "$downstream" ]; then
    echo "下流Phaseなし（Phase ${target_phase} は最終Phaseです）。"
    echo ""
  else
    echo "影響を受ける下流Phase:"
    for dp in $downstream; do
      echo "  Phase ${dp}: ${PHASE_NAMES[$dp]}"
    done
    echo ""

    # 再検証が必要なマイルストーン（完了済みのもの）
    echo "再検証が必要なマイルストーン:"
    local has_completed=false
    for dp in $downstream; do
      local completed_milestones
      completed_milestones=$(extract_phase_milestones "$dp" | grep '^\- \[x\]' || true)
      if [ -n "$completed_milestones" ]; then
        has_completed=true
        echo "  Phase ${dp}:"
        echo "$completed_milestones" | while read -r line; do
          echo "    ${line}"
        done
      else
        echo "  Phase ${dp}: （未着手または未完了のため影響なし）"
      fi
    done

    if [ "$has_completed" = false ]; then
      echo "  （下流Phaseに完了済みマイルストーンがないため、再検証は不要）"
    fi
    echo ""
  fi

  # 関連する変更シナリオ
  local scenarios_var="PHASE_SCENARIOS_${target_phase}"
  local scenarios="${!scenarios_var}"

  echo "関連する変更シナリオ:"
  for scenario in $scenarios; do
    echo "  ${scenario}"
  done
  echo ""
  echo "→ bash scripts/get_change_checklist.sh <シナリオ> で詳細手順を確認"
}

# === メイン ===
if [ $# -eq 0 ]; then
  show_progress
elif [ "$1" = "--rework" ]; then
  if [ $# -lt 2 ]; then
    echo "使い方: bash scripts/get_roadmap_progress.sh --rework <Phase番号(1-5)>"
    exit 1
  fi
  show_rework "$2"
else
  echo "使い方:"
  echo "  bash scripts/get_roadmap_progress.sh           — 進捗サマリー"
  echo "  bash scripts/get_roadmap_progress.sh --rework N — Phase N の手戻り影響分析"
  exit 1
fi
