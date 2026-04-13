#!/usr/bin/env bash
# 実装フェーズ進捗確認スクリプト
#
# 使い方:
#   bash scripts/get_implementation_progress.sh         — 進捗サマリーと次の着手可能Issueを表示
#   bash scripts/get_implementation_progress.sh --next  — 次に着手可能なIssueのみ表示
#
# プロジェクトルートから実行すること。

set -euo pipefail
export LC_ALL=C.UTF-8

PROGRESS="docs/implementation_progress.md"

if [ ! -f "$PROGRESS" ]; then
  echo "エラー: ${PROGRESS} が見つかりません。プロジェクトルートから実行してください。"
  exit 1
fi

# === マイルストーン進捗の集計 ===
show_summary() {
  echo "=== 実装フェーズ進捗 ==="
  echo ""

  local total_done=0
  local total_all=0

  # サマリーテーブルをパース（M0〜M9の行）
  while IFS='|' read -r _ num name progress status _; do
    num=$(echo "$num" | xargs)
    name=$(echo "$name" | xargs)
    progress=$(echo "$progress" | xargs)
    status=$(echo "$status" | xargs)

    if [[ "$num" =~ ^M[0-9] ]]; then
      # progress は "X/Y" 形式
      done_count=$(echo "$progress" | cut -d'/' -f1)
      all_count=$(echo "$progress" | cut -d'/' -f2)
      total_done=$((total_done + done_count))
      total_all=$((total_all + all_count))

      # ステータスに応じた表示（元データの絵文字を除去）
      local clean_status
      clean_status=$(echo "$status" | sed 's/[✅🔵⏳🟡] *//g')
      if [[ "$status" == *"完了"* ]]; then
        printf "  %s %s: %s ✓\n" "$num" "$name" "$progress"
      elif [[ "$status" == *"blocked"* ]]; then
        printf "  %s %s: %s ⏳ %s\n" "$num" "$name" "$progress" "$clean_status"
      elif [[ "$status" == *"review"* ]]; then
        printf "  %s %s: %s 🟡 %s\n" "$num" "$name" "$progress" "$clean_status"
      else
        printf "  %s %s: %s 🔵 %s\n" "$num" "$name" "$progress" "$clean_status"
      fi
    fi
  done < <(grep '^ *|' "$PROGRESS" | grep -E '^\s*\|.*M[0-9]')

  echo ""
  if [ "$total_all" -gt 0 ]; then
    local pct=$((total_done * 100 / total_all))
    echo "  合計: ${total_done}/${total_all} (${pct}%)"
  fi
  echo ""
}

# === 次に着手可能なIssue ===
show_next() {
  echo "=== 次に着手可能なIssue ==="
  echo ""

  # マイルストーン詳細セクションから未完了エントリを動的に抽出
  # - [ ] で始まる行（未完了）を取得
  # - in-progress / review / blocked マーカー付きを除外
  # ファイル記載順（M0→M9→Infra→Extended）で出力される
  grep -E '^\- \[ \] ' "$PROGRESS" \
    | grep -v '`in-progress`' \
    | grep -v '`review`' \
    | grep -v '`blocked`' \
    | while IFS= read -r line; do
        echo "  $line"
      done

  echo ""
}

# === メイン ===
case "${1:-}" in
  --next)
    show_next
    ;;
  *)
    show_summary
    show_next
    ;;
esac
