import { describe, it, expect } from 'vitest'
import type { EpisodeData } from '@common/ipc-types'
import type { PatentRecord, BaseRecord } from '@common/types/records'
import type { ComparisonAnswer } from '@common/game-types'
import episode2 from './episode2.json'

const data = episode2 as unknown as EpisodeData

function isPatentRecord(record: BaseRecord): record is PatentRecord {
  return record.type === 'patent'
}

describe('episode2.json スキーマ検証', () => {
  it('EpisodeData型のトップレベル構造に準拠する', () => {
    expect(data.episodeNumber).toBe(2)
    expect(data.title).toBe('二番煎じの味')
    expect(data.records).toBeInstanceOf(Array)
    expect(data.records).toHaveLength(7)
    expect(data.script).toBeDefined()
    expect(data.searchHints).toBeInstanceOf(Array)
  })

  it('全7レコードの管理IDが正しい', () => {
    const ids = data.records.map((r) => r.managementId)
    expect(ids).toEqual([
      'R-PT2-01',
      'R-PT2-02',
      'R-PT2-03',
      'R-PT2-04',
      'R-PT2-05',
      'R-PT2-06',
      'R-PTX-01',
    ])
  })

  it('全レコードがPatentRecordとして型安全にパースできる', () => {
    for (const record of data.records) {
      expect(record.type).toBe('patent')
      expect(isPatentRecord(record)).toBe(true)
      if (isPatentRecord(record)) {
        expect(record.ipcClassification).toBeTruthy()
        expect(record.claims).toBeTruthy()
        expect(record.specification).toBeDefined()
        expect(record.specification.technicalField).toBeTruthy()
        expect(record.specification.problem).toBeTruthy()
        expect(record.specification.solution).toBeTruthy()
      }
    }
  })

  it('全レコードがBaseRecordの必須フィールドを持つ', () => {
    for (const record of data.records) {
      expect(record.managementId).toBeTruthy()
      expect(record.displayId).toBeTruthy()
      expect(record.type).toBeTruthy()
      expect(record.title).toBeTruthy()
      expect(record.applicant).toBeTruthy()
      expect(record.filingDate).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(record.status).toBeTruthy()
      expect(record.episode).toBe(2)
      expect(['main', 'noise', 'dark', 'filler']).toContain(record.role)
      expect(record.substories).toBeInstanceOf(Array)
      expect(record.searchableKeywords).toBeInstanceOf(Array)
      expect(record.searchableKeywords.length).toBeGreaterThan(0)
      expect(record.references).toBeInstanceOf(Array)
    }
  })
})

describe('R-PT2-01: 血液検査値に基づく生薬配合比率の自動算出システム（main）', () => {
  const record = data.records.find((r) => r.managementId === 'R-PT2-01')!

  it('書誌事項がep2_records.mdと一致する', () => {
    expect(record.displayId).toBe('特許第6789012号')
    expect(record.title).toBe('血液検査値に基づく生薬配合比率の自動算出システム')
    expect(record.applicant).toBe('ファーマテック株式会社')
    expect(record.filingDate).toBe('2018-03-22')
    expect(record.registrationDate).toBe('2019-08-15')
    expect(record.status).toBe('登録')
    expect(record.role).toBe('main')
  })

  it('特許固有フィールドがep2_records.mdと一致する', () => {
    expect(isPatentRecord(record)).toBe(true)
    if (!isPatentRecord(record)) return
    expect(record.ipcClassification).toBe('G16H 20/10')
    expect(record.claims).toContain('血液検査値')
    expect(record.claims).toContain('生薬成分データベース')
    expect(record.claims).toContain('数理最適化モデル')
    expect(record.claims).toContain('調合指示を出力')
  })

  it('明細書の課題が「経験に依存しない客観的方法」を含む', () => {
    if (!isPatentRecord(record)) return
    expect(record.specification.problem).toContain('経験に依存しない')
  })

  it('searchableKeywordsがep2_records.mdの定義と一致する', () => {
    expect(record.searchableKeywords).toEqual(
      expect.arrayContaining([
        '生薬',
        '配合',
        '最適化',
        '漢方',
        '血液検査',
        'ファーマテック',
        '田所',
      ]),
    )
  })

  it('サブストーリーSS-04に参加している', () => {
    expect(record.substories).toEqual(['SS-04'])
  })
})

