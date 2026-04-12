# IPC設計

> **親文書:** [technical_design.md](../technical_design.md) §3
> **ステータス:** Task 4-2 記入済み
> **関連仕様:** [state_management.md](state_management.md)（§4.0.5 セーブ/ロード連携、§4.0.6 IPCリスナーパターン）、[search_database_spec.md](../search_database_spec.md)（§1 データモデル、§3 検索ロジック）、[CLAUDE.md](../../CLAUDE.md)「Electronセキュリティ」、[electron-feature.md](../../.claude/skills/electron-feature.md)（機能追加ガイド）

## 1. 設計方針

### 1.1 セキュリティ原則

[CLAUDE.md](../../CLAUDE.md) の Electron セキュリティ方針を厳守する。

- **`contextIsolation: true`** を常に維持する
- **`nodeIntegration: false`** を常に維持する
- renderer から Node.js API に直接アクセスしない
- 全ての Node.js API 呼び出しは preload 経由の IPC 通信で行う
- preload で公開する API は必要最小限とする

### 1.2 型安全性

全 IPC チャンネルのリクエスト・レスポンスを TypeScript interface で定義し、コンパイル時に型チェックする。型定義は `src/common/ipc-types.ts` に一元管理し、メインプロセス・preload・renderer の3層で共有する。

### 1.3 エラーハンドリング原則

