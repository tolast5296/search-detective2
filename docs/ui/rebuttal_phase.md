# 反論フェーズUI

> [ui_spec.md](../ui_spec.md) のサブ文書。
> 担当範囲: SC-REASON-06 反論フェーズ
> 対応タスク: 3-11（[design_roadmap.md](../design_roadmap.md#フェーズ-3-ui仕様書)）
> ステータス: 記入済み

## 関連仕様

- [game_design_spec.md セクション3.5.4](../game_design_spec.md#354-反論フェーズ--証拠突きつけ-mvp) — 反論フェーズ設計（正本）
- [game_design_spec.md セクション3.5.7](../game_design_spec.md#357-ヒント段階システムgraduated-hint-system-mvp-相棒モード固定--extended-3モード選択) — ヒント段階システム
- [design_system.md](design_system.md) — デザイントークン・共通コンポーネント
- [design_system.md §1.1](design_system.md#11-カラートークン) — 事実カードの色分け
- [design_system.md §6.4](design_system.md#64-調査ボード仮説パネルの演出) — アニメーション仕様
- [investigation_board.md §6.3](investigation_board.md#63-反論フェーズtask-3-11への供給) — 証拠供給インターフェース（調査ボード側定義）
- [phase_transitions.md](phase_transitions.md) — フェーズ別レイアウト変化
- [brand_concept.md §3.10](../brand_concept.md#310-インゲームフレーム構図スマートフォン枠のメタフレーム) — メタフレーム・視点ルール
- 各エピソード（[`docs/episodes/episode1-5.md`](../episodes/)）のクライマックス・反論シナリオ

**本書のスコープ**: NPC主張表示、矛盾箇所選択、証拠提示（単体/複合）、成功演出、誤答対応、ヒント段階システム連動。

**非担当範囲**: 事実カードの構造 → [investigation_board.md §2](investigation_board.md#2-事実カードfactcard)、仮説パネル操作 → [hypothesis_panel.md](hypothesis_panel.md)、おっふ演出の詳細 → [phase_transitions.md §2.3](phase_transitions.md#23-おっふ演出-o2)、ピン留め操作の送信元 → [search_screens.md §4.0.4](search_screens.md)。

## 1. NPC主張表示

### 1.1 反論フェーズの画面構成

反論フェーズは各エピソードのクライマックスで発動する。メインビューポート（60〜70%）がノベルパートから「反論モード」に切り替わり、調査ボード（30〜40%）は常設のまま維持される。反論モードの画面は上中下の3領域構造。

```
┌──────────────────────────────────────┬──────────────────────┐
│ メインビューポート（反論モード）       │ 調査ボード（30〜40%）│
│ ┌──────────────────────────────────┐ │                      │
│ │ NPC主張パネル（上部、約 40%）     │ │  FactCard × N        │
│ │                                  │ │  接続線              │
│ │ 「娘は計画的に商標を乗っ取った」 │ │                      │
│ │  ^^^^^^^^^^^^  ← クリッカブル     │ │                      │
│ └──────────────────────────────────┘ │                      │
│ ┌──────────────────────────────────┐ │                      │
│ │ 証拠トレイ（高さ 80px）           │ │                      │
│ │ [FactCard] [FactCard] [突きつけ]  │ │                      │
│ └──────────────────────────────────┘ │                      │
│ ┌──────────────────────────────────┐ │                      │
│ │ パテ太郎台詞エリア（高さ 120px）  │ │                      │
│ │ 「一つだけ筋が通らない点が…」     │ │                      │
│ └──────────────────────────────────┘ │                      │
└──────────────────────────────────────┴──────────────────────┘
```

| 要素 | 仕様 |
|------|------|
| 論理基準 | 1920×1080（[design_system.md §10.1](design_system.md#101-論理基準と対応解像度)） |
| NPC主張パネル高さ | メインビューポートの約 40%（約 390px） |
| 証拠トレイ高さ | 80px（反論フェーズ中のみ出現） |
| パテ太郎台詞エリア高さ | 最大 120px |
| z-index | `--z-base`（メインビューポート内インライン表示。モーダルではない） |

### 1.2 NPC主張テキスト

NPC主張パネルの上部にNPC名ラベル、その下に主張テキスト本文を表示する。

| 要素 | 仕様 |
|------|------|
| 背景 | `--color-bg-base-soft` |
| 境界 | `--border-hairline` |
| 角丸 | `--radius-card`（4px） |
| 内側パディング | `--space-5`（24px） |
| フォント（本文） | `--font-mincho` `--font-size-md`（18px） `--font-weight-regular` |
| 文字色 | `--color-ink-primary` |
| 行間 | `--line-height-base`（1.7） |
| NPC名ラベル | パネル上部。`--font-gothic` `--font-size-sm` `--color-ink-secondary`。例: 「九十九屋店主の主張」 |
| テキスト | エピソード別JSONから読み込み（`src/renderer/data/`） |

### 1.3 矛盾箇所のクリッカブル化

主張テキスト内の矛盾箇所を `<ClaimHighlight>` コンポーネントで囲む。1テキスト中に複数の矛盾候補が存在し得る（例: 第1話では「計画的に」「入院した隙に」「乗っ取った」等）。正答は1箇所。

| 状態 | 視覚表現 |
|------|---------|
| `default` | テキストに `--color-accent-ai` の細い下線（`1px dashed`） |
| `hover` | 下線が `2px solid` に変化 + 背景 `rgba(46, 80, 119, 0.08)` |
| `selected` | `--color-accent-ai` 背景 `rgba(46, 80, 119, 0.15)` + `2px solid` 下線 |
| `correct-selected` | `--color-accent-wakakusa` でハイライトフラッシュ（`--duration-fast`） |
| `wrong-selected` | `--color-accent-shu` でハイライトフラッシュ（`--duration-fast`）→ `default` に戻る |

**キーボード操作**: `Tab` で矛盾候補間をフォーカス移動、`Enter` で選択確定。`focus-visible` 時は `--color-accent-ai` 2px アウトライン。

### 1.4 反論フェーズのステートマシン

```mermaid
stateDiagram-v2
    [*] --> idle
    idle --> npc_assertion : ストーリートリガー
    npc_assertion --> claim_selection : テキスト送り完了
    claim_selection --> evidence_presentation : 矛盾箇所クリック
    evidence_presentation --> judging : 「突きつけ」ボタン
    judging --> success_animation : 正答
    judging --> wrong_feedback : 誤答
    wrong_feedback --> claim_selection : ヒント確認後
    success_animation --> cooperative_expansion : アニメーション完了
    cooperative_expansion --> ofu_trigger : テキスト送り完了
    ofu_trigger --> [*] : おっふ演出完了
```

| 状態 | 説明 | 入力 | 遷移先 |
|------|------|------|--------|
| `idle` | 反論フェーズ未開始 | ストーリートリガー | `npc-assertion` |
| `npc-assertion` | NPC主張テキスト表示中（テキスト送り） | テキスト送り完了 | `claim-selection` |
| `claim-selection` | 矛盾箇所のクリック待ち | 矛盾箇所クリック | `evidence-presentation` |
| `evidence-presentation` | 証拠トレイに証拠を配置して「突きつけ」を待つ | 「突きつけ」ボタン | `judging` |
| `judging` | 正誤判定中 | 正答 / 誤答 | `success-animation` / `wrong-feedback` |
| `wrong-feedback` | パテ太郎ヒント表示 | ヒント確認後 | `claim-selection`（やり直し） |
| `success-animation` | テキスト砕けアニメーション再生 | アニメ完了 | `cooperative-expansion` |
| `cooperative-expansion` | パテ太郎が論理展開（テキスト送り） | テキスト送り完了 | `ofu-trigger` |
| `ofu-trigger` | おっふ演出発火 | 演出完了 | `phase-end` |

**Reactコンポーネント**: `<RebuttalView>` が全体コンテナ。状態管理はカスタムフック `useRebuttalStateMachine` で実装。

### 1.5 第1〜4話 vs 第5話の区別

| 項目 | 第1〜4話 | 第5話 |
|------|---------|-------|
| 反論対象 | 各話のNPC（依頼人/被疑者） | フェーズ3Aでパテ太郎が自律的に解決 |
| タイミング | フェーズ2 → 反論 → おっふ → エンディング | 反論フェーズ相当をフェーズ3Aが自律実行 |
| 複合証拠モード | 第3話以降で使用 | — |
| 協働構造 | 全話共通 | 自律行動に組み込み |

**MVP境界**: MVPではテキスト証拠のみ。画像証拠の突きつけ（第4話意匠対比）は Extended スコープ。

## 2. 証拠提示

### 2.1 証拠トレイ（EvidenceSetTray）

[investigation_board.md §6.3](investigation_board.md#63-反論フェーズtask-3-11への供給) で定義された調査ボード側インターフェースの**受信側**仕様。

```
┌─ 証拠トレイ（高さ 80px）──────────────────────────────────────┐
│ ┌──────┐ ┌──────┐ ┌──────┐              ┌──────────────┐    │
│ │ Fact │ │ Fact │ │ Fact │   ...        │  突きつけ     │    │
│ │ Card │ │ Card │ │ Card │              │  Button      │    │
│ │ mini │ │ mini │ │ mini │              │  primary     │    │
│ └──────┘ └──────┘ └──────┘              └──────────────┘    │
│                                          [クリア] ghost      │
└──────────────────────────────────────────────────────────────┘
```

| 要素 | 仕様 |
|------|------|
| 位置 | メインビューポート内、NPC主張パネルとパテ太郎台詞エリアの間 |
| 背景 | `--color-bg-base` |
| 上端境界 | `--border-subtle` |
| 内側パディング | `--space-3`（12px） |
| 出現アニメーション | 下からスライドイン、`--duration-base`（240ms） / `--ease-decelerate` |
| 「突きつけ」ボタン | `Button primary`（[design_system.md §3.1](design_system.md#31-ボタン)）。トレイ右端に配置。カード 0 枚時は `disabled` |
| 「クリア」ボタン | `Button ghost`。「突きつけ」の下に配置。トレイ内の全カードを除去 |

### 2.2 FactCardMini（証拠カードの縮小表示）

調査ボードの FactCard をトレイ上で縮小表示する `<FactCardMini>` コンポーネント。

| 要素 | 仕様 |
|------|------|
| 幅 | 80px |
| 高さ | 60px |
| 色帯 | 上辺 3px（通常 FactCard の 5px から縮小。色分類は同一） |
| カテゴリラベル | `--font-gothic` `--font-size-xs`（12px） |
| 値テキスト | 1行のみ、超過は `...` 省略 |
| 出典リンク | 非表示（スペース不足） |
| 削除ボタン | カード右上に `×` IconButton（16px 四方）。ホバーで出現 |
| 背景 | `--color-bg-base-soft` |
| 境界 | `--border-hairline` |
| 角丸 | `--radius-card`（4px） |
| カード間隔 | `--space-2`（8px） |

### 2.3 証拠のドラッグ&ドロップ

[investigation_board.md §6.3](investigation_board.md#63-反論フェーズtask-3-11への供給) の定義を受信側として補完する。

| 操作 | 動作 |
|------|------|
| ドラッグ | 調査ボードの FactCard をドラッグ → 証拠トレイにドロップ |
| ドロップターゲット表示 | トレイ全体の境界が `--color-accent-ai` `2px solid` に変化 |
| ドロップ成功 | FactCardMini がトレイに出現。`scale(0.8)→scale(1.0)` + 不透明度 `0→1`、`--duration-fast` / `--ease-decelerate` |
| カードの残存 | 調査ボード上の FactCard は**残る**（コピー、移動ではない） |
| 重複ドロップ | 同一 FactCard の再ドロップは受け付けない。トレイ上の該当カードを `--color-accent-ai` でハイライトフラッシュ |

**キーボード代替**: 調査ボードで FactCard にフォーカス → `Space` で選択 → `Enter` で証拠トレイに追加。

### 2.4 単体モード vs 複合証拠モード

| 項目 | 単体モード（第1〜2話） | 複合証拠モード（第3話〜） |
|------|---------------------|--------------------------|
| トレイ容量 | 1 枚 | 最大 4 枚 |
| 操作 | 1 枚ドロップ → 「突きつけ」 | 複数枚を順次ドロップ → 「突きつけ」で一括提示 |
| 判定 | 単一証拠で正誤判定 | 証拠セット全体で正誤判定（組み合わせが重要） |
| 導入 | MVPスコープ | MVPスコープ（[game_design_spec.md §3.5.4](../game_design_spec.md#354-反論フェーズ--証拠突きつけ-mvp) `[MVP]` に含む） |

### 2.5 「提示」ボタン（ドラッグ代替）

調査ボードのフッターツールバーに、反論フェーズ中のみ表示される追加ボタン。

| 要素 | 仕様 |
|------|------|
| ラベル | 「提示」 |
| スタイル | `Button secondary` |
| 活性条件 | FactCard が 1 枚以上選択されている場合のみ活性 |
| 動作 | 選択中の FactCard を証拠トレイに追加（FactCardMini として出現） |
| 表示条件 | 反論フェーズ（`rebuttal-phase`）が活性の場合のみ。通常時は非表示 |

## 3. 成功演出

### 3.1 テキスト砕けアニメーション

正答判定時に NPC 主張テキストが「砕ける」演出。[brand_concept.md](../brand_concept.md) のトーン（静謐・ドライな知性）を維持し、過剰な演出を避ける。

| ステップ | 演出 | duration | easing |
|---------|------|----------|--------|
| 1 | 矛盾箇所が `--color-accent-wakakusa` でハイライト | `--duration-fast`（160ms） | `--ease-decelerate` |
| 2 | 矛盾箇所のテキストを個別文字に分解（各文字が独立 `<span>` 化） | 即時（DOM 操作） | — |
| 3 | 各文字が下方向にランダムな角度で落下 + 不透明度 `1→0` | `--duration-slow`（400ms） | `--ease-accelerate` |
| 4 | 周囲のテキストがゆっくりフェードアウト | `--duration-deliberate`（800ms） | `--ease-standard` |

**ステップ3の詳細**: 各文字に `transform: translate(${randomX}px, ${randomY}px) rotate(${randomDeg}deg)` + `opacity: 0` を適用。落下距離は 50〜150px（ランダム）、回転角度は -45度〜45度（2D回転のみ）。`translate()` の終了値は整数 px にスナップ。

**禁止事項**: パーティクル効果、レンズフレア、光沢反射、3D回転（`rotateX`/`rotateY`）は使用しない（[design_system.md §6.6](design_system.md#66-禁止事項) 準拠）。

### 3.2 温かい発光（真相確認演出）

反論成功後、パテ太郎が真相を述べる場面での発光演出。

| 要素 | 仕様 |
|------|------|
| 対象 | NPC主張パネル全体 |
| 演出 | 背景色を `--color-bg-base-soft` → `rgba(122, 158, 84, 0.08)`（若草の極淡い背景）にクロスフェード |
| duration | `--duration-deliberate`（800ms） |
| easing | `--ease-standard` |
| 注意 | グラデーションは使用禁止（[design_system.md §6.6](design_system.md#66-禁止事項)）。単色のクロスフェードのみ |

### 3.3 協働構造の演出

[game_design_spec.md §3.5.4](../game_design_spec.md#354-反論フェーズ--証拠突きつけ-mvp)「プレイヤーが突破口を開く → パテ太郎が論理を展開する → おっふ演出」の UI 表現。

| フェーズ | 主体 | 画面表現 |
|---------|------|---------|
| 突破口 | プレイヤー | 矛盾箇所選択 + 証拠提示 → テキスト砕けアニメーション |
| 論理展開 | パテ太郎 | パテ太郎台詞エリアにテキスト送りで推理展開 |
| おっふ | 自動 | [phase_transitions.md §2.3](phase_transitions.md#23-おっふ演出-o2) で定義された O1/O2 演出を発火 |

**パテ太郎台詞エリアの仕様**:

| 要素 | 仕様 |
|------|------|
| 位置 | メインビューポート最下部 |
| 高さ | 最大 120px |
| 背景 | `--color-ink-primary` |
| 文字色 | `--color-bg-base` |
| フォント | `--font-mincho` `--font-size-base`（16px） `--font-weight-regular` |
| テキスト送り | 40文字/秒（[design_system.md §8.6](design_system.md#86-テキスト送りノベルパート) 準拠） |
| パディング | `--space-4`（16px） |
| 出現アニメーション | 下からスライドイン、`--duration-base`（240ms） / `--ease-decelerate` |

## 4. 誤答対応

### 4.1 誤答判定フロー

ゲームオーバーはない（[game_design_spec.md §3.5.4](../game_design_spec.md#354-反論フェーズ--証拠突きつけ-mvp)）。誤答回数を内部カウントし、段階的にヒントを強化する。

| 誤答回数 | フィードバック | 視覚演出 |
|---------|-------------|---------|
| 1回目 | パテ太郎が曖昧なヒント（方向性のみ） | 選択した矛盾箇所が `--color-accent-shu` で一瞬ハイライト（`--duration-fast`）→ `default` に戻る |
| 2回目 | パテ太郎がより具体的なヒント | 上記 + ヒントテキストのキーワードに `--color-accent-ai` 下線 |
| 3回目 | ハイライト絞り込み: 正答以外の矛盾候補が `disabled`（不透明度 40%） | 選択可能な箇所が 1〜2 箇所に絞られる |
| 4回目以降 | 正答箇所のみ残存（事実上の自動正答） | 正答箇所が `--color-accent-ai` で常時ハイライト |

### 4.2 パテ太郎ヒントの表示

| 要素 | 仕様 |
|------|------|
| 表示場所 | パテ太郎台詞エリア（§3.3 で定義） |
| アニメーション | フェードイン `--duration-base`（240ms） / `--ease-decelerate` |
| テキスト | エピソード別 JSON から読み込み（`src/renderer/data/`） |
| アイコン | パテ太郎アイコン（SVG 24px）をテキスト左に配置 |

### 4.3 誤答時の証拠トレイ

誤った証拠を提示した場合、トレイ上のカードにフィードバックを表示する。

| ステップ | 演出 | duration |
|---------|------|----------|
| 1 | 証拠トレイ内のカードに `--color-accent-shu` のアウトライン（2px）が出現 | `--duration-fast`（160ms） |
| 2 | カードがトレイから自動除去（フェードアウト） | `--duration-fast`（160ms） / `--ease-accelerate` |

- 調査ボード上の元カードはそのまま残る（再度ドラッグ可能）
- 誤答カウントは §4.1 の矛盾箇所選択の誤答と**独立して**カウントしない。矛盾箇所が正しく選択された状態での証拠誤りのみ、§4.1 の誤答カウントに加算される

## 5. ヒント段階システム連動

### 5.1 モード別挙動差（反論フェーズ内）

[game_design_spec.md §3.5.7](../game_design_spec.md#357-ヒント段階システムgraduated-hint-system-mvp-相棒モード固定--extended-3モード選択) で定義された3モードの、反論フェーズ内での具体的挙動差。

| 挙動 | 自力捜査 | 相棒（MVP固定） | 指導 |
|------|---------|---------------|------|
| 無操作タイマー | なし | 60秒で独り言ヒント | 15秒で提案 |
| 誤答ヒント開始 | 手動要求のみ | 2回目から具体化 | 1回目から具体化 |
| ハイライト絞り込み | 3回誤答 | 3回誤答 | 1回誤答 |
| 正答箇所の直接表示 | なし（絞り込みまで） | 4回誤答 | 2回誤答 |
| 探偵ランク効果 | 「名探偵」バッジ | 標準 | 「指導あり」表記 |

### 5.2 MVPスコープ vs Extended

| 項目 | MVP | Extended |
|------|-----|---------|
| ヒントモード | 「相棒」固定 | 3モード選択UI |
| モード切替UI | なし | 設定画面から変更可能 |
| 独り言トリガー | 60秒固定 | 30〜60秒（モード依存） |

## 6. エピソード対応テーブル

各話の反論フェーズにおける構成概要。詳細は各エピソードファイル（[`docs/episodes/`](../episodes/)）を参照。

| エピソード | 反論対象 | 矛盾候補数 | 証拠モード | 反論パターン |
|-----------|---------|-----------|-----------|------------|
| 第1話（商標） | 九十九屋店主（父の代弁者） | 3〜4箇所 | 単体 | 一点突破（「2ヶ月空白」） |
| 第2話（特許基礎） | 依頼人（自己否定） | 3箇所 | 単体 | 段階消去（A→B→C） |
| 第3話（特許応用） | 所長 | 4〜5箇所 | 複合証拠 | 複数証拠の組み合わせ |
| 第4話（意匠） | TBD（未決定事項#31） | TBD | 単体/複合 | TBD |
| 第5話 | — | — | — | フェーズ3A が自律実行 |

## 7. 解像度対応チェックリスト

[design_system.md §10.5](design_system.md#105-デザイン時チェックリスト) のチェックリストを本書の全要素について確認済み。

- [x] 全座標・サイズが整数 px（NPC主張パネル高さ 390px、証拠トレイ 80px、FactCardMini 80×60px、台詞エリア 120px）
- [x] `vw` / `vh` 未使用。メインビューポート幅は親コンテナ相対 `%` 指定
- [x] アイコン（パテ太郎 24px、× 16px 等）は全て SVG
- [x] テキスト砕けアニメーションの `translate()` 値は整数 px にスナップ
- [x] 境界線は `--border-hairline` / `--border-subtle`（1px 整数）
- [x] FactCardMini のサムネイル（Extended: 第4話画像証拠）は `@1x` / `@2x` バリアント

## 8. a11y 補足

[design_system.md §5.6](design_system.md#56-a11y-最低限ルール) の全画面共通ルールに加え、反論フェーズでは以下を守る。

- NPC主張パネルは `role="document"` + `aria-label="NPC主張: {NPC名}"`
- 矛盾候補は `role="button"` + `aria-label="{テキスト抜粋}"` + `aria-pressed` で選択状態伝達
- 証拠トレイは `role="list"`、各 FactCardMini は `role="listitem"` + `aria-label="{カテゴリ}: {値先頭20文字}"`
- 「突きつけ」「クリア」ボタンは `aria-disabled` で無効状態を伝達
- パテ太郎台詞エリアは `aria-live="polite"` でスクリーンリーダーにテキスト更新を通知
- 誤答時のハイライト絞り込み（§4.1 3回目）は `aria-disabled="true"` で非選択候補を伝達
- フォーカス順序: NPC主張パネル → 矛盾候補群 → 証拠トレイ → 「突きつけ」ボタン → パテ太郎台詞エリア

## 9. Reactコンポーネント一覧

| コンポーネント | 責務 | 配置想定 |
|---------------|------|---------|
| `RebuttalView` | 反論フェーズ全体のコンテナ。ステートマシン管理 | `src/renderer/components/rebuttal/` |
| `NpcAssertionPanel` | NPC主張テキスト表示 + `ClaimHighlight` 配置 | 同上 |
| `ClaimHighlight` | 矛盾箇所のインタラクティブスパン | 同上 |
| `EvidenceSetTray` | 証拠トレイ。FactCardMini の配列管理 | 同上 |
| `FactCardMini` | FactCard の縮小表示 | `src/renderer/components/common/` |
| `RebuttalDialogue` | パテ太郎台詞エリア | `src/renderer/components/rebuttal/` |
| `TextShatterAnimation` | テキスト砕けアニメーション制御 | 同上 |

## 変更履歴

| 日付 | 変更内容 |
|------|---------|
| 2026-04-11 | 初版（スタブ）作成。ui_spec.md 分割に伴う新設 |
| 2026-04-12 | 初版記入。§1 NPC主張表示〜§9 Reactコンポーネント一覧までを実装レベル（ワイヤーフレーム相当）で記入。`game_design_spec.md §3.5.4`（反論フェーズ正本）、`game_design_spec.md §3.5.7`（ヒント段階）、`design_system.md`（デザイントークン・共通コンポーネント・アニメーション）、`investigation_board.md §6.3`（証拠供給インターフェース）、`phase_transitions.md`（フェーズ別状態変化）、`brand_concept.md`（ビジュアルトーン）を上流正本として参照。ステータスを「スタブ」→「記入済み」に更新 |
