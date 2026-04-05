#!/usr/bin/env bash
# PostToolUse hook: Edit/Writeで伏線関連ファイルが変更された際に整合性チェックを自動実行する。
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

# トリガー対象ファイルか判定
case "$FILE_PATH" in
  docs/episodes/episode*.md) ;;
  docs/foreshadowing_management.md) ;;
  docs/game_design_spec.md) ;;
  *) exit 0 ;;
esac

# 伏線整合性チェックを実行
echo ""
echo "=== 伏線整合性チェック自動実行（${FILE_PATH} の変更を検出） ==="
echo ""

OUTPUT=$(bash scripts/check_foreshadowing.sh 2>&1) || true
SCRIPT_EXIT=$?

echo "$OUTPUT"

if [ "$SCRIPT_EXIT" -ne 0 ]; then
  echo ""
  echo "伏線整合性チェックで不整合が検出されました。上記の [NG] 項目を確認し、修正してください。"
fi

exit 0
