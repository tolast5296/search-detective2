#!/usr/bin/env bash
# エピソード関連情報の一括抽出スクリプト
# 指定したエピソード番号に関連する情報を各ドキュメントから抽出し、
# コンテキスト読み込みを最小化する。
#
# 使い方: bash scripts/get_episode_context.sh <エピソード番号(1-5)>
# プロジェクトルートから実行すること。

set -euo pipefail
export LC_ALL=C.UTF-8

if [ $# -lt 1 ] || ! [[ "$1" =~ ^[1-5]$ ]]; then
  echo "使い方: bash scripts/get_episode_context.sh <エピソード番号(1-5)>"
  exit 1
fi

EP_NUM="$1"

DOCS_DIR="docs"
GAME_SPEC="${DOCS_DIR}/game_design_spec.md"
FORESHADOW="${DOCS_DIR}/foreshadowing_management.md"
EPISODE_FILE="${DOCS_DIR}/episodes/episode${EP_NUM}.md"

# --- 1. エピソード概要（game_design_spec.md セクション4.7） ---
echo "=== エピソード概要（game_design_spec.md セクション4.7） ==="
echo ""
# エピソード構成案テーブルから該当行を抽出
grep -E "第${EP_NUM}話" "$GAME_SPEC" | head -5
echo ""

# --- 2. 未決定事項ステータス（game_design_spec.md セクション7） ---
echo "=== 関連する未決定事項（game_design_spec.md セクション7） ==="
echo ""
# セクション7からエピソード関連行を抽出
# エピソード番号、話数、エピソード名での言及を検索
sed -n '/^## 7\. 未決定事項/,/^## [0-9]/p' "$GAME_SPEC" | grep -v "^## [0-9]" | head -1
sed -n '/^## 7\. 未決定事項/,/^## [0-9]/p' "$GAME_SPEC" | grep -E "第${EP_NUM}話|Ep${EP_NUM}|episode${EP_NUM}" || echo "(該当なし)"
echo ""

# --- 3. 関連する伏線 B-xx（foreshadowing_management.md セクション1） ---
echo "=== 関連する検索ノイズ B-xx（foreshadowing_management.md セクション1） ==="
echo ""
# セクション1のテーブルヘッダー
sed -n '/^## 1\. 明の誘導/,/^## 2\./p' "$FORESHADOW" | grep -E "^\| ID " | head -1
sed -n '/^## 1\. 明の誘導/,/^## 2\./p' "$FORESHADOW" | grep -E "^\|[-]+\|" | head -1
sed -n '/^## 1\. 明の誘導/,/^## 2\./p' "$FORESHADOW" | grep -E "第${EP_NUM}話" || echo "(該当なし)"
echo ""

# --- 4. 関連する暗の誘導 D-xx（foreshadowing_management.md セクション2） ---
echo "=== 関連する暗の誘導 D-xx（foreshadowing_management.md セクション2） ==="
echo ""
sed -n '/^## 2\. 暗の誘導/,/^## 3\./p' "$FORESHADOW" | grep -E "^\| ID " | head -1
sed -n '/^## 2\. 暗の誘導/,/^## 3\./p' "$FORESHADOW" | grep -E "^\|[-]+\|" | head -1
sed -n '/^## 2\. 暗の誘導/,/^## 3\./p' "$FORESHADOW" | grep -E "第${EP_NUM}話" || echo "(該当なし — 暗の誘導は全話共通)"
echo ""

# --- 5. 検索スキル表（foreshadowing_management.md セクション3） ---
echo "=== 検索スキル表（foreshadowing_management.md セクション3） ==="
echo ""
# 「第N話で教えるスキル」セクションを抽出
section_header="第${EP_NUM}話で教えるスキル"
if grep -q "$section_header" "$FORESHADOW"; then
  # ヘッダーから次のセクション（### or ##）まで抽出
  sed -n "/### ${section_header}/,/^##/p" "$FORESHADOW" | grep -v "^##$" | sed '$d'
else
  echo "(該当なし)"
fi
echo ""

# --- 6. テーマ対称構造（foreshadowing_management.md セクション6） ---
echo "=== テーマ対称構造（foreshadowing_management.md セクション6） ==="
echo ""
sed -n '/^## 6\. エピソード間のテーマ的対称構造/,/^## 7/p' "$FORESHADOW" | grep -E "^\| 話 |^\|[-]+\||第${EP_NUM}話" || echo "(該当なし)"
echo ""

# --- 7. エピソードファイルの存在確認 ---
echo "=== エピソードファイル ==="
if [ -f "$EPISODE_FILE" ]; then
  line_count=$(wc -l < "$EPISODE_FILE")
  echo "${EPISODE_FILE}: ${line_count} 行"
  # 見出し一覧を表示
  echo ""
  echo "セクション構成:"
  grep -E "^#{1,4} " "$EPISODE_FILE"
else
  echo "${EPISODE_FILE}: 未作成"
fi
