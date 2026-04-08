#!/usr/bin/env bash
# 伏線整合性チェックスクリプト
# foreshadowing_management.md と各エピソードファイル間の整合性を自動検証する。
#
# 使い方: bash scripts/check_foreshadowing.sh
# プロジェクトルートから実行すること。

set -euo pipefail
export LC_ALL=C.UTF-8

# --- 設定 ---
DOCS_DIR="docs"
FORESHADOW="${DOCS_DIR}/foreshadowing_management.md"
EPISODES_DIR="${DOCS_DIR}/episodes"
GAME_SPEC="${DOCS_DIR}/game_design_spec.md"

OK_COUNT=0
NG_COUNT=0
WARN_COUNT=0

ok()   { echo "[OK]  $1"; OK_COUNT=$((OK_COUNT + 1)); }
ng()   { echo "[NG]  $1"; NG_COUNT=$((NG_COUNT + 1)); }
warn() { echo "[注意] $1"; WARN_COUNT=$((WARN_COUNT + 1)); }

# --- チェックA: B-xx IDの参照完全性 ---
echo "=== チェックA: B-xx ID参照の完全性 ==="
echo ""

# B-xxのIDと挿入話の対応表
declare -A BID_EPISODE=(
  ["B-01"]="1"
  ["B-02"]="2"
  ["B-03"]="3"
  ["B-04"]="4"
  ["B-05"]="4"
)

for bid in B-01 B-02 B-03 B-04 B-05; do
  ep_num="${BID_EPISODE[$bid]}"
  ep_file="${EPISODES_DIR}/episode${ep_num}.md"

  if [ ! -f "$ep_file" ]; then
    ng "${bid}: ${ep_file} が見つかりません"
    continue
  fi

  if grep -q "${bid}" "$ep_file"; then
    ok "${bid}: episode${ep_num}.md に参照あり"
  else
    ng "${bid}: episode${ep_num}.md に ${bid} の参照なし（挿入話: 第${ep_num}話）"
  fi
done

echo ""

# --- チェックB: 検索スキル教育の整合性 ---
echo "=== チェックB: 検索スキル教育の整合性 ==="
echo ""

# 各話で教えるスキルのキーワード（foreshadowing_management.md セクション3から抽出）
# 完全一致ではなくキーワードで照合する
declare -A SKILL_KEYWORDS
SKILL_KEYWORDS["1:出願人名で検索"]="出願人"
SKILL_KEYWORDS["1:日付で絞り込む"]="日付"
SKILL_KEYWORDS["1:区分・分類コードを読む"]="区分"
SKILL_KEYWORDS["2:クレーム＝権利範囲"]="クレーム"
SKILL_KEYWORDS["2:明細書を読む"]="明細書"
SKILL_KEYWORDS["2:発明者名で検索"]="発明者"
SKILL_KEYWORDS["2:均等侵害の概念"]="均等"
SKILL_KEYWORDS["3:引用文献を辿る"]="引用"
SKILL_KEYWORDS["3:経過情報を読む"]="経過情報"
SKILL_KEYWORDS["3:先行技術の概念"]="先行技術"
SKILL_KEYWORDS["3:進歩性の概念"]="進歩性"
SKILL_KEYWORDS["4:分類横断検索"]="分類横断|分類を限定しない|分類を外し"
SKILL_KEYWORDS["4:分類が違っても本質が同じ"]="本質.*同じ|分類.*違.*本質"
SKILL_KEYWORDS["4:部分意匠"]="部分意匠"
SKILL_KEYWORDS["4:関連意匠"]="関連意匠"

for key in $(echo "${!SKILL_KEYWORDS[@]}" | tr ' ' '\n' | sort); do
  ep_num="${key%%:*}"
  skill_name="${key#*:}"
  keyword="${SKILL_KEYWORDS[$key]}"
  ep_file="${EPISODES_DIR}/episode${ep_num}.md"

  if [ ! -f "$ep_file" ]; then
    ng "第${ep_num}話「${skill_name}」: ${ep_file} が見つかりません"
    continue
  fi

  if grep -q -E "${keyword}" "$ep_file"; then
    ok "第${ep_num}話「${skill_name}」: episode${ep_num}.md にキーワード一致あり"
  else
    ng "第${ep_num}話「${skill_name}」: episode${ep_num}.md に「${keyword}」が見つかりません"
  fi
