#!/usr/bin/env bash
# 進捗トラッカー自動同期スクリプト
#
# GitHub API から Issue の open/closed 状態を取得し、
# docs/implementation_progress.md のチェックボックス・サマリー・全体進捗を同期する。
#
# 使い方:
#   bash scripts/sync_implementation_progress.sh              — 同期実行（ファイル更新）
#   bash scripts/sync_implementation_progress.sh --dry-run    — 差分表示のみ（ファイル変更なし）
#   bash scripts/sync_implementation_progress.sh --local      — API不使用（チェックボックスからサマリーのみ再計算）
#
# 環境変数:
#   GITHUB_TOKEN  — GitHub API認証トークン（--local 以外では必須）
#
# プロジェクトルートから実行すること。

set -uo pipefail
export LC_ALL=C.UTF-8

PROGRESS="docs/implementation_progress.md"
REPO="torasue/search-detective"

# --- オプション解析 ---
DRY_RUN=false
LOCAL_ONLY=false
for arg in "$@"; do
  case "$arg" in
    --dry-run)   DRY_RUN=true ;;
    --local)     LOCAL_ONLY=true ;;
  esac
done

# --- 前提チェック ---
if [ ! -f "$PROGRESS" ]; then
  echo "エラー: ${PROGRESS} が見つかりません。プロジェクトルートから実行してください。"
  exit 1
fi

if [ "$LOCAL_ONLY" = false ] && [ -z "${GITHUB_TOKEN:-}" ]; then
  echo "エラー: GITHUB_TOKEN が設定されていません。"
  echo "  export GITHUB_TOKEN=ghp_xxxx"
  echo "  または --local オプションでAPI不使用モードを使用してください。"
  exit 1
fi

# --- カウンタ ---
UPDATE_COUNT=0
MARKER_COUNT=0
ERROR_COUNT=0

# --- GitHub API でIssue状態を取得 ---
get_issue_state() {
  local issue_num=$1
  local response
  local http_code

  # curl で取得（-s: silent, -w: HTTPステータスコード出力）
  response=$(curl -sf \
    -H "Authorization: token ${GITHUB_TOKEN}" \
    -H "Accept: application/vnd.github.v3+json" \
    "https://api.github.com/repos/${REPO}/issues/${issue_num}" 2>/dev/null) || {
    echo "unknown"
    return
  }

  # state フィールドを抽出（jq不要）
  echo "$response" | grep -oP '"state"\s*:\s*"\K[^"]+' | head -1
}

# --- ファイル読み込み ---
TMPFILE=$(mktemp)
cp "$PROGRESS" "$TMPFILE"

echo ""
echo "=== 進捗トラッカー同期 ==="
echo ""

if [ "$LOCAL_ONLY" = true ]; then
  echo "モード: ローカル（チェックボックスからサマリー再計算のみ）"
else
  echo "モード: GitHub API 同期"
  if [ "$DRY_RUN" = true ]; then
    echo "       （dry-run: ファイル変更なし）"
  fi
fi
echo ""

# --- Step 1: 未完了Issueのチェックボックスを更新 ---
if [ "$LOCAL_ONLY" = false ]; then
  echo "--- チェックボックス同期 ---"
  echo ""

  # 未完了エントリ（- [ ] #NNN）からIssue番号を抽出
  while IFS= read -r line; do
    issue_num=$(echo "$line" | grep -oP '#\K[0-9]+')
    if [ -z "$issue_num" ]; then
      continue
    fi

    state=$(get_issue_state "$issue_num")

    if [ "$state" = "closed" ]; then
      # チェックボックスを [x] に更新し、ステータスマーカーを除去
      new_line=$(echo "$line" | sed 's/- \[ \]/- [x]/' | sed 's/ `in-progress`$//' | sed 's/ `review`$//' | sed 's/ `blocked`$//')

      # 行番号で置換（特殊文字のエスケープ問題を回避）
      line_num=$(grep -nF -- "$line" "$TMPFILE" | head -1 | cut -d: -f1)
      if [ -n "$line_num" ]; then
        awk -v ln="$line_num" -v rep="$new_line" 'NR==ln{print rep; next}{print}' "$TMPFILE" > "${TMPFILE}.tmp" && mv "${TMPFILE}.tmp" "$TMPFILE"
      fi

      echo "[更新] #${issue_num}: closed → [x]"
      UPDATE_COUNT=$((UPDATE_COUNT + 1))
    elif [ "$state" = "open" ]; then
      echo "[OK]   #${issue_num}: open"
    else
      echo "[注意] #${issue_num}: API応答不明（${state}）"
      ERROR_COUNT=$((ERROR_COUNT + 1))
    fi
  done < <(grep -E '^\- \[ \] #[0-9]+' "$PROGRESS")

  echo ""
