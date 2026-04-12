# アーキテクチャ概要

> **親文書:** [technical_design.md](../technical_design.md) §1-2
> **ステータス:** Task 4-1 記入済み
> **関連仕様:** [ipc_design.md](ipc_design.md)（IPC チャンネル定義）、[state_management.md](state_management.md)（Zustand ストア構成）、[CLAUDE.md](../../CLAUDE.md)「プロジェクト構造」「Electronセキュリティ」

---

## 1. 設計方針

### 1.1 3層分離原則

本プロジェクトは Electron の推奨アーキテクチャに従い、**メインプロセス・preload スクリプト・レンダラープロセス** の3層に分離する。各層は明確な責務境界を持ち、IPC（プロセス間通信）のみで連携する。

- **メインプロセス**: Node.js API を使用するすべての処理（ファイル I/O、セーブデータ管理、アプリケーションライフサイクル）
- **preload スクリプト**: `contextBridge` を介した IPC 橋渡しのみ。ビジネスロジックは一切持たない
- **レンダラープロセス**: React アプリケーション（UI 描画・ゲームロジック・状態管理）

### 1.2 セキュリティ制約

| 設定項目 | 値 | 理由 |
|---------|---|------|
| `contextIsolation` | `true` | preload と renderer のグローバルスコープを分離 |
| `nodeIntegration` | `false` | renderer から Node.js API への直接アクセスを遮断 |
| `sandbox` | `true`（デフォルト） | renderer プロセスのシステムアクセスを最小化 |

