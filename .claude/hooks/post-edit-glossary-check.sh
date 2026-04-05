#!/usr/bin/env bash
# PostToolUse hook: Edit/Writeでドキュメントが変更された際に用語表記チェックを自動実行する。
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

# トリガー対象: docs/ 配下の .md ファイル（glossary.md自体は除外）
case "$FILE_PATH" in
  docs/*.md|docs/**/*.md) ;;
  *) exit 0 ;;
esac

if [[ "$FILE_PATH" == *"glossary.md" ]]; then
  exit 0
fi

# 用語表記チェックを実行
echo ""
echo "=== 用語表記チェック自動実行（${FILE_PATH} の変更を検出） ==="
echo ""

OUTPUT=$(bash scripts/check_glossary_terms.sh "$FILE_PATH" 2>&1) || true
SCRIPT_EXIT=$?

echo "$OUTPUT"

if [ "$SCRIPT_EXIT" -ne 0 ]; then
  echo ""
  echo "用語表記の非推奨表記が検出されました。docs/glossary.md セクション4 の推奨表記に修正してください。"
fi

exit 0
