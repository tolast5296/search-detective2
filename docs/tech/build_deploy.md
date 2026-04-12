# ビルド・デプロイ設計

> **親文書:** [technical_design.md](../technical_design.md) §7
> **ステータス:** Task 4-6 記入済み
> **関連仕様:** [architecture.md](architecture.md)（ディレクトリ構造）、[CLAUDE.md](../../CLAUDE.md)「技術スタック」「開発コマンド」

---

## 1. 技術スタック

| カテゴリ | 技術 | 備考 |
|---------|------|------|
| ランタイム | Electron | デスクトップアプリ基盤 |
| UI フレームワーク | React | 関数コンポーネント + hooks |
| 言語 | TypeScript（ESM） | strict モード |
| パッケージマネージャ | pnpm | ワークスペース不使用（単一パッケージ） |
| ビルドツール | electron-vite | Electron 向け Vite ラッパー |
| 状態管理 | Zustand v5.x | [state_management.md](state_management.md) 参照 |
| テスト | Vitest | pure function の単体テスト |
| リント | ESLint + Prettier | コードスタイル統一 |

---

## 2. electron-vite 設定方針

### 2.1 3ビルド分離

electron-vite は Electron の3プロセスそれぞれに独立したビルドパイプラインを提供する。`electron.vite.config.ts` で以下の3エントリーを設定する。

| ビルドターゲット | エントリーポイント | 出力先 | モジュール形式 |
|----------------|------------------|-------|-------------|
| main | `src/main/index.ts` | `out/main/` | ESM |
| preload | `src/preload/index.ts` | `out/preload/` | ESM |
| renderer | `src/renderer/index.html` | `out/renderer/` | ESM |

```typescript
// electron.vite.config.ts（概要）
import { defineConfig, externalizeDepsPlugin } from 'electron-vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin()],
    resolve: {
      alias: {
        '@main': resolve('src/main'),
        '@common': resolve('src/common')
      }
    }
  },
  preload: {
    plugins: [externalizeDepsPlugin()],
    resolve: {
      alias: {
        '@preload': resolve('src/preload'),
        '@common': resolve('src/common')
      }
    }
  },
  renderer: {
    plugins: [react()],
    resolve: {
      alias: {
        '@renderer': resolve('src/renderer'),
        '@common': resolve('src/common')
      }
    }
  }
})
```

### 2.2 パスエイリアス

| エイリアス | 対象ディレクトリ | 使用可能なプロセス |
|-----------|----------------|-----------------|
| `@main/` | `src/main/` | main |
| `@renderer/` | `src/renderer/` | renderer |
| `@preload/` | `src/preload/` | preload |
| `@common/` | `src/common/` | main, renderer, preload |

TypeScript の `paths` 設定（`tsconfig.json`）と electron-vite の `resolve.alias` を一致させる。

```jsonc
// tsconfig.json（paths 抜粋）
{
  "compilerOptions": {
    "paths": {
      "@main/*": ["src/main/*"],
      "@renderer/*": ["src/renderer/*"],
      "@preload/*": ["src/preload/*"],
      "@common/*": ["src/common/*"]
    }
  }
}
```

### 2.3 環境変数

| 変数名 | 用途 | dev | prod |
|-------|------|-----|------|
| `MODE` | 実行環境識別 | `'development'` | `'production'` |
| `MAIN_VITE_*` | main プロセス用 | Vite 自動注入 | Vite 自動注入 |
| `RENDERER_VITE_*` | renderer 用 | Vite 自動注入 | Vite 自動注入 |

renderer では `import.meta.env.MODE` で環境を判別する。秘匿情報（API キー等）は本プロジェクトでは使用しない（オフライン完結型ゲーム）。

---

## 3. 開発環境（dev）

### 3.1 起動コマンド

```bash
pnpm dev
```

electron-vite が以下を同時に起動する:
1. **renderer**: Vite dev server（HMR 有効）
2. **main / preload**: ファイル変更検知 → 自動リビルド → Electron 再起動

### 3.2 HMR（Hot Module Replacement）

renderer プロセスでは React Fast Refresh が有効。コンポーネントの状態を保持したまま差分更新される。main / preload の変更時は Electron プロセス全体が再起動する。

### 3.3 DevTools

開発環境では `BrowserWindow` の DevTools を自動で開く。React DevTools 拡張を `electron-devtools-installer` で事前インストールする。

```typescript
// src/main/index.ts（dev 時のみ）
if (process.env.MODE === 'development') {
  mainWindow.webContents.openDevTools()
}
```

---

## 4. プロダクションビルド（prod）

### 4.1 ビルドコマンド

```bash
pnpm build
```

electron-vite が3プロセスを並列ビルドし、`out/` ディレクトリに出力する。