fi

# --- Step 2: マイルストーン別進捗を再集計 ---
echo "--- サマリー再計算 ---"
echo ""

# MVPマイルストーン（M0〜M9）の進捗を再集計
# ファイルのセクション見出しからマイルストーンを検出し、配下のチェックボックスを集計
declare -A MS_DONE
declare -A MS_TOTAL
declare -A MS_HAS_INPROGRESS
declare -A MS_HAS_REVIEW
declare -A MS_HAS_BLOCKED

current_ms=""
while IFS= read -r line; do
  # マイルストーンセクション見出し検出: ## M0: ... or ## Infra or ## Extended
  if echo "$line" | grep -qP '^## (M[0-9]+|Infra|Extended)'; then
    current_ms=$(echo "$line" | grep -oP '(M[0-9]+|Infra|Extended)')
    MS_DONE[$current_ms]=0
    MS_TOTAL[$current_ms]=0
    MS_HAS_INPROGRESS[$current_ms]=false
    MS_HAS_REVIEW[$current_ms]=false
    MS_HAS_BLOCKED[$current_ms]=false
    continue
  fi

  # セクション外（サマリーテーブル等）はスキップ
  if [ -z "$current_ms" ]; then
    continue
  fi

  # チェックボックス行を集計
  if echo "$line" | grep -qP '^\- \[x\] #[0-9]+'; then
    MS_DONE[$current_ms]=$(( ${MS_DONE[$current_ms]} + 1 ))
    MS_TOTAL[$current_ms]=$(( ${MS_TOTAL[$current_ms]} + 1 ))
  elif echo "$line" | grep -qP '^\- \[ \] #[0-9]+'; then
    MS_TOTAL[$current_ms]=$(( ${MS_TOTAL[$current_ms]} + 1 ))
    # マーカー検出
    if echo "$line" | grep -q '`in-progress`'; then
      MS_HAS_INPROGRESS[$current_ms]=true
    fi
    if echo "$line" | grep -q '`review`'; then
      MS_HAS_REVIEW[$current_ms]=true
    fi
    if echo "$line" | grep -q '`blocked`'; then
      MS_HAS_BLOCKED[$current_ms]=true
    fi
  fi
done < "$TMPFILE"

# --- Step 3: サマリーテーブルを更新 ---
mvp_done=0
mvp_total=0

for ms in M0 M1 M2 M3 M4 M5 M6 M7 M8 M9; do
  done_count=${MS_DONE[$ms]:-0}
  total_count=${MS_TOTAL[$ms]:-0}
  mvp_done=$((mvp_done + done_count))
  mvp_total=$((mvp_total + total_count))

  # ステータス判定
  if [ "$done_count" -eq "$total_count" ] && [ "$total_count" -gt 0 ]; then
    new_status="✅ 完了"
  elif [ "${MS_HAS_REVIEW[$ms]:-false}" = true ]; then
    new_status="🟡 review"
  elif [ "${MS_HAS_INPROGRESS[$ms]:-false}" = true ]; then
    new_status="🔵 着手可"
  elif [ "${MS_HAS_BLOCKED[$ms]:-false}" = true ]; then
    new_status="⏳ blocked"
  elif [ "$done_count" -gt 0 ]; then
    new_status="🔵 着手可"
  else
    new_status="⏳ blocked"
  fi

  # サマリーテーブルの該当行を更新
  # テーブル形式: | M# | マイルストーン名 | 進捗 | ステータス |
  line_num=$(grep -nP "^\| ${ms} \|" "$TMPFILE" | head -1 | cut -d: -f1)
  if [ -n "$line_num" ]; then
    ms_name=$(sed -n "${line_num}p" "$TMPFILE" | awk -F'|' '{print $3}' | xargs)
    old_progress=$(sed -n "${line_num}p" "$TMPFILE" | awk -F'|' '{print $4}' | xargs)
    old_status=$(sed -n "${line_num}p" "$TMPFILE" | awk -F'|' '{print $5}' | xargs)

    new_progress="${done_count}/${total_count}"
    new_line="| ${ms} | ${ms_name} | ${new_progress} | ${new_status} |"

    if [ "$old_progress" != "$new_progress" ] || [ "$old_status" != "$new_status" ]; then
      # sedのデリミタ競合を回避するため、行全体を直接置換
      awk -v ln="$line_num" -v rep="$new_line" 'NR==ln{print rep; next}{print}' "$TMPFILE" > "${TMPFILE}.tmp" && mv "${TMPFILE}.tmp" "$TMPFILE"
      echo "[更新] ${ms}: ${old_progress} → ${new_progress}, ${old_status} → ${new_status}"
    else
      echo "[OK]   ${ms}: ${new_progress} ${new_status}"
    fi
  fi