describe('R-PT2-02: 生薬抽出条件の温度制御方法（filler）', () => {
  const record = data.records.find((r) => r.managementId === 'R-PT2-02')!

  it('フィールド値がep2_records.mdと一致する', () => {
    expect(record.displayId).toBe('特許第6234567号')
    expect(record.applicant).toBe('漢方製薬工業株式会社')
    expect(record.filingDate).toBe('2015-07-10')
    expect(record.registrationDate).toBe('2017-02-28')
    expect(record.status).toBe('登録')
    expect(record.role).toBe('filler')
  })
})

describe('R-PT2-03, R-PT2-04: 田所誠一の関連特許（filler / SS-04）', () => {
  const r03 = data.records.find((r) => r.managementId === 'R-PT2-03')!
  const r04 = data.records.find((r) => r.managementId === 'R-PT2-04')!

  it('R-PT2-03の書誌事項が正しい', () => {
    expect(r03.displayId).toBe('特許第6890145号')
    expect(r03.applicant).toBe('ファーマテック株式会社')
    expect(r03.role).toBe('filler')
    expect(r03.substories).toEqual(['SS-04'])
  })

  it('R-PT2-04は公開状態で未登録', () => {
    expect(r04.displayId).toBe('特開2022-145678')
    expect(r04.status).toContain('公開')
    expect(r04.registrationDate).toBeUndefined()
    expect(r04.substories).toEqual(['SS-04'])
  })

  it('両方とも発明者に「田所」を含む検索キーワードを持つ', () => {
    expect(r03.searchableKeywords).toContain('田所')
    expect(r04.searchableKeywords).toContain('田所')
  })
})

describe('R-PT2-05, R-PT2-06: 消去法関連フィラー', () => {
  const r05 = data.records.find((r) => r.managementId === 'R-PT2-05')!
  const r06 = data.records.find((r) => r.managementId === 'R-PT2-06')!

  it('R-PT2-05は故障診断の消去法', () => {
    expect(r05.title).toContain('故障診断')
    expect(r05.searchableKeywords).toContain('消去法')
    expect(r05.role).toBe('filler')
  })

  it('R-PT2-06は材料選定の消去法', () => {
    expect(r06.title).toContain('材料選定')
    expect(r06.searchableKeywords).toContain('消去法')
    expect(r06.role).toBe('filler')
  })
})

describe('R-PTX-01: TSUKUMO特許（noise / B-02）', () => {
  const record = data.records.find((r) => r.managementId === 'R-PTX-01')!

  it('フィールド値がcross_episode_records.mdと一致する', () => {
    expect(record.displayId).toBe('特許第6845123号')
    expect(record.applicant).toBe('ツクモテクノロジーズ株式会社')
    expect(record.filingDate).toBe('2019-07-08')
    expect(record.registrationDate).toBe('2020-09-18')
    expect(record.status).toBe('登録')
    expect(record.role).toBe('noise')
    expect(record.noiseId).toBe('B-02')
    expect(record.substories).toEqual(['SS-01', 'SS-03'])
  })

  it('クレームに消去法的推論の4ステップを含む', () => {
    if (!isPatentRecord(record)) return
    expect(record.claims).toContain('タスク指示を受信')
    expect(record.claims).toContain('仮説を生成')
    expect(record.claims).toContain('反証された仮説を排除')
    expect(record.claims).toContain('残存した仮説を結果として出力')
  })

  it('searchableKeywordsに消去法・AI関連キーワードを含む', () => {
    expect(record.searchableKeywords).toEqual(
      expect.arrayContaining(['消去法', '推論', 'エージェント', 'ツクモ', 'TSUKUMO']),
    )
  })

  it('経過情報に名義変更イベントを含む', () => {
    if (!isPatentRecord(record)) return
    expect(record.prosecutionHistory).toBeDefined()
    const events = record.prosecutionHistory!.events
    const nameChange = events.find((e) => e.type === '名義変更')
    expect(nameChange).toBeDefined()
    expect(nameChange!.detail).toContain('パラゴンライセンシンググループ')
  })
})

