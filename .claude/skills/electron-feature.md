# Electron機能追加ガイド

新機能の実装時にプロセス境界を正しく設計する手順。

## 判断フロー

1. 機能がファイルI/O、OS API、外部プロセス起動を必要とするか判断する
2. **必要な場合（メインプロセス経由）**:
   - `src/preload/channels.ts` にIPCチャンネル名を定義する
   - `src/main/ipc/` にハンドラを実装する
   - `src/preload/api.ts` にcontextBridge経由のAPI関数を追加する
   - `src/renderer/` から `window.api.xxx()` として呼び出す
3. **不要な場合（Renderer完結）**:
   - `src/renderer/` 内で完結させる

## チェックリスト

- rendererコードに `require`, `fs`, `path`, `child_process` 等のNode.js APIが含まれていないこと
- preloadスクリプトで公開するAPIは必要最小限であること（全機能を公開しない）
- IPCチャンネル名は `src/preload/channels.ts` に一元管理されていること
- `contextIsolation: true` と `nodeIntegration: false` が維持されていること
