# セーブ/ロード設計

> **親文書:** [technical_design.md](../technical_design.md) §6
> **ステータス:** 記入済み（Task 4-5）
> **関連仕様:** [state_management.md §4.0.5-4.0.6](state_management.md#405-セーブロード連携パターン)（セーブ/ロード連携パターン）、[CLAUDE.md](../../CLAUDE.md)「ゲーム状態管理」「Electronセキュリティ」、[.claude/skills/save-system.md](../../.claude/skills/save-system.md)（セーブシステム設計ガイド）

## 1. 設計方針

### 1.1 原則

[CLAUDE.md](../../CLAUDE.md) および [save-system.md](../../.claude/skills/save-system.md) スキルガイドに基づく。

- セーブデータの読み書きは**メインプロセスでのみ**行う
- Renderer からは IPC 経由でセーブ/ロードを要求する（`contextIsolation: true`, `nodeIntegration: false` 厳守）
- セーブデータには `version` フィールドを含め、マイグレーション可能にする
- セーブデータのパスは `app.getPath('userData')` を使用する（OS ごとの標準パス）
- gameStore / searchStore はセーブ対象、uiStore はセーブ対象外（transient）— [state_management.md §4.0.4](state_management.md#404-ストア分割方針) 準拠
- セーブ/ロードの基本フローは [state_management.md §4.0.5](state_management.md#405-セーブロード連携パターン) に定義済み。本文書はそのスキーマ・スロット・マイグレーションを詳細化する

### 1.2 セーブ可否のフェーズ制御

[state_management.md §4.1.2](state_management.md#412-セーブ可否マトリクス) および [phase_transitions.md §7.5](../ui/phase_transitions.md#75-セーブ制御) に基づく。

| phase | subPhase | 手動セーブ | オートセーブ | 理由 |
|-------|----------|----------|------------|------|
| 1 | null | **可** | フェーズ遷移時 | 通常プレイ |
| 2 | null | **可** | フェーズ遷移時 | 通常プレイ |
| 2.5 | null | **可** | 着替え選択直前 | 分岐前のセーフポイント |
| 3 | 'autonomous' | **不可** | **不可** | 自律行動の中断は複雑。ステップ途中の状態復元が困難 |
| 3 | 'finalSearch' | **可** | フェーズ遷移時 | 操作権復帰後の通常プレイ |
| 3 | 'ending' | **不可** | **完了時のみ** | エンディング演出中は中断不可。完了時にエンディングフラグ付きで自動セーブ |

判定関数: `canSave(phase: PhaseState): boolean`（[state_management.md §4.1.2](state_management.md#412-セーブ可否マトリクス) で定義）

## 2. セーブデータスキーマ

### 2.1 SaveData 型定義

```typescript
// src/common/types/save.ts

/** セーブデータのルート型 */
interface SaveData {
  version: number                      // スキーマバージョン（初版: 1）
  savedAt: string                      // ISO 8601 タイムスタンプ
  slotId: number                       // スロット番号（0=オートセーブ, 1-3=手動）
  game: SerializableGameState          // gameStore のシリアライズ可能な部分
  search: SerializableSearchState      // searchStore のシリアライズ可能な部分
}

/**
 * gameStore からアクション関数を除いた状態データ。
 * Zustand の getState() は plain object を返し、JSON.stringify 時に
 * 関数プロパティは自動除外される。この型は型安全性のための定義。
 */
type SerializableGameState = Omit<GameState, 'advancePhase' | 'addFactCard'
  | 'removeFactCard' | 'addConnection' | 'removeConnection'
  | 'eliminateHypothesis' | 'judgeRow' | 'submitRebuttal'
  | 'resetEpisode'>
// ※ アクション名は実装時に確定。上記は想定される代表的なアクション

/**
 * searchStore からアクション関数を除いた状態データ。
 */
type SerializableSearchState = Omit<SearchState, 'setSearchForm' | 'executeSearch'
  | 'selectRecord' | 'addHistoryItem' | 'clearResults'>
// ※ アクション名は実装時に確定
```

**セーブ時の注意事項:**

- `FactCard.position` は整数 px 値（[investigation_board.md §4.1](../ui/investigation_board.md)「ドロップ時: 整数 px 座標にスナップ」）。セーブ前に `Math.round()` を適用する防御的チェックを推奨
- `playTimeSeconds` はセーブ直前に `Date.now() - sessionStartTime` を加算して最新値を反映する
- `searchHistory` の最大 50 件制限はストアのアクション内で enforced する。セーブデータにも 50 件以内が保証される

### 2.2 SaveSlotMeta 型定義

スロット一覧画面で表示するための軽量メタデータ。セーブデータ本体を読み込まずにファイルヘッダーから抽出する。

```typescript
// src/common/types/save.ts

interface SaveSlotMeta {
  slotId: number
  isEmpty: boolean
  savedAt?: string                     // ISO 8601
  episode?: number                     // 1〜5
  phase?: number                       // 1, 2, 2.5, 3
  subPhase?: string | null
  playTimeSeconds?: number
  isEnding?: boolean                   // エンディングフラグ付きセーブか
}
```

## 3. スロット方針

### 3.1 スロット構成

| スロット ID | 種別 | トリガー | 上書き確認 |
|------------|------|---------|-----------|
| 0 | **オートセーブ** | フェーズ遷移成功後・エンディング完了時 | なし（常に上書き） |
| 1 | 手動セーブ 1 | プレイヤー操作（ナビゲーション「セーブ」） | 既存データがある場合は確認ダイアログ |
| 2 | 手動セーブ 2 | 同上 | 同上 |
| 3 | 手動セーブ 3 | 同上 | 同上 |

**判断根拠:** 本作は 5 話構成の短編連作ミステリー（1 話 30〜60 分想定）。3 スロット＋オートセーブでソロインディー開発の管理コストとのバランスが取れる。

### 3.2 ファイルパス・命名規則

```
{app.getPath('userData')}/
  saves/
    auto.json          // スロット 0（オートセーブ）
    slot1.json         // スロット 1
    slot2.json         // スロット 2
    slot3.json         // スロット 3
```

- ディレクトリ `saves/` は初回セーブ時に自動作成する
- ファイル形式: JSON（UTF-8、整形済み `JSON.stringify(data, null, 2)`）
- セーブデータの暗号化は行わない（本作は競技性がなく、改ざんリスクよりデバッグ容易性を優先）

### 3.3 オートセーブ

- **トリガー:** フェーズ遷移の**成功後**にバックグラウンドで実行。プレイヤーの操作を中断しない
- **フェーズ3A → 3B 遷移直後:** 自律行動完了後、操作権復帰時にオートセーブ。フェーズ3A はセーブ不可のため、3B 到達がセーフポイントとなる
- **エンディング完了時:** エンディングフラグ（`isEnding: true`）付きで自動セーブ。エンディング後のゲーム状態を保持する
- **UI 通知:** オートセーブ実行時はトースト「オートセーブ完了」を 2 秒間表示（uiStore で管理）

## 4. バージョニング・マイグレーション

### 4.1 バージョン管理方針

- `SaveData.version` フィールドで管理する。初版は `1`
- バージョン番号はセーブデータの**構造**が変わった時のみインクリメントする
- 新フィールド追加はデフォルト値設定でマイグレーション不要にすることを優先する（[save-system.md](../../.claude/skills/save-system.md)「スキーマ変更時の注意」準拠）
- マイグレーションが必要なケース: フィールドのリネーム、型の変更、構造の組み換え

### 4.2 マイグレーション関数の配置

```
src/main/save/
  migrations/
    index.ts          // CURRENT_VERSION 定数 + マイグレーションチェーン管理
    v1_to_v2.ts       // バージョン 1 → 2（必要時に作成）
    v2_to_v3.ts       // 以降同様
  saveManager.ts      // メインプロセス側のセーブ/ロードロジック
```

### 4.3 マイグレーションチェーン

ロード時に `data.version < CURRENT_VERSION` なら順次適用する。各マイグレーション関数は純関数。

```typescript
// src/main/save/migrations/index.ts

const CURRENT_VERSION = 1

interface Migration {
  fromVersion: number
  toVersion: number
  migrate: (data: Record<string, unknown>) => Record<string, unknown>
}

const migrations: Migration[] = [
  // バージョンアップ時にここに追加
  // { fromVersion: 1, toVersion: 2, migrate: v1ToV2 },
]

export function applyMigrations(rawData: Record<string, unknown>): SaveData {
  let current = rawData
  let version = (current.version as number) ?? 0
  for (const m of migrations) {
    if (version === m.fromVersion) {
      current = m.migrate(current)
      version = m.toVersion
    }
  }
  current.version = CURRENT_VERSION
  return current as SaveData
}
```

## 5. IPC チャンネル定義

### 5.1 セーブ/ロード関連チャンネル一覧

| チャンネル名 | 方向 | リクエスト型 | レスポンス型 | 説明 |
|------------|------|------------|------------|------|
| `save:write` | renderer → main | `{ slotId: number; data: SaveData }` | `{ success: boolean; error?: string }` | セーブデータ書き込み |
| `save:read` | renderer → main | `{ slotId: number }` | `{ success: boolean; data?: SaveData; error?: string }` | セーブデータ読み込み（マイグレーション適用済み） |
| `save:list` | renderer → main | (なし) | `SaveSlotMeta[]` | 全スロットのメタデータ一覧 |
| `save:delete` | renderer → main | `{ slotId: number }` | `{ success: boolean; error?: string }` | セーブデータ削除 |
| `save:exists` | renderer → main | `{ slotId: number }` | `boolean` | スロットにデータが存在するか |

> **注:** 完全な IPC チャンネル一覧は [tech/ipc_design.md](ipc_design.md)（Task 4-2）で定義する。本セクションはセーブ関連チャンネルのみ。

### 5.2 preload API インターフェース

```typescript
// src/preload/api.ts（セーブ関連の抜粋）

interface SaveAPI {
  saveWrite(slotId: number, data: SaveData): Promise<{ success: boolean; error?: string }>
  saveRead(slotId: number): Promise<{ success: boolean; data?: SaveData; error?: string }>
  saveList(): Promise<SaveSlotMeta[]>
  saveDelete(slotId: number): Promise<{ success: boolean; error?: string }>
  saveExists(slotId: number): Promise<boolean>
}

// contextBridge.exposeInMainWorld('api', { ...saveAPI, ...otherAPIs })
```

### 5.3 シーケンス図

**手動セーブ:**

```
renderer (saveService)          preload (IPC)         main (saveManager)
─────────────────────           ─────────────         ──────────────────
canSave() チェック
  ├─ false → UIでセーブボタン非活性
  └─ true →
    gameStore.getState()  ─┐
    searchStore.getState() ─┤
    playTimeSeconds 更新    ─┤
                            ├→ SaveData 構築
                            └→ api.saveWrite(slotId, data) ──→ JSON.stringify
                                                              ──→ fs.writeFile
                                                       ←── { success: true }
    uiStore: トースト表示
```

**ロード:**

```
renderer                        preload (IPC)         main (saveManager)
────────                        ─────────────         ──────────────────
api.saveRead(slotId) ──────────────────────────────→ fs.readFile
                                                     JSON.parse
                                                     applyMigrations()
                                              ←── { success: true, data }
gameStore.setState(data.game)
searchStore.setState(data.search)
  → subscribeWithSelector 発火
  → uiStore 自動連動更新（deriveUIStateFromPhase）
```

## 6. エラーハンドリング

| エラー種別 | 発生箇所 | 対応 |
|-----------|---------|------|
| ファイル書き込み失敗 | main (saveManager) | renderer にエラー返却 → uiStore.error に設定 → 回復可能エラーとして「再試行」ボタン表示 |
| ファイル読み込み失敗 | main (saveManager) | 同上 |
| JSON パースエラー | main (saveManager) | セーブデータ破損として扱い、該当スロットを「破損」表示。`SaveSlotMeta.isEmpty = false` + エラーメッセージ付き |
| バージョン不整合 | main (migrations) | マイグレーション試行。成功すれば続行、失敗時はエラー返却 |
| フェーズ3A中のセーブ試行 | renderer (saveService) | `canSave()` チェックで事前ブロック。IPC に到達させない |
| ディスク容量不足 | main (saveManager) | 書き込みエラーとして renderer に返却 |

## 7. state_management.md との整合

### 7.1 §4.0.5 セーブフロー対応

[state_management.md §4.0.5](state_management.md#405-セーブロード連携パターン) で定義されたフロー図の具体化:

- **セーブフロー**: `getState()` → `SaveData` 構築（§2.1）→ `save:write` IPC（§5.1）→ `fs.writeFile`（§3.2 のパス）
- **ロードフロー**: `save:read` IPC → `fs.readFile` → `applyMigrations()`（§4.3）→ `setState()`
- **uiStore はセーブ対象外**: ロード時は `setState()` 後の `subscribeWithSelector` コールバックで `deriveUIStateFromPhase()` が発火し、uiStore を自動連動更新（[state_management.md §4.3.1](state_management.md#431-フェーズ連動ロジック)）

### 7.2 §4.0.6 IPC 連携パターン対応

[state_management.md §4.0.6](state_management.md#406-ipc-連携パターン) の「コンポーネント外からのストア操作」パターン:

- `saveService.ts` はコンポーネント外のモジュール。`useGameStore.getState()` / `useGameStore.setState()` を直接呼び出す
- IPC コールバック内からストアを操作するため、React コンポーネントのライフサイクルに依存しない

### 7.3 シリアライズ時の注意事項

- Zustand の `getState()` は plain object を返す。アクション関数は `JSON.stringify` で自動除外される
- `setState()` はマージ動作。アクション定義はストア初期化時に設定済みのため上書きされない
- `FactCard.position` の座標は整数 px 保証だが、防御的に `Math.round()` を適用する
- `playTimeSeconds` はセーブ直前に `Date.now() - sessionStartTime` を加算して反映する

---

## 変更履歴

| 日付 | 変更内容 |
|------|---------|
| 2026-04-12 | 初版作成（Task 4-5）。SaveData 型定義（version / game / search の3層構造）、スロット方針（オートセーブ1 + 手動3 = 計4スロット）、バージョニング・マイグレーション方針（src/main/save/migrations/ にチェーン配置）、IPC チャンネル定義（save:write / save:read / save:list / save:delete / save:exists）、エラーハンドリング、state_management.md §4.0.5-4.0.6 との整合確認を記載 |