describe('hypotheses: 仮説定義', () => {
  const hypotheses = data.hypotheses!

  it('3つの仮説が定義されている', () => {
    expect(hypotheses).toHaveLength(3)
  })

  it('仮説①「先行特許と同一」がcandidate状態', () => {
    const h1 = hypotheses.find((h) => h.id === 'hyp-ep2-01')!
    expect(h1.text).toContain('同一')
    expect(h1.status).toBe('candidate')
    expect(h1.unlockCondition).toBeUndefined()
  })

  it('仮説②「均等侵害」がcandidate状態', () => {
    const h2 = hypotheses.find((h) => h.id === 'hyp-ep2-02')!
    expect(h2.text).toContain('均等')
    expect(h2.status).toBe('candidate')
  })

  it('仮説③「独自の技術」がlocked状態で解放条件付き', () => {
    const h3 = hypotheses.find((h) => h.id === 'hyp-ep2-03')!
    expect(h3.text).toContain('独自')
    expect(h3.status).toBe('locked')
    expect(h3.unlockCondition).toEqual({
      requiredEvidenceIds: ['cmp-2-claims-mismatch'],
    })
  })

  it('各仮説にid, episodeId, text, statusが設定されている', () => {
    for (const h of hypotheses) {
      expect(h.id).toBeTruthy()
      expect(h.episodeId).toBe(2)
      expect(h.text).toBeTruthy()
      expect(['candidate', 'locked', 'eliminated']).toContain(h.status)
    }
  })
})

describe('eliminationPairings: 消去ペアリング', () => {
  const pairings = data.eliminationPairings!

  it('2つの消去ペアリングが定義されている', () => {
    expect(pairings).toHaveLength(2)
  })

  it('仮説①の消去: 構成要件対比結果', () => {
    const p1 = pairings.find((p) => p.hypothesisId === 'hyp-ep2-01')!
    expect(p1.factCardRecordId).toBe('cmp-2-claims-mismatch')
    expect(p1.factCardField).toBe('comparisonResult')
    expect(p1.feedbackText).toContain('不一致')
  })

  it('仮説②の消去: 明細書の課題意識', () => {
    const p2 = pairings.find((p) => p.hypothesisId === 'hyp-ep2-02')!
    expect(p2.factCardRecordId).toBe('R-PT2-01')
    expect(p2.factCardField).toBe('specification')
    expect(p2.feedbackText).toContain('課題')
  })

  it('仮説IDが hypotheses の ID と一致する', () => {
    const hypIds = new Set(data.hypotheses!.map((h) => h.id))
    for (const p of pairings) {
      expect(hypIds.has(p.hypothesisId)).toBe(true)
    }
  })
})

describe('comparisonDefinitions: 照合対比行', () => {
  const defs = data.comparisonDefinitions!

  it('2つの対比定義が存在する', () => {
    expect(defs).toHaveLength(2)
  })

  it('構成要件対比が6行定義されている', () => {
    const claims = defs.find((d) => d.id === 'cmpdef-ep2-claims')!
    expect(claims.rows).toHaveLength(6)
    expect(claims.resultCardTexts[0]).toContain('不一致')
  })

  it('発明者系譜対比が4行定義されている', () => {
    const inventor = defs.find((d) => d.id === 'cmpdef-ep2-inventor')!
    expect(inventor.rows).toHaveLength(4)
    expect(inventor.resultCardTexts[0]).toContain('データ駆動')
  })

  it('各対比行にid, fieldLabel, valueA, valueB, correctAnswerが設定されている', () => {
    const validAnswers: ComparisonAnswer[] = ['match', 'mismatch', 'unknown']
    for (const def of defs) {
      for (const row of def.rows) {
        expect(row.id).toBeTruthy()
        expect(row.fieldLabel).toBeTruthy()
        expect(typeof row.valueA).toBe('string')
        expect(typeof row.valueB).toBe('string')
        expect(validAnswers).toContain(row.correctAnswer)
      }
    }
  })
})