```
out/
├── main/index.js        # main バンドル
├── preload/index.js     # preload バンドル
└── renderer/            # renderer 静的ファイル
    ├── index.html
    └── assets/
```

### 4.2 バンドル最適化

| 最適化 | 対象 | 手法 |
|-------|------|------|
| Tree-shaking | renderer | Vite デフォルト（Rollup） |
| コード分割 | renderer | 動的 `import()` でエピソードデータを遅延読み込み |
| 外部モジュール除外 | main / preload | `externalizeDepsPlugin()` で Node.js モジュールをバンドルから除外 |
| Minification | renderer | esbuild（Vite デフォルト） |

---

## 5. Steam パッケージング

### 5.1 パッケージング方針

electron-builder を使用してプラットフォーム別の配布パッケージを作成する。

```jsonc
// package.json（build 設定抜粋）
{
  "build": {
    "appId": "com.searchdetective.patetaro",
    "productName": "検索探偵パテ太郎",
    "directories": {
      "output": "release"
    },
    "files": ["out/**/*"],
    "win": { "target": ["nsis"] },
    "mac": { "target": ["dmg"] },
    "linux": { "target": ["AppImage"] }
  }
}
```

### 5.2 プラットフォーム別ビルド

| プラットフォーム | 形式 | ビルドコマンド |
|----------------|------|-------------|
| Windows | NSIS インストーラー | `pnpm build && electron-builder --win` |
| macOS | DMG | `pnpm build && electron-builder --mac` |
| Linux | AppImage | `pnpm build && electron-builder --linux` |

### 5.3 Steamworks SDK 連携ポイント

Steam 配布時は `steamworks.js`（Steamworks SDK の Node.js バインディング）を使用する。

| 連携項目 | 実装箇所 | 備考 |
|---------|---------|------|
| Steam 初期化 | `src/main/index.ts` | `app.ready` 後に `steamworks.init()` |
| 実績（Achievement） | `src/main/steam/` | エピソードクリア・S ランク達成時にアンロック |
| クラウドセーブ | `src/main/save/` | Steam Cloud API でセーブファイルを同期（[save_load.md §4](save_load.md#4-バージョニングマイグレーション) 参照） |

> **注記:** Steamworks 連携は Extended スコープ（[design_roadmap.md](../design_roadmap.md)「実装スコープ方針」参照）。MVP では Steam なしのスタンドアロン配布を優先する。

---

## 6. テスト・リント

### 6.1 テスト

```bash
pnpm test
```

Vitest を使用してゲームロジック（`src/renderer/logic/` 配下の pure function）を単体テストする。

| テスト対象 | ディレクトリ | 例 |
|-----------|------------|---|
| 検索フィルタリング | `src/renderer/logic/` | `search-filter.test.ts` |
| 仮説判定 | `src/renderer/logic/` | `hypothesis.test.ts` |
| 照合判定 | `src/renderer/logic/` | `cross-reference.test.ts` |
| セーブデータマイグレーション | `src/main/save/migrations/` | `migrations.test.ts` |

E2E テストは `e2e/` ディレクトリに配置する（Extended スコープ）。

### 6.2 リント

```bash
pnpm lint
```

ESLint + Prettier でコードスタイルを統一する。`eslint.config.js` に electron-vite 推奨ルールセットを使用する。

---

## 7. CLAUDE.md 整合性確認

| CLAUDE.md 制約 | 本設計での対応 |
|---------------|-------------|
| Electron + React + TypeScript（ESM） | §1 技術スタック ✓ |
| パッケージマネージャ: pnpm | §1 技術スタック ✓ |
| ビルド: electron-vite | §2 electron-vite 設定方針 ✓ |
| `pnpm dev` — 開発サーバー起動 | §3 開発環境 ✓ |
| `pnpm build` — プロダクションビルド | §4 プロダクションビルド ✓ |
| `pnpm test` — テスト実行 | §6.1 テスト ✓ |
| `pnpm lint` — リント実行 | §6.2 リント ✓ |
| パスエイリアス `@main/` `@renderer/` `@preload/` `@common/` | §2.2 パスエイリアス ✓ |
| ゲームロジックは pure function として単体テスト可能に | §6.1 テスト対象 ✓ |
| E2E テストは `e2e/` に配置 | §6.1 テスト ✓ |

---

## 変更履歴

| 日付 | 変更内容 |
|------|---------|
| 2026-04-12 | 初版作成（Task 4-6）。技術スタック、electron-vite 設定方針（3ビルド分離・パスエイリアス）、開発/プロダクションビルド手順、Steam パッケージング方針、テスト・リント設定、CLAUDE.md 整合性確認を記載 |
