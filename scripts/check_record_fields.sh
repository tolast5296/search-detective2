#!/usr/bin/env bash
# レコードフィールド形式チェックスクリプト
# records/配下のレコード一覧テーブルのフィールド値の形式を検証する。
#
# 使い方: bash scripts/check_record_fields.sh
# プロジェクトルートから実行すること。

set -uo pipefail
export LC_ALL=C.UTF-8

RECORDS_DIR="docs/records"

OK_COUNT=0
NG_COUNT=0
WARN_COUNT=0

ok()   { echo "[OK]  $1"; OK_COUNT=$((OK_COUNT + 1)); }
ng()   { echo "[NG]  $1"; NG_COUNT=$((NG_COUNT + 1)); }
warn() { echo "[注意] $1"; WARN_COUNT=$((WARN_COUNT + 1)); }

echo "=== レコードフィールド形式チェック ==="
echo ""

mapfile -t RECORD_FILES < <(find "$RECORDS_DIR" -name "*.md" | sort)

for file in "${RECORD_FILES[@]}"; do
  file_ok=true
  bn=$(basename "$file" .md)

  # ファイル名からエピソード番号を抽出（ep1_records → 1, cross_episode_records → X）
  if [[ "$bn" =~ ^ep([0-9]+)_records$ ]]; then
    expected_ep="${BASH_REMATCH[1]}"
  elif [[ "$bn" == "cross_episode_records" ]]; then
    expected_ep="X"
  else
    warn "${file}: 不明なファイル名パターン"
    continue
  fi

  echo "--- ${file} ---"

  # --- §1 レコード一覧テーブルのチェック ---
  # ep1-4: | 管理ID | 表示ID | 種別 | タイトル | 出願人 | 役割 | 伏線ID | SS-ID | 定義先 |
  # ep5:   | 管理ID | 表示ID | 種別 | タイトル | 出願人 | 初出役割 | 定義先 |（全話マスタ）
  in_table=false
  is_master_table=false
  while IFS= read -r line; do
    # テーブル開始検出（ヘッダー行）
    if [[ "$line" == *"管理ID"*"種別"* ]]; then
      in_table=true
      # テーブル形式の検出
      if [[ "$line" == *"初出役割"* ]]; then
        is_master_table=true  # ep5全話マスタ（初出役割列が結合形式）
      elif [[ "$line" != *"役割"* ]]; then
        is_master_table=true  # 役割列がないテーブル（cross_episode_records.md等）
      else
        is_master_table=false
      fi
      continue
    fi
    # セパレータ行スキップ
    [[ "$line" == *"---"* ]] && continue
    # テーブル外（見出し等）で終了
    if [ "$in_table" = true ] && { [[ "$line" =~ ^"##" ]] || [ -z "$line" ]; }; then
      break
    fi
    [ "$in_table" = false ] && continue
    [[ "$line" != \|* ]] && continue

    # フィールド抽出
    rec_id=$(echo "$line" | awk -F'|' '{gsub(/^ +| +$/,"",$2); print $2}')
    kind=$(echo "$line" | awk -F'|' '{gsub(/^ +| +$/,"",$4); print $4}')

    # 管理IDが空ならスキップ
    [ -z "$rec_id" ] && continue

    # チェック1: 種別値
    case "$kind" in
      商標|特許|意匠) ;;
      *) ng "${file}: ${rec_id} 種別「${kind}」が不正（商標/特許/意匠のいずれか）"
         file_ok=false ;;
    esac

    # マスタテーブル（ep5_records.md §1）は初出役割列が結合形式（noise/B-01等）なので
    # 役割・伏線ID・エピソード番号チェックをスキップ
    if [ "$is_master_table" = true ]; then
      continue
    fi

    role=$(echo "$line" | awk -F'|' '{gsub(/^ +| +$/,"",$7); print $7}')
    fuse_id=$(echo "$line" | awk -F'|' '{gsub(/^ +| +$/,"",$8); print $8}')

    # チェック2: 役割値
    case "$role" in
      main|noise|dark|filler) ;;
      *) ng "${file}: ${rec_id} 役割「${role}」が不正（main/noise/dark/fillerのいずれか）"
         file_ok=false ;;
    esac

    # チェック3: 役割と伏線IDの整合
    if [ "$role" = "noise" ]; then
      if ! echo "$fuse_id" | grep -qP 'B-\d+' 2>/dev/null; then
        ng "${file}: ${rec_id} 役割noiseだが伏線IDにB-xxがない（${fuse_id}）"
        file_ok=false
      fi
    elif [ "$role" = "dark" ]; then
      if ! echo "$fuse_id" | grep -qP 'D-\d+' 2>/dev/null; then
        ng "${file}: ${rec_id} 役割darkだが伏線IDにD-xxがない（${fuse_id}）"
        file_ok=false
      fi
    elif [ "$role" = "main" ] || [ "$role" = "filler" ]; then
      if [ "$fuse_id" != "—" ] && [ -n "$fuse_id" ]; then
        warn "${file}: ${rec_id} 役割${role}だが伏線IDが設定されている（${fuse_id}）"
      fi
    fi

    # チェック4: 管理IDのエピソード番号部分がファイル名と一致
    if [[ "$rec_id" =~ ^R-[A-Z]{2,3}([0-9X])-[0-9]{2}$ ]]; then
      id_ep="${BASH_REMATCH[1]}"
      if [ "$expected_ep" = "X" ]; then
        if [ "$id_ep" != "X" ]; then
          warn "${file}: ${rec_id} 横断レコードファイルだがIDのエピソード部が「${id_ep}」"
        fi
      else
        if [ "$id_ep" != "$expected_ep" ] && [ "$id_ep" != "X" ]; then
          ng "${file}: ${rec_id} IDのエピソード番号「${id_ep}」がファイル名（ep${expected_ep}）と不一致"
          file_ok=false
        fi
      fi
    fi
  done < "$file"

  # --- §2 レコード詳細テーブルのチェック ---
  # | フィールド | 値 | 形式のキーバリューテーブルを検査
  current_rec_id=""
  while IFS= read -r line; do
    # レコード詳細の見出しから管理IDを抽出
    if [[ "$line" =~ ^"###".*"R-" ]]; then
      current_rec_id=$(echo "$line" | grep -oP 'R-[A-Z]{2,3}[0-9X]-[0-9]{2}' | head -1)
      continue
    fi
    # キーバリュー行のチェック
    [[ "$line" != \|* ]] && continue
    [[ "$line" == *"---"* ]] && continue
    [[ "$line" == *"フィールド"*"値"* ]] && continue

    field=$(echo "$line" | awk -F'|' '{gsub(/^ +| +$/,"",$2); print $2}')
    value=$(echo "$line" | awk -F'|' '{gsub(/^ +| +$/,"",$3); print $3}')

    # 出願日の形式チェック
    if [ "$field" = "出願日" ]; then
      if [[ "$value" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}$ ]] || [ "$value" = "—" ] || [[ "$value" == "—"* ]]; then
        : # OK
      else
        ng "${file}: ${current_rec_id} 出願日の形式が不正「${value}」（YYYY-MM-DD or —）"
        file_ok=false
      fi
    fi

    # エピソード番号のチェック
    if [ "$field" = "エピソード" ]; then
      if [[ "$value" =~ ^[1-5]$ ]] || [[ "$value" == *","* ]] || [[ "$value" == *"〜"* ]]; then
        : # OK（単独 or 複数話）
      else
        warn "${file}: ${current_rec_id} エピソード番号「${value}」を確認"
      fi
    fi
  done < "$file"

  if [ "$file_ok" = true ]; then
    ok "${file}: フィールド形式正常"
  fi
  echo ""
done

# --- 結果サマリー ---
TOTAL=$((OK_COUNT + NG_COUNT))
echo "========================================"
echo "結果: ${OK_COUNT}/${TOTAL} チェック通過"
if [ "$NG_COUNT" -gt 0 ]; then
  echo "  フィールド不整合: ${NG_COUNT} 件"
fi
if [ "$WARN_COUNT" -gt 0 ]; then
  echo "  注意: ${WARN_COUNT} 件"
fi
echo "========================================"

if [ "$NG_COUNT" -gt 0 ]; then
  exit 1
fi