describe('rebuttalScenario: 反論シナリオ', () => {
  const scenario = data.rebuttalScenario!

  it('NPC主張テキストが設定されている', () => {
    expect(scenario.npcClaimText).toContain('伝統的')
    expect(scenario.npcClaimText).toContain('新規性')
  })

  it('矛盾候補が3箇所定義されている', () => {
    expect(scenario.claims).toHaveLength(3)
  })

  it('正答が1箇所「伝統的な」である', () => {
    const correctClaims = scenario.claims.filter((c) => c.isCorrect)
    expect(correctClaims).toHaveLength(1)
    expect(correctClaims[0].text).toBe('伝統的な')
  })

  it('証拠要件が単体モードで定義されている', () => {
    expect(scenario.evidenceRequirement.mode).toBe('single')
    expect(scenario.evidenceRequirement.requiredCardIds).toHaveLength(1)
  })

  it('ヒントテキストが段階別（3段階）に定義されている', () => {
    expect(scenario.hintTexts).toHaveLength(3)
    expect(scenario.hintTexts[0]).toBeTruthy()
  })

  it('協働展開テキストが定義されている', () => {
    expect(scenario.cooperativeText).toContain('先行技術')
  })
})

describe('searchHints: ヒントテキスト', () => {
  const hints = data.searchHints

  it('10件のヒントが定義されている', () => {
    expect(hints).toHaveLength(10)
  })

  it('各ヒントに必須フィールドが設定されている', () => {
    for (const h of hints) {
      expect(h.triggerId).toBeTruthy()
      expect(h.hintText).toBeTruthy()
      expect(typeof h.phase).toBe('number')
    }
  })

  it('フェーズ1, 2, 3のヒントが存在する', () => {
    const phases = new Set(hints.map((h) => h.phase))
    expect(phases.has(1)).toBe(true)
    expect(phases.has(2)).toBe(true)
    expect(phases.has(3)).toBe(true)
  })

  it('アイドルヒントと詰まり検知ヒントの両方が存在する', () => {
    const idleHints = hints.filter((h) => h.triggerId.includes('idle'))
    const stuckHints = hints.filter((h) => h.triggerId.includes('stuckDetection'))
    expect(idleHints.length).toBeGreaterThan(0)
    expect(stuckHints.length).toBeGreaterThan(0)
  })
})

describe('script: ノベルスクリプト', () => {
  const { scenes, startingSceneId, phaseTransitionTriggers } = data.script

  it('開始シーンIDが正しい', () => {
    expect(startingSceneId).toBe('ep2-opening')
  })

  it('フェーズ遷移トリガーが設定されている', () => {
    expect(phaseTransitionTriggers.toPhase2).toBe('ep2-breakthrough')
    expect(phaseTransitionTriggers.toEnding).toBe('ep2-truth')
  })

  it('全シーンにidとlinesが設定されている', () => {
    for (const scene of scenes) {
      expect(scene.id).toBeTruthy()
      expect(scene.lines).toBeInstanceOf(Array)
      expect(scene.lines.length).toBeGreaterThan(0)
    }
  })

  it('各台詞にspeakerとtextが設定されている', () => {
    for (const scene of scenes) {
      for (const line of scene.lines) {
        expect(line.speaker).toBeTruthy()
        expect(line.text).toBeTruthy()
      }
    }
  })

  it('依頼人の「当たり前」台詞が複数回出現する', () => {
    let count = 0
    for (const scene of scenes) {
      for (const line of scene.lines) {
        if (line.text.includes('当たり前')) count++
      }
    }
    expect(count).toBeGreaterThanOrEqual(2)
  })

  it('フェーズ遷移シーンがシーン一覧に存在する', () => {
    const sceneIds = new Set(scenes.map((s) => s.id))
    expect(sceneIds.has('ep2-breakthrough')).toBe(true)
    expect(sceneIds.has('ep2-truth')).toBe(true)
  })
})
