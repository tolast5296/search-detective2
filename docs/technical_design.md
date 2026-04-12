# 技術設計書

> **ステータス: テンプレート（未記入）** — 実装開始前に詳細を記入する。現時点ではセクション構成のみ定義。
> **文書構造方針:** 単一ファイル運用。記入完了後に CLAUDE.md「設計書サイズ管理ルール」の500行上限に到達した場合、[ui_spec.md](ui_spec.md) 同様のハブ+サブ文書化（`docs/tech/` 配下への分割）へ移行する条件付き方針。
> **記入優先順序** は [game_evaluation_results_202604110741.md §8.3 課題1](evaluation/game_evaluation_results_202604110741.md) の改善提案に従い、(a) ゲーム進行状態スキーマ (b) セーブファイルJSONスキーマ＋スロット方針 (c) IPCチャンネル一覧 (d) React状態管理方式 の4項目を [design_roadmap.md フェーズ 4](design_roadmap.md#フェーズ-4-技術設計書) の 4-min-early / 4-min-core 段階で優先記入する。
> 関連仕様: [game_design_spec.md セクション3.1](game_design_spec.md#31-コアメカニクスj-platpat風検索)（コアメカニクス）、[3.2](game_design_spec.md#32-検索フィールド構成)（検索フィールド構成）、[3.3](game_design_spec.md#33-ゲームフロー3フェーズ構成)（ゲームフロー）

## 1. アーキテクチャ概要

<!--
記入ガイド:
- Electron + React + TypeScript（ESM）の全体構成図を記載
- メインプロセス / レンダラー / preload の3層構造を図示
- 参照: CLAUDE.md「プロジェクト構造」セクション
- 形式: Mermaidダイアグラムまたはテキストベースの構成図

記入例:
  メインプロセス (src/main/)
    ├── IPC Handler
    └── セーブデータ管理
  レンダラー (src/renderer/)
    ├── React App
    └── ゲーム状態管理
  preload (src/preload/)
    └── IPC ブリッジ
-->

## 2. プロセス構成

<!--
記入ガイド:
- 各プロセスの責務を具体的に記載。サブセクション2.1〜2.4に詳細を分けて記入
- 2.1: Node.js API利用、ファイルI/O、セーブデータ管理
- 2.2: Reactアプリ、UI描画、ゲームロジック（pure function）
- 2.3: IPC橋渡しのみ。contextIsolation: true / nodeIntegration: false を前提に設計
- 2.4: プロセス間で共有する型定義（interface、enum等）
- 参照: CLAUDE.md「Electronセキュリティ」「プロジェクト構造」
-->

### 2.1 メインプロセス（src/main/）

### 2.2 レンダラープロセス（src/renderer/）

### 2.3 preloadスクリプト（src/preload/）

### 2.4 共有型定義（src/common/）

## 3. IPC設計

<!--
記入ガイド:
- IPCチャンネル名の一覧表（チャンネル名 / 方向 / リクエスト型 / レスポンス型）
- preloadに定義するAPI一覧
- 参照: CLAUDE.md「Electronセキュリティ」— 新しいIPC通信はpreloadにチャンネル定義を追加

記入例:
  | チャンネル名       | 方向          | リクエスト型    | レスポンス型     |
  |-------------------|--------------|---------------|----------------|
  | save:write        | renderer→main | SaveData      | { success }    |
  | save:read         | renderer→main | { slotId }    | SaveData       |
-->


## 4. 状態管理

### 4.0 方式選定（Task 4-3a）

> 対応タスク: [design_roadmap.md Task 4-3a](design_roadmap.md#4-min-earlyフェーズ-3-2-完了後に並行着手)（4-min-early）
> 選定日: 2026-04-12
> スキーマ詳細は Task 4-3b で後続記入する。本セクションは技術選定と使用パターンのみ。

#### 4.0.1 選定結果

**採用方式: Zustand v5.x**（React 18+ 対応）

- ライセンス: MIT
- バンドルサイズ: 約 1.1 KB（minified + gzip）
- 外部依存: `zustand` パッケージ 1 つのみ
- メンテナ: pmndrs（React Three Fiber 等の開発チーム）

#### 4.0.2 比較表

以下の4方式を6観点で比較し、Zustand を採用した。

| 観点 | Context + useReducer | **Zustand** | Redux Toolkit | Jotai |
|------|---------------------|-------------|---------------|-------|
| 1. 学習コスト・保守コスト | ○ React標準APIのみ、外部依存ゼロ | **◎** APIが極小（create + useStore）。useStateの延長で直感的 | △ slice/thunk/selector等の概念が多い。設定ファイル量が多い | ○ atom/useAtomは簡潔 |
| 2. ゲーム進行状態の管理適性 | △ 複数Contextへの分割運用が煩雑。Provider入れ子が深くなる | **◎** 独立ストアを自由に作成可能。Provider不要 | ○ createSliceによるドメイン分離は明確 | △ atomが散在し状態全体の俯瞰が困難 |
| 3. Electron IPC連携 | △ dispatchがコンポーネントツリー内でしか呼べない | **◎** getState/setStateをコンポーネント外（IPCコールバック内）から直接呼べる | ○ createAsyncThunkで非同期処理可能だが設定量が多い | × コンポーネント外からのatom更新が不自然 |
| 4. DevTools・デバッグ容易性 | × タイムトラベルデバッグ不可 | **○** devtools middlewareでRedux DevTools Extensionに接続可能 | ◎ Redux DevToolsとの統合が最も成熟 | △ jotai-devtoolsの機能が限定的 |
| 5. セーブ/ロード相性 | ○ useReducerのstateはplain objectでシリアライズ可能 | **◎** getState()でスナップショット取得→JSON.stringify→setState()で丸ごと復元 | ○ store.getState()で取得可能 | × 全atomの列挙・一括シリアライズに自前の仕組みが必要 |
| 6. パフォーマンス | × Contextの値変更で購読コンポーネント全体が再レンダリング | **◎** セレクタで必要な値のみ購読。調査ボード・検索結果・仮説パネルが互いに干渉しない | ○ selectorで最適化可能 | ◎ atom単位の最も細かい粒度 |


#### 4.0.3 選定理由

**Zustand を採用する決定的理由は以下の3点:**

1. **セーブ/ロードとの相性**（最重要）: CLAUDE.md は「ゲーム状態は Renderer で管理し、セーブ時に IPC 経由でメインプロセスへ永続化する」と定めている。Zustand の `getState()` は plain object を返すため `JSON.stringify` で直接シリアライズでき、`setState()` で丸ごと復元できる。この「丸ごとシリアライズ→IPC送信→丸ごと復元」パターンが最もシンプルに実現できる。Jotai は atom が散在するため丸ごとシリアライズと根本的に非相性

2. **Electron IPC コールバックからの外部更新**: preload 経由の IPC コールバック（例: メインプロセスからのセーブデータ読み込み完了通知）内から `useGameStore.getState().loadSave(data)` のようにストアを直接更新できる。Context + useReducer では `dispatch` が React コンポーネントツリー内でしか利用できないため、IPC コールバックからの状態更新が不自然になる

3. **ソロインディー開発での学習・保守コスト**: API が `create()` と `useStore(selector)` の2つだけで、React の `useState` の延長として直感的に使える。Redux Toolkit の slice/thunk/selector/middleware の概念体系はソロインディー規模にはオーバースペック

**次点: Context + useReducer** — 外部依存ゼロの利点は大きいが、上記 (1)(2)(3) の弱点が本プロジェクトでは致命的。

**不採用: Redux Toolkit** — DevTools は最強だが、ボイラープレートと学習コストが本プロジェクト規模に見合わない。

**不採用: Jotai** — atom 粒度の再レンダリング最適化は優秀だが、「状態全体のシリアライズ」設計と根本的に相容れない。フェーズ遷移時に複数 atom の同時更新が必要になる点もリスク。


#### 4.0.4 ストア分割方針

状態の永続化要否とドメイン境界に基づき、3つの独立ストアに分割する。

| ストア | 配置先 | 責務 | セーブ対象 |
|-------|--------|------|-----------|
| **gameStore** | `src/renderer/stores/gameStore.ts` | ゲーム進行状態（フェーズ・選択履歴・発見フラグ）、推理メカニクス（調査ボード・仮説・照合・反論） | **対象** |
| **searchStore** | `src/renderer/stores/searchStore.ts` | 検索条件・検索結果・選択レコード | **対象** |
| **uiStore** | `src/renderer/stores/uiStore.ts` | ローディング・エラー・空状態・覗き込み演出・アイドルタイマー・ヒントシステム | **非対象**（transient） |

**分割の根拠:**

- **gameStore / searchStore の分離**: 検索操作は高頻度（キーストロークごとのフィルタリング）でセレクタ購読の粒度を分けたい。ゲーム進行状態は低頻度だが影響範囲が広い（フェーズ遷移で UI 全体が変わる）。独立ストアにすることで購読範囲を自然に分離できる
- **uiStore の分離**: ローディング状態やアイドルタイマーは一時的な表示制御であり、セーブ対象外。ゲーム状態とライフサイクルが異なるため独立管理する
- **ストア間連携**: `subscribeWithSelector` middleware で他ストアの変更を監視する。例: gameStore の `phase` 変更時に uiStore の覗き込み演出フラグを更新

**gameStore と [game_design_spec.md §3.3](game_design_spec.md#33-ゲームフロー3フェーズ構成) / [§3.5](game_design_spec.md#35-インタラクティブ推理メカニクス) の対応:**

| game_design_spec.md の状態要件 | 格納先ストア | 備考 |
|------|------|------|
| フェーズ管理（phase / subPhase / playerChoice） | gameStore | §3.3 の3フェーズ構成に対応 |
| isPlayerControlActive | gameStore | フェーズ3Aで false に切り替わる |
| 調査ボード（factCards / connections） | gameStore | §3.5.1 [MVP] |
| 仮説パネル（active / eliminated / locked） | gameStore | §3.5.2 [MVP] |
| 照合ビュー（テキスト対比） | gameStore | §3.5.3 [MVP] |
| 反論フェーズ（証拠突きつけ） | gameStore | §3.5.4 [MVP] |
| 探偵評価 | gameStore | §3.5.5 [Extended] |
| ヒントシステム | uiStore | §3.5.7 MVP は「相棒」モード固定 |
| 検索条件・検索結果 | searchStore | §3.1 コアメカニクス |

**ストア定義の骨格（コード例）:**

```typescript
// src/renderer/stores/gameStore.ts
import { create } from 'zustand'
import { devtools, subscribeWithSelector } from 'zustand/middleware'

interface GameState {
  // --- フェーズ管理 ---
  phase: 1 | 2 | 2.5 | 3
  subPhase: 'autonomous' | 'finalSearch' | 'ending' | null
  isPlayerControlActive: boolean
  // --- 推理メカニクス（Task 4-3b でインターフェース詳細を定義） ---
  // investigationBoard: InvestigationBoard
  // hypotheses: HypothesisState
  // crossReference: CrossReferenceState | null
  // refutation: RefutationState | null
  // --- アクション ---
  advancePhase: () => void
  // ... 他のアクションは Task 4-3b で定義
}

export const useGameStore = create<GameState>()(
  devtools(
    subscribeWithSelector(
      (set, get) => ({
        phase: 1,
        subPhase: null,
        isPlayerControlActive: true,
        advancePhase: () => {
          // フェーズ遷移ロジック（Task 4-3b で詳細実装）
        },
      })
    ),
    { name: 'game-store' }
  )
)
```


#### 4.0.5 セーブ/ロード連携パターン

CLAUDE.md の「セーブデータの読み書きはメインプロセスでのみ行う」「ゲーム状態は Renderer で管理し、セーブ時に IPC 経由でメインプロセスへ永続化する」方針に基づく。

**セーブフロー:**

```
renderer                      preload (IPC)              main
────────                      ─────────────              ────
gameStore.getState()    ─┐
searchStore.getState()  ─┤
                         ├→ シリアライズ
                         └→ window.api.saveWrite() ──→ ファイル書き込み
```

**ロードフロー:**

```
main                          preload (IPC)              renderer
────                          ─────────────              ────────
ファイル読み込み ──→ window.api.saveRead() ──→ デシリアライズ
                                                  ├→ gameStore.setState()
                                                  └→ searchStore.setState()
```

- **uiStore はセーブ対象外**: ローディング状態・アイドルタイマー等の transient な状態はセーブに含めない。ロード時はデフォルト値で初期化される
- **バージョニング**: セーブデータに `version` フィールドを含め、スキーマ変更時のマイグレーションに対応する（セーブスキーマ詳細は [§6 セーブ/ロード設計](#6-セーブロード設計) Task 4-5 で定義）

**コード例:**

```typescript
// src/renderer/services/saveService.ts
import { useGameStore } from '@renderer/stores/gameStore'
import { useSearchStore } from '@renderer/stores/searchStore'

const SAVE_VERSION = 1

export async function saveGame(slotId: number): Promise<void> {
  const saveData = {
    version: SAVE_VERSION,
    game: useGameStore.getState(),
    search: useSearchStore.getState(),
  }
  // アクション（関数）は JSON.stringify で自動除外される
  await window.api.saveWrite(slotId, saveData)
}

export async function loadGame(slotId: number): Promise<void> {
  const saveData = await window.api.saveRead(slotId)
  // setState はマージ動作。アクション定義はストア初期化時に設定済みのため上書きされない
  useGameStore.setState(saveData.game)
  useSearchStore.setState(saveData.search)
}
```


#### 4.0.6 IPC 連携パターン

Zustand の `getState()` / `setState()` はコンポーネント外から呼び出せるため、preload 経由の IPC コールバック内からストアを直接操作できる。これは Context + useReducer にない Zustand の重要な利点。

**パターン: IPC イベントリスナーからのストア更新**

```typescript
// src/renderer/ipc/listeners.ts
// preload で公開された API を通じてメインプロセスからの通知を受け取る
import { useGameStore } from '@renderer/stores/gameStore'

export function setupIPCListeners(): void {
  // メインプロセスからのセーブデータ読み込み完了通知
  window.api.onSaveLoaded((saveData) => {
    useGameStore.setState(saveData.game)
  })
}
```

**パターン: セレクタによる購読（コンポーネント内）**

```typescript
// 調査ボードコンポーネント: factCards のみ購読して再レンダリングを最適化
function InvestigationBoard() {
  const factCards = useGameStore((s) => s.investigationBoard.factCards)
  const isReadOnly = useGameStore((s) => s.investigationBoard.isReadOnly)
  // factCards / isReadOnly の変更時のみ再レンダリング
  // searchStore や uiStore の変更は影響しない
}
```

- IPC チャンネル名の具体的定義は [§3 IPC設計](#3-ipc設計) Task 4-2 で定義する
- preload の `window.api` インターフェースも Task 4-2 で定義する


#### 4.0.7 CLAUDE.md 整合性確認

CLAUDE.md の技術制約と本選定の整合を以下に確認する。

| CLAUDE.md の制約 | 本選定での対応 | 整合 |
|-----------------|--------------|------|
| セーブデータの読み書きはメインプロセスでのみ行う | セーブ/ロードは IPC 経由。renderer 側は `getState()` でスナップショット取得→IPC 送信のみ | ✓ |
| ゲーム状態は Renderer で管理し、セーブ時に IPC 経由でメインプロセスへ永続化する | Zustand ストアは renderer プロセス内で動作。セーブ時に `getState()` → IPC → main | ✓ |
| contextIsolation: true を常に維持 | Zustand は renderer 内で完結し、preload/main プロセスに依存しない | ✓ |
| nodeIntegration: false を常に維持 | Zustand は純粋な JavaScript ライブラリで Node.js API を使用しない | ✓ |
| renderer から Node.js API に直接アクセスしない | ストアのアクション内から `window.api`（preload 経由）を呼ぶ設計。Node.js API への直接アクセスなし | ✓ |
| ゲーム内テキストはハードコードせず JSON から読み込む | テキストデータはストア外（`src/renderer/data/` の JSON）で管理。ストアは参照キーのみ保持 | ✓ |
| ゲームロジックは pure function として実装し単体テスト可能に | Zustand のアクション内ロジックを pure function として切り出し、ストアからは呼び出すのみ | ✓ |
| パスエイリアス `@renderer/` を使用 | ストアの import は `@renderer/stores/gameStore` 形式 | ✓ |

### 4.1 ゲーム進行状態

<!--
記入ガイド（Task 4-3b で記入）:
- gameStore のインターフェース詳細（TypeScript 型定義）
- フェーズ遷移の状態遷移図
- 調査ボード・仮説パネル・照合ビュー・反論フェーズの状態構造
- 参照: game_design_spec.md §3.3（フェーズ構成）、§3.5（推理メカニクス）
- 方式: §4.0 で選定した Zustand を使用
-->

### 4.2 検索状態

<!--
記入ガイド（Task 4-3b で記入）:
- searchStore のインターフェース詳細（TypeScript 型定義）
- 検索条件・検索結果・選択レコードの状態構造
- フィルタリングロジックとの接続方針
- 参照: game_design_spec.md §3.1（コアメカニクス）、§3.2（検索フィールド構成）
- 方式: §4.0 で選定した Zustand を使用
-->

### 4.3 UI状態

<!--
記入ガイド（Task 4-3b で記入）:
- uiStore のインターフェース詳細（TypeScript 型定義）
- ローディング・エラー・空状態の管理構造
- 覗き込み演出のフェーズ連動ロジック
- ヒントシステムの状態構造
- 参照: ui/design_system.md §4（状態表現ルール）
- 方式: §4.0 で選定した Zustand を使用
- 注意: セーブ対象外（transient state）
-->

## 5. データフロー

<!--
記入ガイド:
- ゲーム開始→検索→推理→セーブの一連のデータフローをシーケンス図で記載
- 参照: game_design_spec.md セクション3.1（コアメカニクス）— 検索→発見→推理の流れ
-->

## 6. セーブ/ロード設計

<!--
記入ガイド:
- セーブファイルの形式（JSON等）、スキーマ定義、バージョニング方針
- セーブスロット数、オートセーブの有無
- スキーマ変更時のマイグレーション方針
- 参照: CLAUDE.md「ゲーム状態管理」— 読み書きはメインプロセスのみ
-->

## 7. ビルド・デプロイ

<!--
記入ガイド:
- electron-viteの設定方針、環境別（dev/prod）の違い
- Steam向けビルド・パッケージング手順
- 参照: CLAUDE.md「開発コマンド」「技術スタック」
-->

---

## 変更履歴

| 日付 | 変更内容 |
|------|---------|
| 2026-04-12 | §4.0 方式選定を追加（Task 4-3a）。React 状態管理方式として Zustand を採用。比較対象: Context+useReducer / Zustand / Redux Toolkit / Jotai。ストア分割方針（gameStore / searchStore / uiStore）、セーブ/ロード連携パターン、IPC連携パターン、CLAUDE.md 整合性確認を記載。状態スキーマ詳細は Task 4-3b で後続記入 |
