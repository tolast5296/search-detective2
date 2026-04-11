# コンポーネント設計

> [ui_spec.md](../ui_spec.md) のサブ文書。
> 担当範囲: 全画面のReactコンポーネントツリー、props、状態
> 対応タスク: 3-5（[design_roadmap.md](../design_roadmap.md#phase-3-ui仕様書)）
> ステータス: 未記入（スタブ）

## 関連仕様

- [CLAUDE.md「コードスタイル」](../../CLAUDE.md) — 関数コンポーネント+hooks必須、パスエイリアス使用
- [CLAUDE.md「Electronセキュリティ」](../../CLAUDE.md) — preload経由のIPC通信
- [親文書 §1.2 全画面リスト](../ui_spec.md#12-全画面リスト) — 各画面の暫定コンポーネント名

## 1. コンポーネントツリー

<!-- 記入ガイド: アプリ全体のコンポーネント階層図（Mermaid または インデント） -->

## 2. 共通コンポーネント

<!-- 記入ガイド: SearchForm, RecordDetail, FactCard 等、複数画面で再利用するもの -->

## 3. 画面別コンポーネント

<!-- 記入ガイド: 各画面に固有のコンポーネント。画面ID（SC-XXX-NN）と紐付け -->

## 4. props と状態の型定義方針

<!-- 記入ガイド: TypeScript型定義、共有型は src/common/ 配下に置く方針 -->

## 5. ゲーム内テキストの取り扱い

<!-- 記入ガイド: 台詞・UI文言は src/renderer/data/ 配下のJSONから読み込む（CLAUDE.md準拠） -->

## 変更履歴

| 日付 | 変更内容 |
|------|---------|
| 2026-04-11 | 初版（スタブ）作成。ui_spec.md 分割に伴う新設 |
