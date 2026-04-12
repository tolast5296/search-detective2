# データフローシーケンス図

> **親文書:** [technical_design.md](../technical_design.md) §5
> **ステータス:** Task 4-4 記入済み
> **関連仕様:** [state_management.md](state_management.md)（Zustand 3ストア構成）、[ipc_design.md](ipc_design.md)（IPCチャンネル定義）、[save_load.md](save_load.md)（セーブ/ロードスキーマ）、[game_design_spec.md §3.1-3.5](../game_design_spec.md#31-コアメカニクスj-platpat風検索)（コアメカニクス）

---

## 1. 概要

本文書は、ゲーム中の全主要操作についてデータフローをシーケンス図（Mermaid）で定義する。各図は renderer 内の状態変更を中心に記述し、IPC が発生する操作では preload・main プロセスまでの経路を示す。

### 1.1 アクター定義

以下の略称を全シーケンス図で共通使用する。

| 略称 | 正式名 | 説明 |
|------|-------|------|
| Player | プレイヤー | ユーザー操作 |
| UI | React コンポーネント | 画面表示・イベント発火 |
| gStore | gameStore | ゲーム進行状態（[state_management.md §4.1](state_management.md#41-gamestoreゲーム進行状態)） |
| sStore | searchStore | 検索状態（[state_management.md §4.2](state_management.md#42-searchstore検索状態)） |
| uStore | uiStore | UI 状態（[state_management.md §4.3](state_management.md#43-uistoreui状態)） |
| Logic | ゲームロジック | pure function（`src/renderer/logic/`） |
| Pre | preload | IPC 橋渡し（`window.api`） |
| Main | メインプロセス | ファイル I/O・IPC ハンドラー |

### 1.2 設計判断の前提

- **D-1:** 検索フィルタリングは renderer 側の pure function で処理する。IPC チャンネルは設けない（[ipc_design.md §4.1 設計判断 D-1](ipc_design.md#14-設計判断ログ) 参照）
- **D-3:** エピソードデータの読み込みは IPC 経由（ファイル I/O はメインプロセスの責務）

---

## 2. エピソード読み込み

エピソード開始時に、メインプロセスからエピソードデータ（レコード群・スクリプト・検索ヒント）を一括取得する。

```mermaid
sequenceDiagram
    participant Player
    participant UI
    participant sStore
    participant gStore
    participant Pre
    participant Main

    Player->>UI: エピソード選択
    UI->>Pre: window.api.episodeLoad(episodeNumber)
    Pre->>Main: ipcRenderer.invoke('episode:load', req)
    Main->>Main: エピソード JSON 読み込み
    Main-->>Pre: IPCResult<EpisodeData>
    Pre-->>UI: Promise 解決
    UI->>sStore: setRecords(episodeData.records)
    UI->>sStore: setSearchHints(episodeData.hints)
    UI->>gStore: setCurrentEpisode(episodeNumber)
    UI->>gStore: setEpisodeScript(episodeData.script)
    UI->>UI: ノベルパート開始 / 検索画面表示
```

---

## 3. 検索フロー

### 3.1 検索フォーム入力〜結果表示

プレイヤーが検索フォームに条件を入力し、結果が表示されるまでのフロー。検索フィルタリングは IPC を介さず renderer 内で完結する。

```mermaid
sequenceDiagram
    participant Player
    participant UI
    participant sStore
    participant Logic

    Player->>UI: 検索フィールド入力（出願人/キーワード/分類等）
    UI->>sStore: updateSearchForm(field, value)
    Player->>UI: 検索実行ボタン押下
    UI->>sStore: getState().records（全レコード取得）
    UI->>Logic: filterRecords(records, searchForm)
    Note right of Logic: pure function<br/>IPC不使用（D-1）
    Logic-->>UI: filteredResults
    UI->>sStore: setSearchResults(filteredResults)
    sStore-->>UI: 結果一覧を再レンダリング
    UI->>sStore: addSearchHistory(searchForm)
```

### 3.2 レコード詳細表示〜事実カード抽出

検索結果からレコード詳細を表示し、事実カードとして調査ボードにピン留めするフロー。

```mermaid
sequenceDiagram
    participant Player
    participant UI
    participant sStore
    participant gStore

    Player->>UI: 検索結果のレコードをクリック
    UI->>sStore: selectRecord(recordId)
    sStore-->>UI: レコード詳細を表示
    Player->>UI: 事実カード「ピン留め」ボタン押下
    UI->>gStore: addFactCard(factCard)
    Note right of gStore: factCard: {<br/>  id, recordId, type,<br/>  content, color, position<br/>}
    gStore-->>UI: 調査ボードにカード追加表示
```

---

## 4. 調査ボード操作

事実カードのドラッグ移動と接続線の作成。すべて renderer 内の gameStore 操作で完結する。

```mermaid
sequenceDiagram
    participant Player
    participant UI
    participant gStore

    rect rgb(240, 248, 255)
    Note over Player, gStore: カードドラッグ移動
    Player->>UI: カードをドラッグ
    UI->>gStore: updateFactCardPosition(cardId, {x, y})
    gStore-->>UI: カード位置を再レンダリング
    end

    rect rgb(255, 248, 240)
    Note over Player, gStore: 接続線作成
    Player->>UI: カードAからカードBへドラッグ
    UI->>gStore: addConnection({from, to, label?})
    gStore-->>UI: 接続線を描画
    end

    rect rgb(248, 255, 240)
    Note over Player, gStore: カード選択（照合/反論用）
    Player->>UI: カードを選択
    UI->>gStore: selectFactCards([cardId])
    gStore-->>UI: 選択状態をハイライト
    end
```

---

## 5. 仮説パネル操作

ストーリー進行で仮説カードが提示され、プレイヤーが事実カードをドロップして仮説を消去する。

```mermaid
sequenceDiagram
    participant Player
    participant UI
    participant gStore
    participant Logic
    participant uStore

    Note over UI: ストーリー進行で仮説カードが自動表示
    gStore-->>UI: hypothesisCards を表示

    Player->>UI: 事実カードを仮説カードへ D&D
    UI->>Logic: validateElimination(factCard, hypothesis)
    Note right of Logic: pure function<br/>証拠の適合性を判定

    alt 消去成功
        Logic-->>UI: { valid: true }
        UI->>gStore: eliminateHypothesis(hypothesisId, factCardId)
        gStore-->>UI: 仮説カードに赤✕表示 → 消去スタックへ移動
    else 消去失敗
        Logic-->>UI: { valid: false, reason }
        UI->>uStore: showFeedback('パテ太郎のヒント', reason)
        uStore-->>UI: フィードバック表示
    end

    Note over gStore: 残った仮説 = 真相
```

---

## 6. 照合ビュー

2つのレコード（または事実カード）を左右に並べ、フィールドごとに一致/不一致を判定する。

```mermaid
sequenceDiagram
    participant Player
    participant UI
    participant gStore
    participant Logic

    Player->>UI: 2つのカード/レコードを選択
    UI->>UI: 照合ビュー（SC-REASON-03）を起動
    UI->>UI: 左右にレコード詳細を表示

    loop 各比較行（請求項要素/指定商品/権利者等）
        Player->>UI: 判定マーク選択（○一致 / ✕不一致 / △不明）
        UI->>gStore: setCrossReferenceJudgment(rowId, mark)
    end

    Player->>UI: 照合完了ボタン押下
    UI->>Logic: evaluateCrossReference(judgments)
    Logic-->>UI: CrossReferenceResult
    UI->>gStore: addCrossReferenceResult(result)
    Note right of gStore: 結果カードとして<br/>調査ボードに追加可能
    gStore-->>UI: 照合結果サマリー表示
```

---

## 7. 反論フェーズ

クライマックスの証拠突きつけ。NPC の主張に矛盾を指摘し、証拠を提示する。

```mermaid
sequenceDiagram
    participant Player
    participant UI
    participant gStore
    participant Logic
    participant uStore

    Note over UI: NPC の主張テキストが表示される
    gStore-->>UI: rebuttalClaim をセグメント分割表示
    UI->>UI: 調査ボードの事実カードを証拠トレイに配置

    Player->>UI: 矛盾箇所（セグメント）を選択
    UI->>gStore: selectContradiction(segmentId)

    Player->>UI: 証拠カードを提示
    UI->>Logic: validateRebuttal(segmentId, evidenceCardIds)
    Note right of Logic: pure function<br/>矛盾と証拠の対応を判定

    alt 正解
        Logic-->>UI: { correct: true }
        UI->>gStore: resolveRebuttal(segmentId)
        UI->>UI: 粉砕テキストアニメーション
        UI->>gStore: advanceScript()
    else 不正解
        Logic-->>UI: { correct: false, hintLevel }
        UI->>gStore: incrementWrongAttempts()
        UI->>uStore: showHint(hintLevel)
        Note right of uStore: 3回ミスで選択肢絞り込み<br/>ゲームオーバーなし
        uStore-->>UI: ヒント表示
    end
```

---

## 8. フェーズ遷移

ゲームの3フェーズ構成に伴う状態変更とUI派生。gameStore のフェーズ変更が subscribeWithSelector 経由で uiStore に反映される。

```mermaid
sequenceDiagram
    participant UI
    participant gStore
    participant uStore
    participant Logic

    Note over UI, Logic: Phase 1: 指示された検索
    UI->>gStore: setPhase('PHASE_1_SEARCH')
    gStore->>uStore: deriveUIState(phase) via subscribe
    Note right of uStore: isSearchEnabled: true<br/>isPlayerControlActive: true<br/>boardMode: 'editable'

    Note over UI, Logic: Phase 2: 気づき（転換点）
    UI->>gStore: setPhase('PHASE_2_REALIZATION')
    gStore->>uStore: deriveUIState(phase) via subscribe
    Note right of uStore: ノイズ結果の強調表示開始

    Note over UI, Logic: Phase 2.5: 偽りの救済（選択）
    UI->>gStore: setPhase('PHASE_2_5_CHOICE')
    gStore-->>UI: 着替え選択UI表示

    alt TSUKUMOアバターを着る
        UI->>gStore: makeChoice('WEAR_AVATAR')
        UI->>gStore: setPhase('BAD_ENDING')
    else 拒否する
        UI->>gStore: makeChoice('REFUSE_AVATAR')
        UI->>gStore: setPhase('PHASE_3A_AUTONOMOUS')
    end

    Note over UI, Logic: Phase 3A: パテ太郎の自律行動
    gStore->>uStore: deriveUIState(phase) via subscribe
    Note right of uStore: isPlayerControlActive: false<br/>boardMode: 'readOnly'<br/>UI操作ガイド非表示
    gStore->>gStore: 自律行動シーケンス実行
    Note over gStore: ①請求項分解<br/>②必須構成要素特定<br/>③非侵害宣言
    gStore-->>UI: 調査ボード自動操作（カード配置・接続）

    Note over UI, Logic: Phase 3B: 最終検索（操作権回復）
    UI->>gStore: setPhase('PHASE_3B_FINAL_SEARCH')
    gStore->>uStore: deriveUIState(phase) via subscribe
    Note right of uStore: isPlayerControlActive: true<br/>boardMode: 'editable'<br/>新たな謎の提示
```

フェーズ列挙型とUI状態の派生ロジックの詳細は [state_management.md §4.1.1](state_management.md#411-フェーズ管理) を参照。

---

## 9. セーブ/ロード

### 9.1 セーブ

```mermaid
sequenceDiagram
    participant Player
    participant UI
    participant gStore
    participant sStore
    participant Pre
    participant Main

    Player->>UI: セーブ操作（メニュー / オートセーブトリガー）
    UI->>gStore: getState()
    UI->>sStore: getState()
    UI->>UI: SaveData 構築（gameState + searchState + meta）
    UI->>Pre: window.api.saveWrite({ slotId, data })
    Pre->>Main: ipcRenderer.invoke('save:write', req)
    Main->>Main: JSON シリアライズ → ファイル書き込み
    Main-->>Pre: IPCResult<void>
    Pre-->>UI: 保存完了
    UI->>UI: 保存完了通知を表示
```

### 9.2 ロード

```mermaid
sequenceDiagram
    participant Player
    participant UI
    participant gStore
    participant sStore
    participant uStore
    participant Pre
    participant Main

    Player->>UI: ロード操作（スロット選択）
    UI->>Pre: window.api.saveRead({ slotId })
    Pre->>Main: ipcRenderer.invoke('save:read', req)
    Main->>Main: ファイル読み込み → デシリアライズ
    Main->>Main: スキーマバージョン確認 → マイグレーション
    Main-->>Pre: IPCResult<SaveData>
    Pre-->>UI: SaveData 返却
    UI->>gStore: setState(saveData.gameState)
    UI->>sStore: setState(saveData.searchState)
    gStore->>uStore: deriveUIState(phase) via subscribe
    Note right of uStore: フェーズに応じた<br/>UI状態を自動復元
    UI->>UI: ゲーム画面を復元状態で再描画
```

セーブデータのスキーマ・スロット方針・マイグレーション戦略の詳細は [save_load.md](save_load.md) を参照。

---

## 変更履歴

| 日付 | 変更内容 |
|------|---------|
| 2026-04-12 | 初版作成（Task 4-4）。エピソード読み込み、検索フロー（フォーム入力〜結果表示・事実カード抽出）、調査ボード操作、仮説パネル消去、照合ビュー判定、反論フェーズ、フェーズ遷移、セーブ/ロードの8フローをMermaidシーケンス図で記載 |
