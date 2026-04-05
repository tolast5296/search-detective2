#!/usr/bin/env bash
# 用語表記一括チェックスクリプト
# docs/ 配下の全ドキュメントに対して用語表記チェックを実行する。
# check_glossary_terms.sh のラッパーとして、フック登録やCI用途に使用。
#
# 使い方: bash scripts/check_glossary_compliance.sh
# プロジェクトルートから実行すること。

set -euo pipefail
export LC_ALL=C.UTF-8

echo "=== 用語表記一括チェック（docs/ 全ファイル） ==="
echo ""

# check_glossary_terms.sh を引数なしで呼び出す（全ファイル対象）
bash scripts/check_glossary_terms.sh
