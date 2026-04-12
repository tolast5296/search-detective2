#!/usr/bin/env bash
# PostToolUse hook: Edit/Writeでdocs/配下のmdファイルが変更された際に
# アンカー参照の整合性をチェックする。
# 常にexit 0（編集をブロックしない）。stdoutがClaudeへのフィードバックとなる。

set -uo pipefail

# CLAUDE_TOOL_INPUT（JSON）からfile_pathを抽出
FILE_PATH=$(echo "$CLAUDE_TOOL_INPUT" | grep -oP '"file_path"\s*:\s*"\K[^"]+' | head -1)

if [ -z "$FILE_PATH" ]; then
  exit 0
fi

# 絶対パスをプロジェクトルート相対に正規化
PROJECT_ROOT=$(pwd)
if [[ "$FILE_PATH" == /* ]]; then
  FILE_PATH="${FILE_PATH#$PROJECT_ROOT/}"
fi

# docs/配下の.mdファイルのみ対象
case "$FILE_PATH" in
  docs/*.md) ;;
  *) exit 0 ;;
esac

# check_anchor_references.sh が存在しない場合はスキップ
if [ ! -f "scripts/check_anchor_references.sh" ]; then
  exit 0
fi

# アンカー参照チェックを実行
echo ""
echo "=== アンカー参照チェック自動実行（${FILE_PATH} の変更を検出） ==="
echo ""

OUTPUT=$(bash scripts/check_anchor_references.sh 2>&1) || true
SCRIPT_EXIT=$?

# NGがある場合のみ結果を表示（ノイズ抑制）
if [ "$SCRIPT_EXIT" -ne 0 ]; then
  # 変更ファイルに関連するNGのみ抽出
  RELATED=$(echo "$OUTPUT" | grep -F "[NG]" | grep -F "$FILE_PATH" || true)
  # 変更ファイルへの参照が壊れているNG（他ファイルから変更ファイルへの参照）
  BASENAME=$(basename "$FILE_PATH")
  REVERSE=$(echo "$OUTPUT" | grep -F "[NG]" | grep -F "→ docs/" | grep -F "$BASENAME" || true)

  if [ -n "$RELATED" ] || [ -n "$REVERSE" ]; then
    echo "アンカー参照に不整合があります:"
    [ -n "$RELATED" ] && echo "$RELATED"
    [ -n "$REVERSE" ] && echo "$REVERSE"
    echo ""
    echo "全結果を確認するには: bash scripts/check_anchor_references.sh"
  fi
fi

exit 0
