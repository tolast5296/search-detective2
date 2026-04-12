# アセット管理表

> **ステータス: 完成** — 全アセットの ID・仕様・用途を定義済み。
> 関連仕様: [game_design_spec.md セクション4](game_design_spec.md#4-ストーリー構造)（ストーリー・キャラクター）、[episodes/](episodes/) 配下（エピソード別アセット要件）

## 1. キャラクター画像

| ID | 名称 | 説明 | ステータス |
|----|------|------|-----------|
| CH-01 | パテ太郎（通常） | 2〜3頭身デフォルメ、探偵服 | 未着手 |
| CH-02 | パテ太郎（ドヤ顔） | 検索成功時のリアクション | 未着手 |
| CH-03 | TSUKUMOアバター | 「着替えろ」選択時の外見 | 未着手 |

## 2. UI素材

> 全アイコンはカスタム SVG。既存ライブラリ不使用（[design_system.md §7.1](ui/design_system.md#71-アイコンセット)）。
> 共通仕様: ストローク幅 1.5px、サイズ段階 16/20/24/32px、色 `currentColor`。

| ID | 名称 | 説明 | ステータス |
|----|------|------|-----------|
| UI-01 | 検索アイコン（ルーペ） | 本作の中心記号。ヘッダー・検索ボタン。[brand_concept.md §3.7](brand_concept.md#37-キービジュアル構図確定) 参照 | 未着手 |
| UI-02 | ピン留めアイコン | 事実カード抽出アクション | 未着手 |
| UI-03 | 展開/折りたたみアイコン | レコード詳細・調査ボード開閉 | 未着手 |
| UI-04 | タブアイコン（4種セット） | 書誌事項/クレーム/明細書/経過情報 | 未着手 |
| UI-05 | 閉じるアイコン（×） | モーダル・タグ削除 | 未着手 |
| UI-06 | 警告・エラーアイコン | `--color-accent-shu` で着色 | 未着手 |
| UI-07 | 成功アイコン | `--color-accent-wakakusa` で着色 | 未着手 |
| UI-08 | 情報アイコン | `--color-accent-ai` で着色 | 未着手 |
| UI-09 | マイクONアイコン | フェーズ1覗き込み表現（[phase_transitions.md §1](ui/phase_transitions.md#1-フェーズ1指示型検索)） | 未着手 |
| UI-10 | 法域アイコン（3種セット） | 商標/特許/意匠。レコード種別表示 | 未着手 |
| UI-11 | 判定アイコン（3種セット） | ○/×/△。照合ビュー `JudgmentIcon` 用 | 未着手 |
| UI-12 | 星アイコン（2種セット） | ★/☆。調査レポート `AxisEvaluation` 用。24px | 未着手 |
| UI-13 | 朱印マーク | Sランク演出・タイトル画面。64×64px、`--color-accent-shu`。[investigation_report.md §3.3](ui/investigation_report.md#33-sランク隠し演出-extended) 参照 | 未着手 |
| UI-14 | 名探偵バッジ | Sランク自力達成。40px径。[investigation_report.md §5.2](ui/investigation_report.md#52-名探偵バ��ジの仕様) 参照 | 未着手 |
| UI-15 | ▼ テキスト送りアイコン | ノベルパート `DialogueBox` テキスト送り表示 | 未着手 |
| UI-16 | 九十九屋ロゴ | `Header` > `Logo`。[design_system.md §9](ui/design_system.md#9-j-platpat風uiとブランドの整合規則) 参照 | 未着手 |
| UI-17 | 整列/自動配置アイコン（2種セット） | 調査ボード `ToolBar` | 未着手 |
| UI-18 | ソート切替アイコン | `ResultList` ソートトグル | 未着手 |
| UI-19 | 履歴アイコン | `HistoryPanel` 開閉 | 未着手 |
| UI-20 | 設定/セーブ/ロードアイコン（3種セット） | `SystemMenu` | 未着手 |
| UI-21 | おっふフラッシュ演出素材 | `OffuTransition` O1〜O3 段階。SVGオーバーレイ。[design_system.md §6.3](ui/design_system.md#63-おっふ演出段階化) 参照 | 未着手 |
| UI-22 | カード分類アイコン（7色セット） | `FactCard` 7分類（日付/人物/分類/請求/状態/引用/関係）。[design_system.md §1.1](ui/design_system.md#事実カードの色分けgame_design_specmd-351) 参照 | 未着手 |

## 3. 背景画像

> 共通仕様: 1920×1080px（論理基準）、PNG。アートディレクション: 装丁美学（生成り背景+墨主線+和色アクセント）。[brand_concept.md §3.1](brand_concept.md#31-全体トーン) 参照。
> フェーズ遷移の色調変化（ラベンダー微滲み・生成りホワイトアウト）は `ColorToneFilter` コンポーネントの CSS 制御で実現し、別途画像アセットは不要。

| ID | 名称 | 説明 | ステータス |
|----|------|------|-----------|
| BG-01 | タイトル画面 | `TitleScreen` 背景。装丁帯+明朝縦書きと調和する生成り地 | 未着手 |
| BG-02 | 九十九屋（和菓子屋）店内 | 第1話。ショーケース+作業場。[episode1.md](episodes/episode1.md) 参照 | 未着手 |
| BG-03 | 商店街の漢方薬局 | 第2話。生薬の棚。[episode2.md](episodes/episode2.md) 参照 | 未着手 |
| BG-04 | パソコン教室兼IT相談所 | 第3話。[episode3.md](episodes/episode3.md) 参照 | 未着手 |
| BG-05 | 商店街（外観・ショーウィンドウ） | 第4話。[episode4.md](episodes/episode4.md) 参照 | 未着手 |
| BG-06 | 商店街振興組合事務所 | 第5話。会長の事務所。[episode5.md](episodes/episode5.md) 参照 | 未着手 |
| BG-07 | エンディング背景（真エンド） | 朝の生成り（`#F8F4EC`）。[phase_transitions.md §6.3](ui/phase_transitions.md#63-エンディング遷移) 参照 | 未着手 |
| BG-08 | エンディング背景（偽エンド） | 夕方の翳り。[phase_transitions.md §3.3](ui/phase_transitions.md#33-偽エンド遷移) 参照 | 未着手 |

## 4. エンディング一枚絵

| ID | 名称 | 説明 | ステータス |
|----|------|------|-----------|
| END-01 | 着替えるエンド | びくびくしながら過ごすパテ太郎 | 未着手 |
| END-02 | 真エンド | 未定 | 未着手 |

## 5. BGM

> BGM変化は視覚遷移の開始時にフェードクロスを開始する（[phase_transitions.md §7.4](ui/phase_transitions.md#74-サウンド同期) 準拠）。形式・ループ仕様は実装時に確定する。

| ID | 名称 | 使用場面 | ステータス |
|----|------|---------|-----------|
| BGM-01 | タイトル画面BGM | `TitleScreen`。静謐、装丁美学に合致する温度 | 未着手 |
| BGM-02 | 通常探索BGM | フェーズ1〜2 検索パート。静かな集中、温かみ | 未着手 |
| BGM-03 | 緊迫BGM | エピソード内クライマックス直前。テンション上昇 | 未着手 |
| BGM-04 | ノベルパートBGM | ノベルオーバーレイ表示中。依頼人との対話場面 | 未着手 |
| BGM-05 | フェーズ2.5不穏BGM | 正体発覚〜着替え選択。低音、ラベンダー色調と同期。[phase_transitions.md §3.1](ui/phase_transitions.md#31-フェーズ2からの遷移演出) 参照 | 未着手 |
| BGM-06 | フェーズ3A自律行動BGM | 操作権喪失〜自律行動3ステップ。孤立、緊張 | 未着手 |
| BGM-07 | フェーズ3B最終調査BGM | 操作権復帰〜救済条件充足。再出発、決意 | 未着手 |
| BGM-08 | 着替えるエンドBGM | END-01 表示時。黄昏、ビタースウィート | 未着手 |
| BGM-09 | 真エンドBGM | END-02 表示時。朝の光、希望 | 未着手 |

## 6. SE（効果音）

> おっふ演出のボイスは視覚効果と同時開始（[phase_transitions.md §7.4](ui/phase_transitions.md#74-サウンド同期) 準拠）。形式は Ogg Vorbis/WAV を想定、実装時に確定する。

| ID | 名称 | トリガー | ステータス |
|----|------|---------|-----------|
| SE-01 | 検索実行音 | `SearchForm` 送信時 | 未着手 |
| SE-02 | 検索結果表示音 | `ResultList` 表示開始 | 未着手 |
| SE-03 | レコード展開音 | `RecordDetail` 展開 | 未着手 |
| SE-04 | ピン留め音 | `RecordContent` ピン留めボタン押下 | 未着手 |
| SE-05 | 事実���ード配置音 | `BoardCanvas` へのカード追加 | 未着手 |
| SE-06 | 仮説消去音 | `EliminationOverlay` 赤×表示 | 未着手 |
| SE-07 | 照合判定音 | `JudgmentIcon` ○/×/△ 確定 | 未着手 |
| SE-08 | 反論成功音 | `SuccessAnimation` テキスト砕け+温かい発光 | 未着手 |
| SE-09 | おっふO1音 | `OffuTransition` stage O1。ボイス+歪み | 未着手 |
| SE-10 | おっふO2音 | `OffuTransition` stage O2。O1+パルス | 未着手 |
| SE-11 | おっふO3音 | `OffuTransition` stage O3。O1+O2+中央フラッシュ | 未着手 |
| SE-12 | テキスト送り音 | `DialogueBox` テキスト進行 | 未着手 |
| SE-13 | 選択肢決定音 | `ChoiceOverlay` 選択確定 | 未着手 |
| SE-14 | 覗き込み検知音 | `PeekingEffects` 各段階出現 | 未着手 |
| SE-15 | ノベルパート開始音 | `NovelOverlay` 表示開始 | 未着手 |
| SE-16 | セーブ/ロード確認音 | `SaveLoadModal` 操作確定 | 未着手 |
| SE-17 | UI操作音（汎用） | `Button` / `IconButton` 汎用クリック | 未着手 |
| SE-18 | 調査レポート表示音 | `InvestigationReport` 表示開始 | 未着手 |
| SE-19 | Sランク朱印押下音 | `RankDisplay` Sランク朱印演出。[investigation_report.md §3.3](ui/investigation_report.md#33-sランク隠し演出-extended) 参照 | 未着手 |
| SE-20 | カード接続線生成音 | `ConnectionLine` 新規接続作成 | 未着手 |

## 7. フォント

> 配信方式: FT-01/FT-02 はシステムフォント（macOS/Windows 同梱）のため同梱不要。FT-03〜FT-06 は Google Fonts からセルフホスト（Electron オフライン対応のため）。
> フォントスタック定義の正本は [design_system.md §1.2](ui/design_system.md#12-タイポグラフィトークン)。

| ID | フォント名 | 用途 | ライセンス | ステータス |
|----|-----------|------|-----------|-----------|
| FT-01 | 游明朝（Yu Mincho） | タイトル・本文・見出し・ノベルテキスト。CSS: `--font-mincho` | システムフォント（macOS/Windows 同梱） | 利用可 |
| FT-02 | 游ゴシック（Yu Gothic） | UI テキスト（ボタン・メニュー・フォーム）。CSS: `--font-gothic` | システムフォント（macOS/Windows 同梱） | 利用可 |
| FT-03 | Roboto Mono | 分類コード・書誌記号列。CSS: `--font-mono` | Apache 2.0（Google Fonts） | 未着手 |
| FT-04 | Inter | 欧文 UI。CSS: `--font-en-sans` | OFL（Google Fonts） | 未着手 |
| FT-05 | Source Serif 4 | 欧文見出し。CSS: `--font-en-serif` | OFL（Google Fonts） | 未着手 |
| FT-06 | Source Sans 3 | 欧文本文フォールバック。CSS: `--font-en-sans` フォールバック | OFL（Google Fonts） | 未着手 |

## 変更履歴

| 日付 | 変更内容 |
|------|---------|
| 2026-04-12 | 初版。§1 キャラクター画像（CH-01〜CH-03）、§4 エンディング一枚絵（END-01〜END-02）を定義 |
| 2026-04-12 | §2 UI素材（UI-01〜UI-22）、§3 背景画像（BG-01〜BG-08）、§5 BGM（BGM-01〜BGM-09）、§6 SE（SE-01〜SE-20）、§7 フォント（FT-01〜FT-06）を記入。全セクション完成 |