renderer から Node.js API（`fs`, `path` 等）に直接アクセスすることは禁止する。すべてのシステム操作は preload 経由の IPC 通信で行う（[ipc_design.md §1.1](ipc_design.md#11-セキュリティ原則) 参照）。

---

## 2. プロセス構成図

### 2.1 全体アーキテクチャ図

```mermaid
graph TB
    subgraph Renderer["レンダラープロセス (src/renderer/)"]
        React["React アプリケーション"]
        Zustand["Zustand ストア<br/>gameStore / searchStore / uiStore"]
        GameLogic["ゲームロジック<br/>（検索フィルタリング・推理判定）"]
        React --> Zustand
        React --> GameLogic
    end

    subgraph Preload["preload スクリプト (src/preload/)"]
        Bridge["contextBridge<br/>window.api"]
        Channels["IPC チャンネル定数<br/>IPC_CHANNELS"]
    end

    subgraph Main["メインプロセス (src/main/)"]
        Handlers["IPC ハンドラー"]
        SaveMgr["セーブデータ管理"]
        EpisodeMgr["エピソードデータ管理"]
        AppCtrl["アプリケーション制御"]
        Handlers --> SaveMgr
        Handlers --> EpisodeMgr
        Handlers --> AppCtrl
    end

    subgraph OS["OS / ファイルシステム"]
        SaveFiles["セーブファイル (JSON)"]
        EpisodeFiles["エピソードデータ"]
    end

    React -- "window.api.xxx()" --> Bridge
    Bridge -- "ipcRenderer.invoke()" --> Handlers
    Handlers -- "応答 (IPCResult)" --> Bridge
    Bridge -- "Promise 解決" --> React
    Main -- "webContents.send()" --> Bridge
    Bridge -- "イベント通知" --> React
    SaveMgr --> SaveFiles
    EpisodeMgr --> EpisodeFiles
```

### 2.2 IPC 境界経路図

```mermaid
flowchart LR
    subgraph R["Renderer"]
        A["window.api.saveWrite(data)"]
    end

    subgraph P["Preload"]
        B["ipcRenderer.invoke<br/>('save:write', data)"]
    end

    subgraph M["Main"]
        C["ipcMain.handle<br/>('save:write', handler)"]
    end

    A -->|"contextBridge"| B
    B -->|"IPC invoke/handle"| C
    C -->|"IPCResult&lt;T&gt;"| B
    B -->|"Promise&lt;IPCResult&lt;T&gt;&gt;"| A

    subgraph Rev["逆方向イベント（main→renderer）"]
        D["mainWindow.webContents.send<br/>('event:save-loaded', data)"]
        E["ipcRenderer.on<br/>('event:save-loaded', cb)"]
        F["window.api.onSaveLoaded(cb)"]
    end

    D -->|"send"| E
    E -->|"contextBridge"| F
```

全 IPC チャンネル（8チャンネル + 1イベント）の詳細は [ipc_design.md §4](ipc_design.md#4-チャンネル定義一覧) を参照。

---

## 3. 各プロセスの責務

### 3.1 メインプロセス (`src/main/`)

| 責務 | 詳細 | 関連 IPC チャンネル |
|------|------|-------------------|
| セーブデータ管理 | JSON ファイルの読み書き・削除・一覧取得 | `save:write`, `save:read`, `save:list`, `save:delete` |
| エピソードデータ管理 | バンドル済みエピソードデータの読み込み・進捗管理 | `episode:load`, `episode:progress` |
| アプリケーション制御 | ウィンドウ管理・バージョン情報・終了処理 | `app:get-version`, `app:quit` |
| イベント通知 | セーブデータ復元時の renderer への通知 | `event:save-loaded` |

メインプロセスは Node.js API（`fs`, `path`, `app`）を使用し、ファイルシステムへの唯一のアクセスポイントとなる。

### 3.2 レンダラープロセス (`src/renderer/`)

| 責務 | 詳細 |
|------|------|
| UI 描画 | React コンポーネントによる画面表示・ユーザー操作の受付 |
| ゲームロジック | 検索フィルタリング（pure function）、推理判定、仮説消去 |
| 状態管理 | Zustand 3ストア（[state_management.md](state_management.md) 参照） |
| データ表示 | エピソードスクリプト再生、レコード表示、調査ボード管理 |

検索フィルタリングは IPC を使わず renderer 側の pure function で処理する（[ipc_design.md 設計判断 D-1](ipc_design.md#14-設計判断ログ) 参照）。

### 3.3 preload スクリプト (`src/preload/`)

| 責務 | 詳細 |
|------|------|
| IPC 橋渡し | `contextBridge.exposeInMainWorld` で `window.api` を公開 |
| チャンネル定数管理 | `IPC_CHANNELS` オブジェクトによるチャンネル名の一元管理 |

preload はビジネスロジックを一切持たない。型安全な API インターフェースの提供のみを行う（[ipc_design.md §6](ipc_design.md#6-preload-api-インターフェース) 参照）。

### 3.4 共有型定義 (`src/common/`)

| 責務 | 詳細 |
|------|------|
| プロセス間共有型 | IPC のリクエスト/レスポンス型、ゲームデータ型 |
| 定数 | エラーコード、フェーズ列挙型 |

main・renderer・preload の3プロセスから参照される型定義を配置する。ランタイムコードは含まない。

---

## 4. ディレクトリ構造

```
src/
├── main/                          # メインプロセス
│   ├── index.ts                   # エントリーポイント（BrowserWindow 生成）
│   ├── ipc/
│   │   ├── handlers.ts            # IPC ハンドラー登録
│   │   └── utils.ts               # wrapHandler ユーティリティ
│   ├── save/
│   │   ├── save-manager.ts        # セーブデータ CRUD
│   │   └── migrations/
│   │       └── index.ts           # スキーマバージョンマイグレーション
│   └── episode/
│       └── episode-loader.ts      # エピソードデータ読み込み
├── renderer/                      # レンダラープロセス
│   ├── index.html                 # HTML エントリーポイント
│   ├── main.tsx                   # React エントリーポイント
│   ├── App.tsx                    # ルートコンポーネント
│   ├── components/                # UI コンポーネント
│   ├── stores/                    # Zustand ストア
│   │   ├── gameStore.ts
│   │   ├── searchStore.ts
│   │   └── uiStore.ts
│   ├── logic/                     # ゲームロジック（pure functions）
│   │   ├── search-filter.ts       # 検索フィルタリング
│   │   ├── hypothesis.ts          # 仮説判定
│   │   └── cross-reference.ts     # 照合判定
│   ├── data/                      # ゲーム内テキスト JSON
│   ├── ipc/
│   │   └── listeners.ts           # main→renderer イベントリスナー
│   └── env.d.ts                   # window.api グローバル型宣言
├── preload/                       # preload スクリプト
│   ├── index.ts                   # エントリーポイント
│   ├── api.ts                     # contextBridge.exposeInMainWorld
│   └── channels.ts               # IPC_CHANNELS 定数
└── common/                        # プロセス間共有
    ├── ipc-types.ts               # IPC リクエスト/レスポンス型
    ├── game-types.ts              # ゲームデータ型
    └── constants.ts               # 共有定数・列挙型
```

---

## 5. エントリーポイント

### 5.1 メインプロセス

`src/main/index.ts` — Electron `app` の `ready` イベントで `BrowserWindow` を生成し、IPC ハンドラーを登録する。preload スクリプトのパスを `webPreferences.preload` に指定する。

### 5.2 レンダラー

`src/renderer/main.tsx` — React の `createRoot` で `App` コンポーネントをマウントする。`src/renderer/index.html` が `main.tsx` を `<script>` タグで読み込む。

### 5.3 preload

`src/preload/index.ts` — `api.ts` の `exposeAPI()` を呼び出し、`window.api` を renderer に公開する。

---

## 6. CLAUDE.md 整合性確認

| CLAUDE.md 制約 | 本設計での対応 |
|---------------|-------------|
| `contextIsolation: true` を常に維持 | §1.2 セキュリティ制約で明示 ✓ |
| `nodeIntegration: false` を常に維持 | §1.2 セキュリティ制約で明示 ✓ |
| renderer から Node.js API に直接アクセスしない | §3.2 で IPC 経由を義務付け ✓ |
| 新しい IPC 通信は preload にチャンネル定義を追加 | §4 ディレクトリ構造で `channels.ts` を配置 ✓ |
| `src/main/` — メインプロセス | §3.1 / §4 で対応 ✓ |
| `src/renderer/` — React アプリケーション | §3.2 / §4 で対応 ✓ |
| `src/preload/` — preload スクリプト | §3.3 / §4 で対応 ✓ |
| `src/common/` — プロセス間共有の型定義 | §3.4 / §4 で対応 ✓ |
| ゲーム内テキストは `src/renderer/data/` の JSON から読み込む | §4 で `data/` ディレクトリを配置 ✓ |
| ゲームロジックは pure function として単体テスト可能に | §4 で `logic/` ディレクトリを分離 ✓ |
| セーブデータの読み書きはメインプロセスでのみ | §3.1 で明示 ✓ |

---

## 変更履歴

| 日付 | 変更内容 |
|------|---------|
| 2026-04-12 | 初版作成（Task 4-1）。3層アーキテクチャ図・IPC境界経路図（Mermaid）、各プロセスの責務、ディレクトリ構造、エントリーポイント、CLAUDE.md整合性確認を記載 |
