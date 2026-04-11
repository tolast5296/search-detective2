# ゲーム評価手順書

> 本作（検索探偵パテ太郎）を**ゲーム作品全体**として評価するための手順書。
> 学術的に確立されたゲーム評価フレームワーク（MDA Framework + PLAY heuristics）を基盤に、
> 本作のジャンル（本格ミステリー）固有の要件を補助軸として加えた**正式な評価書**である。

> **スコープ注意**：
> - 本書は **作品全体のゲームデザイン評価**（メカニクス・プレイ体験・ジャンル適合性）を扱う
> - **話単位の物語・伏線・推理設計の評価** は [evaluation_guide.md](evaluation_guide.md) を参照すること
> - 役割が明確に分かれているため、評価依頼時に対象文書を取り違えないこと

## 1. 目的と適用範囲

### 1.1 目的

- 本作を「ゲームとしてどう評価されるか」を**学術的に正当な基準**で判定する
- エピソード単位の物語評価では捉えられない、**作品全体のゲームデザイン品質**を検証する
- 設計段階で構造的欠陥を早期発見し、実装フェーズ移行可否を判断する
- ミステリーゲームとしての**ジャンル固有要件**（Fair Play 原則等）の充足を確認する

### 1.2 適用範囲

- **対象文書**: 設計段階の書類評価として、以下の設計書群を評価対象とする
  - `docs/game_design_spec.md`（ゲーム仕様ハブ、§3 ゲームシステム、§4 エピソード設計）
  - `docs/episodes/episode1.md` 〜 `episode5.md`（評価対象は「ゲームとしての体験設計」側面のみ）
  - `docs/foreshadowing_management.md`（伏線と推理フェアプレイ）
  - `docs/search_database_spec.md`（検索メカニクスの実現可能性）
  - `docs/ui_spec.md` および `docs/ui/`（プレイアビリティ関連）
- **評価時期**: 設計段階（ペーパー評価）。実装後のプレイテスト評価ではない
  - 将来のプレイテスト評価が必要になった場合は、別途 Game Experience Questionnaire (GEQ) ベースの測定フォームを追加すること

### 1.3 既存評価体系との役割分担

| 評価書 | 対象 | 単位 | 配点 |
|--------|------|------|------|
| [evaluation_guide.md](evaluation_guide.md) | 各話の物語・推理・伏線設計 | 話単位 × 5話 | 180点/話 |
| **game_evaluation_guide.md（本書）** | ゲーム全体のデザイン・体験 | 作品全体 | 180点/作品 |

両評価は**補完関係**にあり、両者が通過して初めて「物語もゲームも出版可」と判定される。

### 1.4 評価結果ファイルの命名規則

評価結果ファイルは以下の命名規則で `docs/evaluation/` に保存する。

```
game_evaluation_results_YYYYMMDDHHmm.md
```

- 例: `game_evaluation_results_202604111500.md`
- 話単位の評価結果（`evaluation_results_*.md`）と明確に区別するため、必ず `game_` プレフィックスを付与する
- 記入テンプレートは [game_evaluation_template.md](game_evaluation_template.md) を使用する

---

## 2. 評価フレームワーク

### 2.1 採用フレームワークと学術的根拠

本書は以下の2つの確立された学術フレームワークを統合して用いる。これにより、評価の**学術的正当性・再現性・網羅性**を担保する。

#### (1) MDA Framework — ゲームデザイン分析の基盤

- **出典**: Hunicke, R., LeBlanc, M., & Zubek, R. (2004). "MDA: A Formal Approach to Game Design and Game Research." *Proceedings of the AAAI Workshop on Challenges in Game AI*.
- **概要**: ゲームを Mechanics（規則・機構）/ Dynamics（プレイ中の挙動）/ Aesthetics（プレイヤー体験）の三層に分けて分析する。デザイナー視点（M→D→A）とプレイヤー視点（A→D→M）の双方から評価可能。
- **Aesthetics の8種**: Sensation / Fantasy / Narrative / Challenge / Fellowship / Discovery / Expression / Submission。本作は **Narrative / Discovery / Challenge / Submission** を主要 Aesthetics とする。