done

echo ""

# --- Step 4: マイルストーン見出しの ✅ を更新 ---
for ms in M0 M1 M2 M3 M4 M5 M6 M7 M8 M9; do
  done_count=${MS_DONE[$ms]:-0}
  total_count=${MS_TOTAL[$ms]:-0}

  heading_line_num=$(grep -nP "^## ${ms}:" "$TMPFILE" | head -1 | cut -d: -f1)
  if [ -z "$heading_line_num" ]; then
    continue
  fi
  heading=$(sed -n "${heading_line_num}p" "$TMPFILE")

  if [ "$done_count" -eq "$total_count" ] && [ "$total_count" -gt 0 ]; then
    # 完了: ✅ がなければ追加
    if ! echo "$heading" | grep -q "✅"; then
      new_heading="${heading} ✅"
      awk -v ln="$heading_line_num" -v rep="$new_heading" 'NR==ln{print rep; next}{print}' "$TMPFILE" > "${TMPFILE}.tmp" && mv "${TMPFILE}.tmp" "$TMPFILE"
      echo "[更新] ${ms} 見出しに ✅ を追加"
    fi
  else
    # 未完了: ✅ があれば除去
    if echo "$heading" | grep -q "✅"; then
      new_heading=$(echo "$heading" | sed 's/ ✅//')
      awk -v ln="$heading_line_num" -v rep="$new_heading" 'NR==ln{print rep; next}{print}' "$TMPFILE" > "${TMPFILE}.tmp" && mv "${TMPFILE}.tmp" "$TMPFILE"
      echo "[更新] ${ms} 見出しから ✅ を除去"
    fi
  fi
done

# --- Step 5: 全体進捗行を更新 ---
if [ "$mvp_total" -gt 0 ]; then
  mvp_pct=$((mvp_done * 100 / mvp_total))
else
  mvp_pct=0
fi

new_overall="**MVP全体: ${mvp_done}/${mvp_total} 完了（${mvp_pct}%）**"
old_overall=$(grep -P '^\*\*MVP全体:' "$TMPFILE" || echo "")

if [ -n "$old_overall" ] && [ "$old_overall" != "$new_overall" ]; then
  overall_line_num=$(grep -nP '^\*\*MVP全体:' "$TMPFILE" | head -1 | cut -d: -f1)
  if [ -n "$overall_line_num" ]; then
    awk -v ln="$overall_line_num" -v rep="$new_overall" 'NR==ln{print rep; next}{print}' "$TMPFILE" > "${TMPFILE}.tmp" && mv "${TMPFILE}.tmp" "$TMPFILE"
  fi
  echo ""
  echo "[更新] ${old_overall} → ${new_overall}"
fi

# --- 結果適用 ---
echo ""
echo "========================================"

if [ "$DRY_RUN" = true ]; then
  echo "  dry-run: 以下の差分が検出されました"
  echo "========================================"
  echo ""
  diff -u "$PROGRESS" "$TMPFILE" || true
  rm "$TMPFILE"
elif diff -q "$PROGRESS" "$TMPFILE" > /dev/null 2>&1; then
  echo "  変更なし: ファイルは最新です"
  echo "========================================"
  rm "$TMPFILE"
else
  cp "$TMPFILE" "$PROGRESS"
  rm "$TMPFILE"
  echo "  同期完了: ${UPDATE_COUNT} 件のチェックボックスを更新"
  if [ "$ERROR_COUNT" -gt 0 ]; then
    echo "  注意: ${ERROR_COUNT} 件のAPI応答不明"
  fi
  echo "========================================"
fi
