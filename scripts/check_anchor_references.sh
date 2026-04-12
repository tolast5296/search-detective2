#!/usr/bin/env bash
# GFMアンカー参照チェックスクリプト
# マークダウンリンク内のアンカーID（#以降）が参照先ファイルの見出しに対応するか検証する。
#
# 使い方: bash scripts/check_anchor_references.sh
# プロジェクトルートから実行すること。

set -uo pipefail
export LC_ALL=C.UTF-8

DOCS_DIR="docs"
OK_COUNT=0
NG_COUNT=0

ok() { echo "[OK]  $1"; OK_COUNT=$((OK_COUNT + 1)); }
ng() { echo "[NG]  $1"; NG_COUNT=$((NG_COUNT + 1)); }

# --- 全ファイル一覧をキャッシュ ---
mapfile -t MD_FILES < <(find "$DOCS_DIR" -name "*.md" | sort)

# --- GFMアンカー生成（1ファイル分をまとめて生成） ---
# GitHub Flavored Markdownの見出しスラグ生成ルールに準拠
# 重複スラグには -1, -2 ... のサフィックスを付与
generate_anchors_for_file() {
  grep -E '^#{1,6} ' "$1" 2>/dev/null | \
    perl -CS -e '
      use utf8;
      binmode(STDIN, ":utf8");
      binmode(STDOUT, ":utf8");
      my %seen;
      while (<STDIN>) {
        chomp;
        s/^#{1,6}\s+//;
        my $slug = lc $_;
        $slug =~ s/[^\p{L}\p{N} \-]//g;
        $slug =~ s/ /-/g;
        $slug =~ s/^-//;
        $slug =~ s/-$//;
        next if $slug eq "";
        if (exists $seen{$slug}) {
          my $count = $seen{$slug};
          print "${slug}-${count}\n";
          $seen{$slug} = $count + 1;
        } else {
          print "${slug}\n";
          $seen{$slug} = 1;
        }
      }
    ' 2>/dev/null || true
}

# --- 全ファイルのアンカーマップを事前構築 ---
declare -A ANCHOR_CACHE

for f in "${MD_FILES[@]}"; do
  ANCHOR_CACHE["$f"]=$'\n'"$(generate_anchors_for_file "$f")"$'\n'
done

# アンカー存在チェック
has_anchor() {
  local file="$1" anchor="$2"
  local cache="${ANCHOR_CACHE[$file]:-}"
  [[ "$cache" == *$'\n'"${anchor}"$'\n'* ]]
}

# ファイルパス解決（相対パス→DOCS_DIR相対）
resolve_path() {
  local from_dir ref_path resolved
  from_dir=$(dirname "$1")
  ref_path="$2"

  if [[ "$ref_path" == /* ]]; then
    resolved="$ref_path"
  else
    resolved="${from_dir}/${ref_path}"
  fi

  # .. を含むパスを正規化（realpath --relative-to は使わず簡易処理）
  # シンプルにcdで解決
  local dir base
  dir=$(dirname "$resolved")
  base=$(basename "$resolved")
  if [ -d "$dir" ]; then
    resolved="$(cd "$dir" && pwd)/${base}"
    # プロジェクトルート相対に変換
    resolved="${resolved#$(pwd)/}"
  fi
  echo "$resolved"
}

echo "=== GFMアンカー参照チェック ==="
echo ""

# --- 各ファイルのアンカー参照をチェック ---
for md_file in "${MD_FILES[@]}"; do
  file_ok=true

  # アンカー参照を含む行を抽出
  while IFS= read -r match; do
    [ -z "$match" ] && continue
    line_num="${match%%:*}"
    line_content="${match#*:}"

    # 1行に複数リンクがある場合を処理
    # ](path#anchor) パターンをすべて抽出
    while IFS= read -r link; do
      [ -z "$link" ] && continue

      # http(s) リンクはスキップ
      [[ "$link" == http://* ]] || [[ "$link" == https://* ]] && continue

      # パスとアンカーを分離
      file_path="${link%%#*}"
      anchor="${link#*#}"

      # アンカーが空ならスキップ
      [ -z "$anchor" ] && continue

      # 対象ファイルの解決
      if [ -z "$file_path" ]; then
        target="$md_file"
      else
        target=$(resolve_path "$md_file" "$file_path")
      fi

      # ファイルが存在しない場合はスキップ（check_cross_references.sh の担当）
      [ ! -f "$target" ] && continue

      # アンカーキャッシュがない場合（.mdでないファイル等）はスキップ
      [ -z "${ANCHOR_CACHE[$target]+_}" ] && continue

      # アンカー存在チェック
      if ! has_anchor "$target" "$anchor"; then
        ng "${md_file}:${line_num}: アンカー未検出 #${anchor} → ${target}"
        file_ok=false
      fi
    done < <(echo "$line_content" | grep -oP '\]\(\K[^)]*#[^)]+' 2>/dev/null | sed 's/ ".*$//' || true)

  done < <(grep -nP '\]\([^)]*#[^)]+\)' "$md_file" 2>/dev/null || true)

  if [ "$file_ok" = true ]; then
    ok "${md_file}: アンカー参照整合"
  fi
done

echo ""

# --- 結果サマリー ---
TOTAL=$((OK_COUNT + NG_COUNT))
echo "========================================"
echo "結果: ${OK_COUNT}/${TOTAL} チェック通過"
if [ "$NG_COUNT" -gt 0 ]; then
  echo "  アンカー不整合: ${NG_COUNT} 件"
fi
echo "========================================"

if [ "$NG_COUNT" -gt 0 ]; then
  exit 1
fi