#### (2) PLAY Heuristics — プレイアビリティの具体項目

- **出典**: Desurvire, H., & Wiberg, C. (2009). "Game Usability Heuristics (PLAY) for Evaluating and Designing Better Games: The Next Iteration." *Online Communities and Social Computing, HCII 2009, LNCS 5621*, pp. 557–566.
- **概要**: Desurvire, Caplan, Toth (2004) の HEP（Heuristic Evaluation of Playability）の改訂版。**Gameplay / Coolness・Entertainment・Humor・Emotional Immersion / Usability & Game Mechanics** の3カテゴリ・約30項目のヒューリスティックを提供。ナラティブゲーム評価に適する。

#### (3) ミステリーゲーム固有補助軸

上記の汎用フレームだけでは本格ミステリーの核心（推理の公平性・論理の必然性）を評価できないため、探偵小説の古典理論から補助軸を追加する。

- **Fair Play 原則**: 読者（プレイヤー）に真相へ至る全情報が提示されているか
- **Knox's Ten Commandments**（Ronald Knox, 1929）: 探偵小説の十戒
- **Van Dine's Twenty Rules**（S. S. Van Dine, 1928）: 推理小説作法二十則
- 本作固有：おっふ転換の納得感（後付け感がないか）

### 2.2 配点構成（総合180点満点）