done

echo ""

# --- チェックC: セクション番号参照の有効性 ---
echo "=== チェックC: セクション番号参照の有効性 ==="
echo ""

for ep_file in "${EPISODES_DIR}"/episode*.md; do
  ep_name=$(basename "$ep_file")

  # game_design_spec.md へのセクション参照を抽出
  # 変更履歴セクション（各ファイル末尾）は旧番号や自ファイル参照を含むため除外
  refs=$(sed '/^## 変更履歴/,$d' "$ep_file" | grep -oE 'セクション[0-9]+\.[0-9]+(\.[0-9]+)?' 2>/dev/null || true)

  if [ -z "$refs" ]; then
    continue
  fi

  while IFS= read -r ref; do
    # セクション番号を抽出（例: 4.7.1）
    sec_num=$(echo "$ref" | grep -oE '[0-9]+\.[0-9]+(\.[0-9]+)?')

    # game_design_spec.md 内に該当セクション見出しがあるか確認
    # "### 4.7" や "#### 4.7.1" のようなパターンを検索
    if grep -qE "^#{1,6} ${sec_num}" "$GAME_SPEC"; then
      ok "${ep_name} → ${ref}: game_design_spec.md に見出しあり"
    else
      # カンマ区切りの複合参照（4.4〜4.6 等）の一部かもしれないので警告にする
      warn "${ep_name} → ${ref}: game_design_spec.md に直接の見出しが見つかりません（複合参照の可能性あり）"
    fi
  done <<< "$refs"
done

echo ""

# --- チェックD: レコードA〜Dの前提スキルと教える話の整合性 ---
echo "=== チェックD: レコードA〜Dの前提スキル確認 ==="
echo ""

# foreshadowing_management.md セクション4 のレコード→前提スキル→教える話の対応
declare -A RECORD_SKILLS
RECORD_SKILLS["A"]="明細書:2"
RECORD_SKILLS["B"]="出願人:1 経過情報:3"
RECORD_SKILLS["C"]="発明者:2 引用:3"
RECORD_SKILLS["D"]="分類横断:4 本質:4 先行技術:3"

for record in A B C D; do
  skills="${RECORD_SKILLS[$record]}"

  for skill_ep in $skills; do
    keyword="${skill_ep%%:*}"
    ep_num="${skill_ep##*:}"

    # foreshadowing_management.md のセクション3（教える話）にキーワードがあるか
    # 「第N話で教えるスキル」セクション内を確認
    section_header="第${ep_num}話で教えるスキル"

    if grep -A 20 "$section_header" "$FORESHADOW" | grep -q "$keyword"; then
      ok "レコード${record}: 前提スキル「${keyword}」が第${ep_num}話のスキル表に定義あり"
    else
      ng "レコード${record}: 前提スキル「${keyword}」が第${ep_num}話のスキル表に見つかりません"
    fi
  done
done

echo ""

# --- チェックE: 完全性チェックリスト（セクション8）の項目数確認 ---
echo "=== チェックE: 伏線完全性の基本確認 ==="
echo ""

# B-xxが全てforeshadowing_management.mdに定義されているか
for bid in B-01 B-02 B-03 B-04 B-05; do
  if grep -q "$bid" "$FORESHADOW"; then
    ok "${bid}: foreshadowing_management.md に定義あり"
  else
    ng "${bid}: foreshadowing_management.md に定義なし"
  fi
done

# D-xxが全てforeshadowing_management.mdに定義されているか
for did in D-01 D-02 D-03 D-04 D-05; do
  if grep -q "$did" "$FORESHADOW"; then
    ok "${did}: foreshadowing_management.md に定義あり"
  else
    ng "${did}: foreshadowing_management.md に定義なし"
  fi
done

echo ""

# --- 結果サマリー ---
TOTAL=$((OK_COUNT + NG_COUNT + WARN_COUNT))
echo "========================================"
echo "結果: ${OK_COUNT}/${TOTAL} チェック通過"
if [ "$NG_COUNT" -gt 0 ]; then
  echo "  不整合: ${NG_COUNT} 件"
fi
if [ "$WARN_COUNT" -gt 0 ]; then
  echo "  注意: ${WARN_COUNT} 件"
fi
echo "========================================"

if [ "$NG_COUNT" -gt 0 ]; then
  exit 1
fi