全 IPC 応答を `IPCResult<T>` ラッパー型で統一する。生の例外を IPC 境界で流さず、構造化されたエラーオブジェクトとして返す。詳細は [§7](#7-エラーハンドリング) で定義。

### 1.4 設計判断ログ

| # | 判断 | 理由 |
|---|------|------|
| D-1 | 検索フィルタリングは renderer 側で実行 | レコード数が約27件（最大7件/エピソード）と極めて少量。CLAUDE.md「ゲームロジックは pure function として実装し単体テスト可能に」に適合。キーストロークごとの IPC 往復を回避 |
| D-2 | `search:query` / `search:filter` チャンネルは設けない | D-1 の帰結。レコードの初期読み込みは `episode:load` に含める |
| D-3 | エピソードデータは IPC で初期ロード | ファイル I/O はメインプロセスの責務（CLAUDE.md 準拠）。メインプロセスがバンドル JSON を読み込んで返す |
| D-4 | システムチャンネルは最小限 | `app:get-version` と `app:quit` のみ。ウィンドウ管理チャンネルは Task 4-6 で必要に応じて追加 |


## 2. アーキテクチャ概要

### 2.1 IPC 通信フロー

```
Renderer (React)                Preload (contextBridge)           Main (Node.js)
─────────────────               ───────────────────────           ──────────────
window.api.saveWrite(...)  ──→  ipcRenderer.invoke('save:write')  ──→  ipcMain.handle('save:write')
                           ←──  Promise<IPCResult<void>>          ←──  return IPCResult<void>

window.api.onSaveLoaded(cb) ──→ ipcRenderer.on('event:save-loaded')
                            ←── callback(data)                    ──→  mainWindow.webContents.send(...)
```

### 2.2 通信パターン

| パターン | Electron API | 用途 |
|---------|-------------|------|
| **invoke/handle** | `ipcRenderer.invoke` → `ipcMain.handle` | renderer→main の非同期リクエスト/レスポンス。大半のチャンネルで使用 |
| **send** | `ipcRenderer.send` → `ipcMain.on` | renderer→main の一方向通知（応答不要）。`app:quit` で使用 |
| **on** | `mainWindow.webContents.send` → `ipcRenderer.on` | main→renderer のイベントプッシュ。`event:save-loaded` で使用 |

### 2.3 ファイル配置

[electron-feature.md](../../.claude/skills/electron-feature.md) のガイドに準拠する。

| ファイル | 役割 |
|---------|------|
| `src/preload/channels.ts` | チャンネル名定数の一元管理 |
| `src/preload/api.ts` | `contextBridge.exposeInMainWorld('api', {...})` による API 公開 |
| `src/main/ipc/` | チャンネル別ハンドラ実装（`save.ts`, `episode.ts`, `app.ts`） |
| `src/common/ipc-types.ts` | リクエスト/レスポンス型定義（3プロセス共有） |


## 3. チャンネル命名規則

```
{domain}:{action}
```

| 要素 | 説明 | 例 |
|------|------|-----|
| `domain` | 機能ドメイン（`save`, `episode`, `app`, `event`） | `save` |
| `action` | 操作名（kebab-case） | `write`, `load`, `get-version` |

- ドメイン `event` は main→renderer プッシュ通知専用の名前空間
- チャンネル名は `src/preload/channels.ts` の `IPC_CHANNELS` 定数オブジェクトで一元管理する

## 4. チャンネル定義一覧

### 4.1 セーブ/ロード（`save:*`）

| チャンネル名 | パターン | 方向 | リクエスト型 | レスポンス型 | 用途 |
|---|---|---|---|---|---|
| `save:write` | invoke | renderer→main | `SaveWriteRequest` | `IPCResult<void>` | セーブデータをスロットに書き込む |
| `save:read` | invoke | renderer→main | `SaveReadRequest` | `IPCResult<SaveData>` | 指定スロットのセーブデータを読み込む |
| `save:list` | invoke | renderer→main | なし | `IPCResult<SaveSlotMeta[]>` | 全スロットのメタデータ一覧を取得する |
| `save:delete` | invoke | renderer→main | `SaveDeleteRequest` | `IPCResult<void>` | 指定スロットのセーブデータを削除する |

**メインプロセス側の責務:**
- セーブファイルの保存先: `app.getPath('userData')/saves/`
- ファイル形式・スキーマバージョニング: [tech/save_load.md](save_load.md)（Task 4-5）で定義
- [state_management.md §4.0.5](state_management.md#405-セーブロード連携パターン) のフロー図と整合

### 4.2 エピソード（`episode:*`）

| チャンネル名 | パターン | 方向 | リクエスト型 | レスポンス型 | 用途 |
|---|---|---|---|---|---|
| `episode:load` | invoke | renderer→main | `EpisodeLoadRequest` | `IPCResult<EpisodeData>` | エピソードデータを一括読み込む（レコード＋スクリプト＋ヒント） |
| `episode:progress` | invoke | renderer→main | `EpisodeProgressRequest` | `IPCResult<EpisodeProgress>` | エピソード進捗の読み書き |

**設計判断 D-2 により、検索レコードは `episode:load` の応答に含める。** 別途 `search:load-records` チャンネルは設けない。エピソード開始時に全レコード（最大7件＋ノイズ数件）を renderer に渡し、以降の検索フィルタリングは renderer 側の pure function で処理する（[search_database_spec.md §3](../search_database_spec.md#3-検索ロジック) 参照）。

### 4.3 システム（`app:*`）

| チャンネル名 | パターン | 方向 | リクエスト型 | レスポンス型 | 用途 |
|---|---|---|---|---|---|
| `app:get-version` | invoke | renderer→main | なし | `IPCResult<string>` | アプリバージョン（`app.getVersion()`）を取得 |
| `app:quit` | send | renderer→main | なし | なし（一方向） | アプリ終了を要求する |

### 4.4 イベント（`event:*` — main→renderer プッシュ）

| チャンネル名 | パターン | 方向 | データ型 | 用途 |
|---|---|---|---|---|
| `event:save-loaded` | on | main→renderer | `SaveData` | セーブデータ読み込み完了通知。[state_management.md §4.0.6](state_management.md#406-ipc-連携パターン) のリスナーパターンで受信 |

> **拡張ポイント**: 将来的にオートセーブ通知やエピソードデータの進捗通知が必要になった場合、`event:` 名前空間にチャンネルを追加する。


## 5. 型定義

型定義ファイルの配置先: `src/common/ipc-types.ts`

### 5.1 共通型

```typescript
/** IPC 応答の共通ラッパー型 */
type IPCResult<T> =
  | { success: true; data: T }
  | { success: false; error: IPCError }

interface IPCError {
  code: IPCErrorCode
  message: string   // 開発者向けメッセージ（英語）
  detail?: string   // 追加情報（ファイルパス、スタックトレース概要等）
}

/** IPCエラーコード */
const enum IPCErrorCode {
  // セーブ/ロード
  SAVE_NOT_FOUND = 'SAVE_NOT_FOUND',
  SAVE_WRITE_FAILED = 'SAVE_WRITE_FAILED',
  SAVE_CORRUPTED = 'SAVE_CORRUPTED',
  // エピソード
  EPISODE_NOT_FOUND = 'EPISODE_NOT_FOUND',
  // 共通
  INVALID_REQUEST = 'INVALID_REQUEST',
  UNKNOWN = 'UNKNOWN',
}
```

### 5.2 セーブ/ロード型

```typescript
interface SaveWriteRequest {
  slotId: number
  data: SaveData
}

interface SaveReadRequest {
  slotId: number
}

interface SaveDeleteRequest {
  slotId: number
}

/** セーブデータ本体 */
interface SaveData {
  version: number                    // スキーマバージョン（マイグレーション用）
  game: Record<string, unknown>      // gameStore スナップショット
  search: Record<string, unknown>    // searchStore スナップショット
  meta: SaveMeta
}

interface SaveMeta {
  episodeNumber: number              // 1〜5
  savedAt: string                    // ISO 8601
  playTime: number                   // 累計プレイ時間（秒）
}

/** セーブスロットのメタデータ（一覧表示用） */
interface SaveSlotMeta {
  slotId: number
  isEmpty: boolean
  episodeNumber?: number             // isEmpty=true の場合は undefined
  phase?: number
  playTime?: number                  // 秒
  savedAt?: string                   // ISO 8601
}
```

> **注**: `SaveData.game` / `SaveData.search` の具体的な型は [state_management.md §4.1-4.3](state_management.md#41-ゲーム進行状態)（Task 4-3b）で定義される `GameState` / `SearchState` に置き換わる。セーブファイルの JSON スキーマ・スロット数・バージョニング方針は [tech/save_load.md](save_load.md)（Task 4-5）で定義する。

### 5.3 エピソード型

```typescript
interface EpisodeLoadRequest {
  episodeNumber: number  // 1〜5
}

/** エピソードデータ（メインプロセスがバンドル JSON から読み込んで返す） */
interface EpisodeData {
  episodeNumber: number
  title: string
  records: BaseRecord[]              // search_database_spec.md §1 の型定義を使用
  script: EpisodeScript              // ノベルパートのシーン・台詞データ
  searchHints: SearchHint[]          // ヒントシステム用データ
}

/** ノベルパートスクリプト（詳細は ui/novel_screens.md で定義） */
interface EpisodeScript {
  scenes: Scene[]
}

interface SearchHint {
  triggerId: string                  // ヒント発動条件ID
  hintText: string                   // ヒントテキスト
  phase: number                      // 対象フェーズ
}

interface EpisodeProgressRequest {
  episodeNumber: number
  action: 'read' | 'write'
  progress?: EpisodeProgress         // action='write' 時に必須
}

interface EpisodeProgress {
  episodeNumber: number
  phase: number
  subPhase: string | null
  completedAt?: string               // ISO 8601（完了時のみ）
}
```

### 5.4 レコード型

レコードの型定義（`BaseRecord`, `PatentRecord`, `TrademarkRecord`, `DesignRecord`）は [search_database_spec.md §1](../search_database_spec.md#1-データモデル) を正本とする。実装時は `src/common/records.ts` に TypeScript interface として配置し、本文書の型定義と search_database_spec.md の両方から参照する。重複定義はしない。


## 6. Preload API インターフェース

### 6.1 window.api 型定義

renderer から呼び出す API の完全な型定義。`contextBridge.exposeInMainWorld('api', ...)` で公開する。

```typescript
/** renderer から window.api として参照する Preload API */
interface PreloadAPI {
  // --- セーブ/ロード ---
  saveWrite(slotId: number, data: SaveData): Promise<IPCResult<void>>
  saveRead(slotId: number): Promise<IPCResult<SaveData>>
  saveList(): Promise<IPCResult<SaveSlotMeta[]>>
  saveDelete(slotId: number): Promise<IPCResult<void>>

  // --- エピソード ---
  episodeLoad(episodeNumber: number): Promise<IPCResult<EpisodeData>>
  episodeProgress(request: EpisodeProgressRequest): Promise<IPCResult<EpisodeProgress>>

  // --- システム ---
  getVersion(): Promise<IPCResult<string>>
  quit(): void

  // --- イベントリスナー（main→renderer） ---
  onSaveLoaded(callback: (data: SaveData) => void): void
  removeAllListeners(): void
}
```

### 6.2 Preload 実装パターン

```typescript
// src/preload/api.ts
import { contextBridge, ipcRenderer } from 'electron'
import { IPC_CHANNELS } from './channels'
import type { SaveData, EpisodeProgressRequest } from '@common/ipc-types'

const api: PreloadAPI = {
  // invoke パターン: renderer→main リクエスト/レスポンス
  saveWrite: (slotId, data) =>
    ipcRenderer.invoke(IPC_CHANNELS.SAVE_WRITE, { slotId, data }),
  saveRead: (slotId) =>
    ipcRenderer.invoke(IPC_CHANNELS.SAVE_READ, { slotId }),
  saveList: () =>
    ipcRenderer.invoke(IPC_CHANNELS.SAVE_LIST),
  saveDelete: (slotId) =>
    ipcRenderer.invoke(IPC_CHANNELS.SAVE_DELETE, { slotId }),

  episodeLoad: (episodeNumber) =>
    ipcRenderer.invoke(IPC_CHANNELS.EPISODE_LOAD, { episodeNumber }),
  episodeProgress: (request) =>
    ipcRenderer.invoke(IPC_CHANNELS.EPISODE_PROGRESS, request),

  getVersion: () =>
    ipcRenderer.invoke(IPC_CHANNELS.APP_GET_VERSION),

  // send パターン: renderer→main 一方向通知
  quit: () =>
    ipcRenderer.send(IPC_CHANNELS.APP_QUIT),

  // on パターン: main→renderer イベントリスナー
  onSaveLoaded: (callback) =>
    ipcRenderer.on(IPC_CHANNELS.EVENT_SAVE_LOADED, (_event, data) => callback(data)),

  removeAllListeners: () => {
    ipcRenderer.removeAllListeners(IPC_CHANNELS.EVENT_SAVE_LOADED)
  },
}

contextBridge.exposeInMainWorld('api', api)
```

### 6.3 チャンネル名定数

```typescript
// src/preload/channels.ts
export const IPC_CHANNELS = {
  // セーブ/ロード
  SAVE_WRITE: 'save:write',
  SAVE_READ: 'save:read',
  SAVE_LIST: 'save:list',
  SAVE_DELETE: 'save:delete',
  // エピソード
  EPISODE_LOAD: 'episode:load',
  EPISODE_PROGRESS: 'episode:progress',
  // システム
  APP_GET_VERSION: 'app:get-version',
  APP_QUIT: 'app:quit',
  // イベント（main→renderer）
  EVENT_SAVE_LOADED: 'event:save-loaded',
} as const

export type IPCChannel = (typeof IPC_CHANNELS)[keyof typeof IPC_CHANNELS]
```

### 6.4 renderer 側の型宣言

```typescript
// src/renderer/env.d.ts（または src/renderer/types/global.d.ts）
declare global {
  interface Window {
    api: import('@common/ipc-types').PreloadAPI
  }
}
```


## 7. エラーハンドリング

### 7.1 IPCResult<T> パターン

全ての invoke チャンネルは `IPCResult<T>` を返す。メインプロセスのハンドラ内で例外が発生した場合、catch して `IPCResult` の error 形式に変換する。

```typescript
// src/main/ipc/utils.ts — ハンドラのラッパー関数
import type { IPCResult, IPCErrorCode } from '@common/ipc-types'

export function wrapHandler<TReq, TRes>(
  handler: (request: TReq) => Promise<TRes>
): (event: Electron.IpcMainInvokeEvent, request: TReq) => Promise<IPCResult<TRes>> {
  return async (_event, request) => {
    try {
      const data = await handler(request)
      return { success: true, data }
    } catch (err) {
      return {
        success: false,
        error: {
          code: (err as { code?: IPCErrorCode }).code ?? 'UNKNOWN',
          message: err instanceof Error ? err.message : String(err),
        },
      }
    }
  }
}
```

### 7.2 エラーコード一覧

| コード | 発生チャンネル | 原因 |
|--------|-------------|------|
| `SAVE_NOT_FOUND` | `save:read`, `save:delete` | 指定スロットにセーブデータが存在しない |
| `SAVE_WRITE_FAILED` | `save:write` | ファイル書き込み失敗（ディスク容量不足、パーミッション等） |
| `SAVE_CORRUPTED` | `save:read` | セーブデータの JSON パースまたはバージョン検証に失敗 |
| `EPISODE_NOT_FOUND` | `episode:load`, `episode:progress` | 指定エピソード番号に対応するデータが存在しない |
| `INVALID_REQUEST` | 全チャンネル | リクエストパラメータの検証に失敗 |
| `UNKNOWN` | 全チャンネル | 想定外のエラー |

### 7.3 renderer 側のエラー処理

renderer 側では `IPCResult` の `success` フィールドで分岐し、エラー時は [state_management.md §4.0.4](state_management.md#404-ストア分割方針) の uiStore にエラー状態を反映する。

```typescript
// renderer 側の呼び出しパターン例
const result = await window.api.saveRead(slotId)
if (!result.success) {
  useUiStore.getState().setError(result.error.message)
  return
}
// result.data を使用
useGameStore.setState(result.data.game)
useSearchStore.setState(result.data.search)
```

### 7.4 タイムアウト方針

Electron の `ipcRenderer.invoke` にはビルトインのタイムアウト機構がない。本プロジェクトでは以下の方針とする:

- **セーブ/ロード・エピソード読み込み**: ローカルファイル I/O のみで外部通信なし。通常は数十ms以内に完了するため、明示的なタイムアウトは設けない
- **将来的にネットワーク通信が必要になった場合**: `Promise.race` によるタイムアウトラッパーを検討する

## 8. イベントリスナーパターン

### 8.1 main→renderer プッシュ通知

メインプロセスから renderer への一方向通知には、preload の `onXxx` メソッドを使用する。

```typescript
// メインプロセス側（送信）
mainWindow.webContents.send(IPC_CHANNELS.EVENT_SAVE_LOADED, saveData)

// renderer 側（受信）— state_management.md §4.0.6 のパターン
window.api.onSaveLoaded((saveData) => {
  useGameStore.setState(saveData.game)
  useSearchStore.setState(saveData.search)
})
```

### 8.2 リスナーのライフサイクル管理

- **登録タイミング**: アプリ起動時（`src/renderer/ipc/listeners.ts` の `setupIPCListeners()` で一括登録）
- **解除タイミング**: ウィンドウアンロード時に `window.api.removeAllListeners()` を呼び出す
- `removeAllListeners()` は `event:*` 名前空間の全リスナーを解除する

### 8.3 Zustand ストアとの連携

[state_management.md §4.0.6](state_management.md#406-ipc-連携パターン) で定義された通り、Zustand の `getState()` / `setState()` はコンポーネント外から呼び出せる。IPC コールバック内から直接ストアを更新できるため、イベントリスナーとストア更新の間に中間層は不要。

## 9. CLAUDE.md 整合性確認

| CLAUDE.md の制約 | 本設計での対応 | 整合 |
|-----------------|--------------|------|
| `contextIsolation: true` を常に維持 | preload で `contextBridge.exposeInMainWorld` のみ使用。renderer は `window.api` 経由でのみ IPC 通信 | ✓ |
| `nodeIntegration: false` を常に維持 | renderer コードに `require`, `fs`, `path` 等の Node.js API を含めない | ✓ |
| renderer から Node.js API に直接アクセスしない | 全操作が `window.api.xxx()` → preload → main の経路を通る | ✓ |
| 新しい IPC 通信は preload にチャンネル定義を追加 | `src/preload/channels.ts` にチャンネル名を一元管理（§6.3） | ✓ |
| セーブデータの読み書きはメインプロセスのみ | `save:write` / `save:read` のハンドラはメインプロセスで実行。renderer はシリアライズ済みデータを IPC で送信するのみ | ✓ |
| ゲーム状態は Renderer で管理し、セーブ時に IPC 経由で永続化 | Zustand ストア（renderer）→ `getState()` → `window.api.saveWrite()` → main でファイル書き込み | ✓ |
| ゲームロジックは pure function で単体テスト可能に | 検索フィルタリングは renderer 側 pure function（D-1）。IPC は データ I/O のみ | ✓ |
| パスエイリアス `@main/`, `@preload/`, `@common/` を使用 | 型定義 `@common/ipc-types`、ハンドラ `@main/ipc/*`、API `@preload/api` | ✓ |

---

## 変更履歴

| 日付 | 変更内容 |
|------|---------|
| 2026-04-12 | 初版作成（Task 4-2）。全IPCチャンネル定義、型定義、Preload APIインターフェース、エラーハンドリング方針、イベントリスナーパターンを記載 |