| カテゴリ | フレーム由来 | 配点 | 項目数 |
|---------|-------------|------|--------|
| [M層 Mechanics](#3-m層-mechanics30点) | MDA | 30点 | 6 |
| [D層 Dynamics](#4-d層-dynamics30点) | MDA | 30点 | 6 |
| [A層 Aesthetics](#5-a層-aesthetics30点) | MDA | 30点 | 6 |
| [PLAY-Gameplay](#6-play-gameplay20点) | PLAY | 20点 | 4 |
| [PLAY-Coolness/Entertainment](#7-play-coolnessentertainment20点) | PLAY | 20点 | 4 |
| [PLAY-Usability](#8-play-usability20点) | PLAY | 20点 | 4 |
| [ミステリー固有軸](#9-ミステリー固有軸30点) | 探偵小説理論 | 30点 | 6 |
| **合計** | — | **180点** | **36** |

全項目を5段階（/5）で採点する。配点構成は既存の [evaluation_guide.md](evaluation_guide.md) と総点を揃え（180点満点）、両評価の単純比較を可能とする。

---

## 3. M層 Mechanics（30点）

ゲームの**規則・機構**を評価する。プレイヤーの行動選択肢、入力系、判定ルール、状態遷移など「ゲームが何で構成されているか」を対象とする。

| # | 評価項目 | 参照 | 観点 | 配点 |
|---|---------|------|------|------|
| M-1 | 検索メカニクスの具体性 | game_design_spec.md §3.1-3.2 | J-PlatPat風検索の入力フィールド・検索式組み立て・結果表示が、実装可能な具体性で定義されているか | /5 |
| M-2 | 推理判定ロジックの明確性 | game_design_spec.md §3.3, episodes/*.md §4 | 正解判定（消去法・二層推理構造）のルールが一意に定義され、曖昧さがないか | /5 |
| M-3 | おっふ転換メカニクス | game_design_spec.md §3.3 フェーズ2, episodes/*.md §5 | フェーズ1→2→2.5 の遷移条件・プレイヤー選択肢の構造が破綻なく設計されているか | /5 |
| M-4 | 入力体系の一貫性 | game_design_spec.md §3.2, ui_spec.md | 検索フィールド指定型という方針に従い、全話で入力系が統一されているか | /5 |
| M-5 | 状態管理とセーブ設計 | game_design_spec.md §3 全般, technical_design.md | ゲーム状態（進行度・フラグ・選択履歴）の保持範囲が定義され、セーブ/ロードが成立するか | /5 |
| M-6 | メカニクスの最小性 | game_design_spec.md §1, §3 | 規模（ソロインディー・短期開発）に対し、メカニクスが過剰に複雑化していないか。カットできる機構がないか | /5 |

---

## 4. D層 Dynamics（30点）

Mechanics からプレイ中に**創発する挙動**を評価する。プレイヤーが実際にどう遊ぶか、学習曲線、難易度の進行、フィードバックループを対象とする。

| # | 評価項目 | 参照 | 観点 | 配点 |
|---|---------|------|------|------|
| D-1 | プレイヤー行動の創発性 | game_design_spec.md §3.1, episodes/*.md §3 | 検索式の組み立てに複数の到達経路があり、プレイヤーごとに異なる試行パターンが生まれるか | /5 |
| D-2 | 学習曲線の設計 | game_design_spec.md §4, design_roadmap.md | 第1話→第5話の過程で、検索スキル・IP知識が段階的に身につく設計か。初心者も最後まで到達可能か | /5 |
| D-3 | 難易度進行 | episodes/*.md §3-§4 | フェーズ1内の難易度、話間の難易度、フェーズ2以降の難易度が適切に上昇するか | /5 |
| D-4 | フィードバックループ | game_design_spec.md §3, ui/cross_reference_view.md | 検索実行→結果取得→推理進展 のループが短く、プレイヤーが自分の行動の成否を即座に認知できるか | /5 |
| D-5 | 失敗と回復の設計 | episodes/*.md §3-§4 | プレイヤーが詰まったときの救済（ヒント・再試行・部分的正解）が設計されているか | /5 |
| D-6 | リプレイ価値 | game_design_spec.md §3, evaluation_guide.md I項 | 2周目で新たな発見や選択肢が発生し、反復プレイの動機が成立するか | /5 |

---

## 5. A層 Aesthetics（30点）

プレイヤーに生じる**情動・体験の質**を評価する。MDA の8種 Aesthetics のうち、本作の主要4種（Narrative / Discovery / Challenge / Submission）を中心に評価する。

| # | 評価項目 | 参照 | 観点 | 配点 |
|---|---------|------|------|------|
| A-1 | Narrative（物語体験） | episodes/*.md, foreshadowing_management.md | 物語がゲーム操作と連動して展開し、プレイヤーに主体的な物語体験を与えるか | /5 |
| A-2 | Discovery（発見の快） | game_design_spec.md §3.1, episodes/*.md §3 | 検索により「自分で見つけた」感覚が生じ、隠された情報の発掘自体が報酬になるか | /5 |
| A-3 | Challenge（挑戦の快） | episodes/*.md §4 | 推理・検索の困難さが「越えがいのある壁」として機能し、クリア時に達成感が得られるか | /5 |
| A-4 | Submission（儀式的反復の快） | game_design_spec.md §3.1 | J-PlatPat風UIを操作する行為そのものがリズムを生み、没入感を高めるか | /5 |
| A-5 | トーンの一貫性 | game_design_spec.md §1 トーン | 「ユーモア・コミカル」と「本格ミステリーのシリアス」の同居が破綻なく成立するか | /5 |
| A-6 | 終盤の情動設計 | episode5.md, foreshadowing_management.md | クライマックス（第5話）でプレイヤーに強い情動体験を与える構造があるか | /5 |

---

## 6. PLAY-Gameplay（20点）

Desurvire & Wiberg (2009) の Game Play ヒューリスティック抜粋。ゲームが「遊びとして成立しているか」を評価する。

| # | 評価項目 | PLAY 対応 | 観点 | 配点 |
|---|---------|----------|------|------|
| PG-1 | 目標の明確性 | Clear Goals | プレイヤーが各時点で「何を達成すればよいか」を常に把握できるか | /5 |
| PG-2 | 挑戦と報酬の均衡 | Challenge vs. Reward | 困難度と得られる報酬（情報・物語進展・スコア）が釣り合っているか | /5 |
| PG-3 | プレイヤーの能動性 | Player Agency | プレイヤーの選択・入力が結果に意味ある影響を与えるか。一本道と感じさせないか | /5 |
| PG-4 | 進行の自己決定性 | Pacing Control | プレイヤーが自分のペースで進められるか。強制的な時間制約で体験を損なわないか | /5 |

---

## 7. PLAY-Coolness/Entertainment（20点）

Desurvire & Wiberg (2009) の Coolness/Entertainment/Humor/Emotional Immersion カテゴリ抜粋。娯楽性・感情没入を評価する。

| # | 評価項目 | PLAY 対応 | 観点 | 配点 |
|---|---------|----------|------|------|
| CE-1 | 感情没入 | Emotional Immersion | 依頼人・パテ太郎への共感により、プレイヤーが物語世界に入り込めるか | /5 |
| CE-2 | ユーモア | Humor | コミカルな珍事件や台詞が笑いを生み、シリアスとの緩急を作るか | /5 |
| CE-3 | 新規性・クールさ | Coolness/Novelty | 「検索＝推理＝メタ構造」という本作独自の体験がプレイヤーを驚かせるか | /5 |
| CE-4 | 記憶に残る瞬間 | Memorable Moments | 全体を通じて「語りたくなるシーン」「決定的なおっふ」が存在するか | /5 |

---

## 8. PLAY-Usability（20点）

Desurvire & Wiberg (2009) の Game Usability/Mechanics カテゴリ抜粋。UIの使いやすさと認知負荷を評価する。

| # | 評価項目 | PLAY 対応 | 観点 | 配点 |
|---|---------|----------|------|------|
| US-1 | UI一貫性 | Consistency | 全画面で操作方法・表記・配置が統一されているか | /5 |
| US-2 | 認知負荷の適正 | Minimal Cognitive Load | 一度に扱う情報量が過剰でなく、プレイヤーが混乱しないか | /5 |
| US-3 | フィードバックの即時性 | Feedback | 操作に対する反応（検索実行・選択確定等）が即時かつ明確か | /5 |
| US-4 | エラー回避とリカバリ | Error Prevention | 誤操作を防ぐ仕組みと、発生時の復帰手段があるか | /5 |

---

## 9. ミステリー固有軸（30点）

探偵小説の古典理論（Knox 1929, Van Dine 1928）および本作固有のおっふ設計を基に、**本格ミステリーゲームとしてのジャンル適合性**を評価する。

| # | 評価項目 | 典拠 | 観点 | 配点 |
|---|---------|------|------|------|
| MY-1 | Fair Play 原則 | Knox, Van Dine | プレイヤーに真相到達に必要な全情報が事前に提示されているか | /5 |
| MY-2 | 手掛かり公平性 | Knox #1-#2 | 重要な手掛かりが検索可能な形で配置され、隠蔽・後出しがないか | /5 |
| MY-3 | 推理の必然性 | Van Dine #5, #15 | 論理的帰結として真相に到達でき、偶然・直感に依存しないか | /5 |
| MY-4 | 犯人・真相の禁則遵守 | Knox #2, #4 / Van Dine #1, #2, #16 | 超自然・未知毒・秘密結社等の禁則に抵触していないか。本作では「AIの自己否定」という核に整合性があるか | /5 |
| MY-5 | おっふ転換の納得感 | 本作固有 | 転換が後付けでなく、前半の全描写が伏線として機能し、2周目で意味が反転するか | /5 |
| MY-6 | 探偵役の機能性 | Van Dine #2 | パテ太郎が探偵役として情報統合・推理提示の機能を果たし、デウス・エクス・マキナに陥っていないか | /5 |

---

## 10. 判定基準

### 10.1 総合判定

| 総合点 | 比率 | 判定 | 対応 |
|--------|------|------|------|
| 162点以上 | 90%+ | **実装移行可（S）** | ゲーム設計として完成度高。実装フェーズへ即時移行可 |
| 144〜161点 | 80-89% | **実装移行可（A）** | 軽微な設計調整後に実装移行 |
| 126〜143点 | 70-79% | **条件付き実装可（B）** | 指摘箇所の設計修正後に再評価。再評価通過で実装移行 |
| 108〜125点 | 60-69% | **設計見直し（C）** | 特定カテゴリに重大な欠陥あり。該当領域の設計を再検討 |
| 108点未満 | 60%未満 | **要再設計（D）** | 構造的な見直しが必要。フレーム段階から再検討 |

### 10.2 カテゴリ別最低基準（ボトルネック検出）

以下のカテゴリは、総合点が高くても**最低ラインを下回る場合は判定を一段階下げる**：

- **M層 Mechanics**: 21点未満（70%未満）→ 実装可能性に疑義
- **ミステリー固有軸**: 21点未満（70%未満）→ ジャンル適合性に疑義
- **MY-1 Fair Play 原則**が 3/5 未満 → ジャンル不成立とみなし、総合判定に関わらず **要再設計（D）** に固定

---

## 11. 評価手順

### ステップ1: 事前準備

1. 対象文書群を通読する
   - `docs/game_design_spec.md`（全体）
   - `docs/episodes/episode1.md` 〜 `episode5.md`（§3 検索情報、§4 推理ロジック、§5 真相）
   - `docs/foreshadowing_management.md`
   - `docs/search_database_spec.md`
   - `docs/ui_spec.md` および `docs/ui/` 配下（利用可能なもの）
2. 既存の [evaluation_results.md](evaluation_results.md)（話単位の物語評価結果）に目を通し、物語側の評価結果を前提として踏まえる
3. [game_evaluation_template.md](game_evaluation_template.md) をコピーし、`game_evaluation_results_YYYYMMDDHHmm.md` として作業ファイルを作成する

### ステップ2: 定量評価

[game_evaluation_template.md](game_evaluation_template.md) のスコアシートをコピーし、7カテゴリ36項目を/5で採点する。

- 各項目に評点と**根拠**を記入する（根拠は参照箇所を明記）
- 特に MY-1 Fair Play 原則の評点は慎重に（ボトルネック判定対象）

### ステップ3: 機械的検証

以下のスクリプトを実行し、設計整合性を自動チェックする。

```bash
bash scripts/check_foreshadowing.sh
bash scripts/check_cross_references.sh
bash scripts/check_glossary_compliance.sh
```

エラーが検出された場合、関連するカテゴリ（特に MY-2 手掛かり公平性、D-1 プレイヤー行動の創発性）の減点根拠とする。

### ステップ4: 定性所見の記述

テンプレートの定性所見セクションに以下を記述する。

1. **ゲーム体験コンセプト**（1〜2文）
2. **設計の強み**（3点以内）
3. **設計の課題**（優先度順3点以内、具体的な改善提案を含む）
4. **実装移行に向けたリスク**（技術・スコープ・工数）
5. **ミステリーゲームとしての独自性**（先行作品との差異）

### ステップ5: 判定

1. 合計点を算出
2. [10.2 カテゴリ別最低基準](#102-カテゴリ別最低基準ボトルネック検出) に照らしてボトルネックの有無を確認
3. [10.1 総合判定](#101-総合判定) に照らして判定を決定
4. 判定結果と対応方針を評価ファイルの冒頭サマリーに明記

### ステップ6: フィードバック反映

1. 評価結果を `docs/design_roadmap.md` の該当フェーズに反映するか検討
2. 設計修正が必要な場合、`docs/game_design_spec.md` セクション7「未決定事項」に課題として記録
3. 話単位の問題が見つかった場合は [evaluation_guide.md](evaluation_guide.md) 側の再評価も検討

---

## 12. 参考文献

- Hunicke, R., LeBlanc, M., & Zubek, R. (2004). "MDA: A Formal Approach to Game Design and Game Research." *Proceedings of the AAAI Workshop on Challenges in Game AI*.
- Desurvire, H., Caplan, M., & Toth, J. A. (2004). "Using heuristics to evaluate the playability of games." *CHI '04 Extended Abstracts*, pp. 1509–1512.
- Desurvire, H., & Wiberg, C. (2009). "Game Usability Heuristics (PLAY) for Evaluating and Designing Better Games: The Next Iteration." *Online Communities and Social Computing, HCII 2009, LNCS 5621*, pp. 557–566.
- Sweetser, P., & Wyeth, P. (2005). "GameFlow: a model for evaluating player enjoyment in games." *Computers in Entertainment*, 3(3), 3–3.
- Knox, R. A. (1929). "A Detective Story Decalogue." 探偵小説十戒。
- Van Dine, S. S. (1928). "Twenty Rules for Writing Detective Stories." 推理小説作法二十則。

---

## 変更履歴

| 日付 | 変更内容 |
|------|---------|
| 2026-04-11 | 初版作成。MDA + PLAY + ミステリー固有軸を統合した180点評価フレームを確立 |
