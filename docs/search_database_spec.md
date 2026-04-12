# 検索データベース設計書

> **ステータス: 文書体系管理 確定 / レコード内容 未記入**
> 本文書はゲーム内データベースの**ハブ文書**である。データモデル・レコード索引・検索ロジック・サブストーリー管理・整合性ルールを定義する。
> 各レコードの詳細は [records/](records/) 配下のエピソード別ファイルを参照。
> 関連仕様: [game_design_spec.md セクション3.2](game_design_spec.md#32-検索フィールド構成)（検索フィールド構成）、[foreshadowing_management.md セクション1](foreshadowing_management.md#1-明の誘導検索ノイズとしての伏線)・[セクション2](foreshadowing_management.md#2-暗の誘導全話共通常時検索可能)（ノイズレコード定義）

## 1. データモデル

### 1.1 共通ベース（BaseRecord）

全法域共通のフィールド。各法域の型はこれを拡張する。

```typescript
interface BaseRecord {
  managementId: string;        // 管理ID（R-TM1-01等）。形式: R-{法域}{話数}-{連番}
  displayId: string;           // 表示ID（特許第6XXXXXX号等）。プレイヤーに見せるJ-PlatPat準拠の書式
  type: 'patent' | 'trademark' | 'design';
  title: string;               // 発明名称 / 商標名 / 物品名
  applicant: string;           // 出願人 / 権利者
  inventor?: string;           // 発明者 / 創作者（人名接続の検索キー）
  filingDate: string;          // 出願日（YYYY-MM-DD）。サブストーリーのソートキー
  registrationDate?: string;   // 登録日（YYYY-MM-DD）
  status: string;              // 状態（登録・拒絶・消滅・取り下げ・更新なし等）
  episode: number;             // 主に使用されるエピソード（1〜5）
  role: 'main' | 'noise' | 'dark'; // ストーリー上の役割
  noiseId?: string;            // B-xx / D-xx（該当する場合）
  discoveryChainId?: string;   // レコードA〜D（第5話発見チェーン、該当する場合）
  substories: string[];        // 参加するサブストーリーID（SS-01等）
  searchableKeywords: string[]; // このレコードがヒットすべき検索キーワード
  references: RecordReference[]; // 他レコードへの参照（引用文献、関連意匠等）
}

interface RecordReference {
  targetId: string;            // 参照先の管理ID
  type: 'citation' | 'relatedDesign' | 'assignment' | 'creatorLink' | 'priorArt';
  note?: string;               // 参照の補足説明
}
```

### 1.2 特許レコード（PatentRecord）

```typescript
interface PatentRecord extends BaseRecord {
  type: 'patent';
  ipcClassification: string;   // IPC分類コード（例: G06F, A61B）
  claims: string;              // 請求項（構成要件(A)(B)(C)...の形式）
  specification: {             // 明細書
    technicalField: string;    // 技術分野
    problem: string;           // 課題
    solution: string;          // 解決手段
    otherEmbodiments?: string; // 他の実施形態（Option B等）
    priorArtSection?: string;  // 先行技術セクション（引用文献リスト）
  };
  prosecutionHistory?: {       // 経過情報
    events: Array<{
      date: string;
      type: string;            // 出願・審査請求・拒絶理由通知・補正・登録・名義変更・取り下げ等
      detail: string;
    }>;
  };
}
```

### 1.3 商標レコード（TrademarkRecord）

```typescript
interface TrademarkRecord extends BaseRecord {
  type: 'trademark';
  markText: string;            // 商標の文字表記
  niceClassification: number[];// ニース分類（区分番号の配列）
  designatedGoods: string;     // 指定商品・役務の詳細
  renewalStatus?: string;      // 更新状態
}
```

### 1.4 意匠レコード（DesignRecord）

```typescript
interface DesignRecord extends BaseRecord {
  type: 'design';
  article: string;             // 物品名
  designClassification: string;// 意匠分類（例: 7-06, 14-04）
  imageRef: string;            // 画像アセット参照
  creator?: string;            // 創作者（発明者と同義だがフィールド名を分離）
  isPartialDesign: boolean;    // 部分意匠か
  partialDesignNote?: string;  // 実線/破線の区別説明
  relatedDesignOf?: string;    // 本意匠の管理ID（関連意匠の場合）
}
```

### 1.5 管理ID体系

形式: `R-{法域}{話数}-{連番}`

| 要素 | 値 | 意味 |
|------|-----|------|
| 法域 | `TM` / `PT` / `DS` | 商標 / 特許 / 意匠 |
| 話数 | `1`〜`5` / `X` | エピソード番号 / 横断（cross-episode） |
| 連番 | `01`〜`99` | ファイル内通番 |

- 横断レコード（`X`）: ノイズ（B-xx）や暗の誘導（D-xx）など、複数エピソードにまたがるレコード
- 表示ID（J-PlatPat準拠）はレコード詳細ファイル内で定義し、マスタ一覧テーブルで管理IDと対応付ける

### 1.6 既存ID体系との対応

| 既存ID | 管理元 | 管理IDとの関係 |
|--------|--------|--------------|
| B-xx（明の誘導） | [foreshadowing_management.md](foreshadowing_management.md) セクション1 | 横断レコード `R-{法域}X-xx` にマッピング |
| D-xx（暗の誘導） | [foreshadowing_management.md](foreshadowing_management.md) セクション2 | 横断レコード `R-{法域}X-xx` にマッピング |
| レコードA〜D | [foreshadowing_management.md](foreshadowing_management.md) セクション4 | 第5話レコード `R-{法域}5-xx` にマッピング |
| SS-xx（サブストーリー） | 本文書セクション4 | レコードの `substories` フィールドで参照 |

B-xx / D-xx / レコードA〜D はストーリー構造上のIDとして維持し、管理IDはデータベース実装上のIDとして併用する。

---

## 2. レコードマスタ一覧

> レコード詳細は [records/](records/) 配下の各ファイルを参照。本セクションは全レコードの索引テーブルである。

### 2.1 レコード配置先

| ファイル | 収容するレコード |
|---------|----------------|
| [records/ep1_records.md](records/ep1_records.md) | 第1話で使用するレコード（商標中心） |
| [records/ep2_records.md](records/ep2_records.md) | 第2話で使用するレコード（特許基礎） |
| [records/ep3_records.md](records/ep3_records.md) | 第3話で使用するレコード（特許応用） |
| [records/ep4_records.md](records/ep4_records.md) | 第4話で使用するレコード（意匠） |
| [records/ep5_records.md](records/ep5_records.md) | 第5話で使用するレコード（全法域収束） |
| [records/cross_episode_records.md](records/cross_episode_records.md) | 横断レコード（ノイズB-xx / 暗の誘導D-xx） |

### 2.2 マスタ索引テーブル

> エピソード順→法域順→連番順にソート。横断レコード（R-{法域}X-xx）は初出エピソードに配置し、以降の話で再出現する場合は「再出現」列で示す。
> 各レコードの詳細フィールドは「定義ファイル」列のリンク先を参照。

#### 第1話（商標）

| 管理ID | 表示ID | 種別 | タイトル | 出願人 | 役割 | 伏線ID | SS-ID | 定義ファイル |
|--------|--------|------|---------|--------|------|--------|-------|------------|
| R-TM1-01 | 商願2024-048215 | 商標 | 九十九屋 | 山瀬 彩(個人) | main | — | — | [ep1_records.md](records/ep1_records.md) |
| R-TM1-02 | 登録第6890123号 | 商標 | 九十九里の風 | 九十九里観光協会 | filler | — | — | [ep1_records.md](records/ep1_records.md) |
| R-TM1-03 | 登録第6345678号 | 商標 | つくも堂 | 有限会社つくも堂 | filler | — | — | [ep1_records.md](records/ep1_records.md) |
| R-TMX-01 | 登録第6501234号 | 商標 | TSUKUMO | ツクモテクノロジーズ | noise | B-01 | SS-01 | [cross_episode_records.md](records/cross_episode_records.md) |

#### 第2話（特許基礎）

| 管理ID | 表示ID | 種別 | タイトル | 出願人 | 役割 | 伏線ID | SS-ID | 定義ファイル |
|--------|--------|------|---------|--------|------|--------|-------|------------|
| R-PT2-01 | 特許第6789012号 | 特許 | 血液検査値に基づく生薬配合比率の自動算出システム | ファーマテック株式会社 | main | — | SS-04 | [ep2_records.md](records/ep2_records.md) |
| R-PT2-02 | 特許第6234567号 | 特許 | 生薬抽出条件の温度制御方法 | 漢方製薬工業株式会社 | filler | — | — | [ep2_records.md](records/ep2_records.md) |
| R-PT2-03 | 特許第6890145号 | 特許 | 機械学習を用いた服薬指導支援システム | ファーマテック株式会社 | filler | — | SS-04 | [ep2_records.md](records/ep2_records.md) |
| R-PT2-04 | 特開2022-145678 | 特許 | ウェアラブルデバイスによる体質モニタリング方法 | ファーマテック株式会社 | filler | — | SS-04 | [ep2_records.md](records/ep2_records.md) |
| R-PT2-05 | 特開2020-078901 | 特許 | 消去法を用いた故障診断判定システム | 東和精密機械株式会社 | filler | — | — | [ep2_records.md](records/ep2_records.md) |
| R-PT2-06 | 特許第6567890号 | 特許 | 消去法的候補絞り込みによる材料選定方法 | 新日本素材技術株式会社 | filler | — | — | [ep2_records.md](records/ep2_records.md) |
| R-PTX-01 | 特許第6845123号 | 特許 | 消去法的推論による自動判定エージェント | ツクモテクノロジーズ | noise | B-02 | SS-01, SS-03 | [cross_episode_records.md](records/cross_episode_records.md) |

#### 第3話（特許応用）

| 管理ID | 表示ID | 種別 | タイトル | 出願人 | 役割 | 伏線ID | SS-ID | 定義ファイル |
|--------|--------|------|---------|--------|------|--------|-------|------------|
| R-PT3-01 | 特許第6912345号 | 特許 | 対話型接客AIエージェントシステム | 柏木 正志(個人) | main | — | — | [ep3_records.md](records/ep3_records.md) |
| R-PT3-02 | 特開2024-012345 | 特許 | AI購買支援アシスタントシステム | グランマート株式会社 | filler | — | — | [ep3_records.md](records/ep3_records.md) |
| R-PT3-03 | 特許第2654321号 | 特許 | 音声問い合わせ自動応答システム | 東洋テレコムサービス株式会社 | filler | — | — | [ep3_records.md](records/ep3_records.md) |
| R-PT3-04 | 特許第4123456号 | 特許 | 顧客プロファイルに基づく対話型商品推薦システム | データウェア・ソリューションズ株式会社 | filler | — | — | [ep3_records.md](records/ep3_records.md) |
| R-PT3-05 | 特開2022-098765 | 特許 | 対話型学習支援エージェントプログラム | エデュテック株式会社 | filler | — | — | [ep3_records.md](records/ep3_records.md) |
| R-PT3-06 | 特許第7234567号 | 特許 | 店舗内顧客動線分析に基づくデジタルサイネージ制御方法 | グランマート株式会社 | filler | — | — | [ep3_records.md](records/ep3_records.md) |

| R-PTX-02 | 特許第6845123号 | 特許 | （R-PTX-01と同一レコード、経過情報タブ拡張） | ツクモテクノロジーズ | noise | B-03 | SS-01, SS-03 | [cross_episode_records.md](records/cross_episode_records.md) |

> **再出現:** R-PTX-01 は第3話で経過情報タブ(名義変更)が混入する(伏線ID: B-03)。同一レコードの別タブ露出を R-PTX-02 として管理。

#### 第4話（意匠）

| 管理ID | 表示ID | 種別 | タイトル | 出願人 | 役割 | 伏線ID | SS-ID | 定義ファイル |
|--------|--------|------|---------|--------|------|--------|-------|------------|
| R-DS4-02 | 意匠登録第1680234号 | 意匠 | キャラクター型食卓用コップ | 中村 拓真(個人) | main | — | — | [ep4_records.md](records/ep4_records.md) |
| R-DS4-03 | 意匠登録第1710456号 | 意匠 | キャラクター型携帯電話機用スタンド | 中村 拓真(個人) | main | — | — | [ep4_records.md](records/ep4_records.md) |
| R-DS4-04 | 意匠登録第1735678号 | 意匠 | キャラクター型貯金箱 | 中村 拓真(個人) | main | — | — | [ep4_records.md](records/ep4_records.md) |
| R-DS4-05 | 意匠登録第1502345号 | 意匠 | キャラクターフィギュア〈まるお〉 | 中村 拓真(個人) | main | — | — | [ep4_records.md](records/ep4_records.md) |
| R-DS4-06 | 意匠登録第1698765号 | 意匠 | キャラクター型加湿器 | 株式会社モイスチャーデザイン | filler | — | — | [ep4_records.md](records/ep4_records.md) |
| R-DSX-01 | 意匠登録第1650789号 | 意匠 | AIエージェント用アバター画像 | ツクモテクノロジーズ | noise | B-04 | SS-01 | [cross_episode_records.md](records/cross_episode_records.md) |
| R-DSX-02 | 意匠登録第1650790号 | 意匠 | AIエージェント用アバター画像(バリエーション) | ツクモテクノロジーズ | noise | B-05 | SS-01 | [cross_episode_records.md](records/cross_episode_records.md) |

> **非DBレコード:** 藤原彩のアバター参考画像(R-DS4-01相当)は意匠出願されていないため、ゲーム内データベースには存在しない。依頼人の参考画像としてUI上に表示される。詳細は [ep4_records.md §2.1](records/ep4_records.md) 参照。

#### 第5話（全法域収束）

| 管理ID | 表示ID | 種別 | タイトル | 出願人 | 役割 | 発見チェーン | SS-ID | 定義ファイル |
|--------|--------|------|---------|--------|------|------------|-------|------------|
| R-PT5-01 | — | 特許 | 消去法的推論を用いた対話型問題解決エージェント | 笹原 | main | C | SS-02, SS-03 | [ep5_records.md](records/ep5_records.md) |
| R-PT5-02 | 特許第3051482号 | 特許 | 消去法的推論を用いた鑑別診断支援システム | 東都医療情報研究所 | main | D-1 | SS-03 | [ep5_records.md](records/ep5_records.md) |
| R-PT5-03 | 特許第3512890号 | 特許 | 外部タスク指示に基づく対話型問題解決エージェント | 国立情報学研究センター | main | D-2 | SS-03 | [ep5_records.md](records/ep5_records.md) |

> **再出現:** 第5話では以下の横断レコードが主要調査対象として再利用される。
> - R-PTX-01(発見チェーンA): クレーム分解・Option B発見の対象
> - R-TMX-01: 「TSUKUMO」正体発覚時の複合回収
> - R-DSX-01 / R-DSX-02: 会長の「着替えろ」指示の対象
>
> **非DBレコードB(発見チェーンB):** 「ツクモテクノロジーズ」出願人検索による会社解散情報・発明者(笹原)発見の体験。詳細は [ep5_records.md §2.2](records/ep5_records.md) 参照。

#### 集計

| 分類 | 件数 |
|------|------|
| 第1話レコード(横断含む) | 4 |
| 第2話レコード(横断含む) | 7 |
| 第3話レコード(横断除く) | 6 |
| 第4話レコード(横断含む) | 7 |
| 第5話固有レコード | 3 |
| **総ユニークDBレコード数** | **27** |
| 非DBレコード(参考画像・検索結果体験) | 2 |

---

## 3. 検索ロジック

### 3.1 検索フィールドとマッチング方式

| フィールド | マッチング方式 | 備考 |
|-----------|-------------|------|
| 出願人 / 権利者名 | 部分一致 | 「ツクモ」で「ツクモテクノロジーズ」がヒット |
| 発明者 / 創作者名 | 部分一致 | 「笹原」で笹原の全出願がヒット |
| キーワード | 部分一致（発明名称・要約・指定商品を対象） | 複数キーワードはAND結合 |
| 分類コード | 前方一致 | 「G06」でG06F, G06Nの両方がヒット |
| 日付範囲 | 範囲指定 | 開始日〜終了日。片方省略可 |
| 状態 | 完全一致 | ドロップダウン選択 |

> 参照: [game_design_spec.md セクション3.2](game_design_spec.md#32-検索フィールド構成)

### 3.2 ノイズ混入ロジック

各エピソードの本筋検索操作に対して、ノイズレコード（B-xx）が検索結果に自然に混入する条件:

<!--
記入ガイド:
- 各エピソードのノイズ混入条件は foreshadowing_management.md セクション1 の「トリガー検索操作」列を参照
- cross_episode_records.md の各レコードに searchableKeywords を設定し、
  本筋の検索キーワードと重なるようにすることで混入を実現
- 暗の誘導（D-xx）は常時検索可能（トリガー不要、キーワード一致でヒット）
-->

| エピソード | 本筋の検索操作 | 混入するノイズ | 混入の仕組み |
|-----------|-------------|-------------|------------|
| 第1話 | 「つくも」で商標検索 | B-01（TSUKUMO商標） | 出願人名の部分一致 |
| 第2話 | 「消去法 判定」でキーワード検索 | B-02（TSUKUMO特許） | キーワード「消去法」の一致 |
| 第3話 | 「対話型 エージェント」でキーワード検索 | B-03（TSUKUMO特許＋経過情報） | キーワードの一致 |
| 第4話 | 「キャラクター」で分類横断検索 | B-04（TSUKUMOアバター意匠） | キーワードの一致 |
| 第4話 | B-04の関連意匠を辿る | B-05（TSUKUMOアバターバリエーション） | 関連意匠リンク |

### 3.3 検索結果の表示順

- デフォルト: 出願日降順（新しい順）
- サブストーリー発見のために、同一出願人/発明者の検索結果は**出願日昇順（古い順）**に切り替え可能
- ノイズレコードの表示位置: 結果一覧の末尾寄り（目立ちすぎず、見逃さない位置）

---

## 4. サブストーリー管理

### 4.1 概念

**サブストーリー**とは、プレイヤーがメインストーリーの検索操作の延長で——あるいは好奇心による自由検索で——発見できる、レコード群に埋め込まれた背景物語。レコードを特定の軸で検索し、結果を出願日順に読むと、キャラクターの人生や技術の系譜が浮かび上がる。

[foreshadowing_management.md](foreshadowing_management.md) が管理するB-xx（明の誘導）・D-xx（暗の誘導）が「メインプロットの伏線」であるのに対し、サブストーリーは「世界観の奥行き」を提供する。一部はメインプロットの伏線と重なる（例: SS-01はB-01〜B-05の上位構造）。

### 4.2 接続方法カタログ

サブストーリーを発見する検索操作の類型:

| 接続タイプ | 検索操作 | 発見体験 | 習得話 |
|-----------|---------|---------|--------|
| **人名接続（出願人）** | 出願人名で検索 → 同一企業/個人の全出願が年代順に並ぶ | 企業の栄枯盛衰、個人の事業展開を追体験 | 第1話 |
| **人名接続（発明者）** | 発明者名で検索 → 同一人物の全出願が年代順に並ぶ | 技術者の研究遍歴・キャリアを追体験 | 第2話 |
| **引用チェーン** | 引用文献リンクを辿る → 技術の源流を遡る | 異分野に同じアイデアが存在したことを発見 | 第3話 |
| **経過接続** | 経過情報（名義変更・審査経過）を確認 → 権利の移転履歴 | 技術の権利がどう移り変わったかを追体験 | 第3話 |
| **関連意匠チェーン** | 関連意匠リンクを辿る → デザインのバリエーション展開 | デザイナーの創作意図の一貫性を発見 | 第4話 |
| **キーワード横断** | 同じ技術用語を分類制限なしで検索 → 異分野の文書がヒット | 分野を超えた思想の共通性を発見 | 第4話 |

### 4.3 サブストーリー一覧

ID形式: `SS-{連番}`（01〜99）

| SS-ID | 名称 | 接続方法 | 接続キー | 参加レコード（管理ID） | 読み順で浮かぶ物語 |
|-------|------|---------|---------|---------------------|----------------|
| SS-01 | ツクモテクノロジーズの興亡 | 出願人 | 「ツクモテクノロジーズ」 | （レコード記入後に確定） | 商標登録→特許出願→意匠登録→名義変更→解散。AIベンチャーの栄枯盛衰 |
| SS-02 | 笹原の技術者人生 | 発明者 | 「笹原」 | （レコード記入後に確定） | 技術を発明→会社解散→個人出願→断念→違法コピー。合法の道を試み尽くした末の決断 |
| SS-03 | 消去法の系譜 | キーワード横断 | 「消去法」「推論」「排除」 | （レコード記入後に確定） | 1990年代の医療診断→2010年代のAI→分野を超えて再発明される同じ思想。第2話の検索結果に有罪と無罪の証拠が同居 |
| SS-04 | 田所誠一の研究 | 発明者 | 「田所 誠一」 | （レコード記入後に確定） | データ駆動型の医薬研究者。配合最適化→服薬指導→一貫した研究テーマ |

<!--
サブストーリーの追加ガイド:
- 新しいサブストーリーを追加する場合、以下を確認すること:
  1. 接続方法カタログ（4.2）のいずれかの方法で発見可能か
  2. 参加レコードが出願日順でソートした時に物語として読めるか
  3. メインストーリーの前提を壊さないか
  4. B-xx/D-xxと重複する場合、foreshadowing_management.md との整合を確認
-->

### 4.4 サブストーリー設計ルール

1. **検索発見可能性**: メインストーリーで学ぶ検索操作（セクション4.2）の延長で自然にたどり着けること
2. **時系列可読性**: 参加レコードを `filingDate` でソートすると、物語が時系列で追えること
3. **メインストーリー無矛盾**: サブストーリーの内容がメインプロットの前提を壊さないこと
4. **伏線体系整合**: B-xx/D-xxと重なるレコードは両方の役割を満たすこと
5. **レコード側の明示**: 各レコードの `substories` フィールドにSS-IDを記載し、参加関係を追跡可能にすること

---

## 5. データ整合性ルール

### 5.1 レコード追加・変更時のチェックリスト

1. **管理IDの一意性**: `R-{法域}{話数}-{連番}` の形式を遵守し、全ファイルで重複がないこと
2. **表示IDの一意性**: ゲーム内表示IDが重複しないこと
3. **必須フィールドの充足**: BaseRecord の全必須フィールドが記入されていること
4. **レコード間参照の存在確認**: `references` で参照する管理IDが実在すること
5. **サブストーリー参加の整合**: `substories` に記載したSS-IDがセクション4.3に定義されていること
6. **ノイズIDの対応**: `noiseId` に記載したB-xx/D-xxが [foreshadowing_management.md](foreshadowing_management.md) に定義されていること
7. **エピソード設計との整合**: レコード内容が対応する [episodes/](episodes/) のエピソード設計と矛盾しないこと
8. **検索キーワードの妥当性**: `searchableKeywords` が意図した検索操作でヒットすることを確認
9. **サブストーリーの時系列**: SS参加レコードの `filingDate` がサブストーリーの物語順序と整合すること

### 5.2 整合性チェックスクリプト

| スクリプト | チェック内容 | 実装状況 |
|-----------|-----------|---------|
| `scripts/check_record_ids.sh` | 管理IDの一意性・形式、マスタ一覧との整合 | 実装済み（2026-04-12） |
| `scripts/check_record_references.sh` | レコード間参照の存在確認 | 実装済み（2026-04-12） |
| `scripts/check_substories.sh` | サブストーリー参加レコードの存在、接続フィールドの一貫性 | 実装済み（2026-04-12） |
| `scripts/check_foreshadowing.sh` | B-xx/D-xxと管理IDの対応確認（既存スクリプトに追加） | 拡張予定 |
| `scripts/check_cross_references.sh` | records/ 配下のファイル間参照チェック（既存スクリプトに追加） | 拡張予定 |

### 5.3 変更シナリオ別チェック

レコード関連の変更シナリオは [dependency_map.md](dependency_map.md) セクション2.8〜2.10 を参照。

---

## 変更履歴

<!-- 20件を上限とし、古い履歴はgit logを参照 -->

| 日付 | 変更内容 | 関連する未決定事項 |
|------|---------|-----------------|
| 2026-04-08 | テンプレートから文書体系管理ハブ文書に書き換え。データモデル（セクション1）、レコードマスタ一覧（セクション2）、検索ロジック（セクション3）、サブストーリー管理（セクション4）、データ整合性ルール（セクション5）を新設 | #8（J-PlatPat風UI具体仕様）, #23（先行技術の具体的特許内容） |
| 2026-04-11 | セクション2.2 マスタ索引テーブルを全27レコードで集約（第1話〜第5話＋横断レコード）。エピソード順→法域順→連番順にソート。非DBレコード（藤原参考画像・ep5レコードB）も併記 | — |
| 2026-04-12 | §5.2 整合性チェックスクリプト3本（check_record_ids.sh / check_record_references.sh / check_substories.sh）を実装済みに更新。文書管理評価v2の改善提案に基づく | — |
