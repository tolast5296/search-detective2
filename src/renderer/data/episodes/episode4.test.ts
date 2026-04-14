import { describe, it, expect } from 'vitest'
import type { EpisodeData } from '@common/ipc-types'
import type { DesignRecord, BaseRecord } from '@common/types/records'
import type { ComparisonAnswer } from '@common/game-types'
import episode4 from './episode4.json'

const data = episode4 as unknown as EpisodeData

function isDesignRecord(record: BaseRecord): record is DesignRecord {
  return record.type === 'design'
}

describe('episode4.json スキーマ検証', () => {
  it('EpisodeData型のトップレベル構造に準拠する', () => {
    expect(data.episodeNumber).toBe(4)
    expect(data.title).toBe('もうひとつの顔')
    expect(data.records).toBeInstanceOf(Array)
    expect(data.records).toHaveLength(7)
    expect(data.script).toBeDefined()
    expect(data.searchHints).toBeInstanceOf(Array)
  })

  it('全7レコードの管理IDが正しい', () => {
    const ids = data.records.map((r) => r.managementId)
    expect(ids).toEqual([
      'R-DS4-02',
      'R-DS4-03',
      'R-DS4-04',
      'R-DS4-05',
      'R-DS4-06',
      'R-DSX-01',
      'R-DSX-02',
    ])
  })

  it('全レコードがDesignRecordとして型安全にパースできる', () => {
    for (const record of data.records) {
      expect(record.type).toBe('design')
      expect(isDesignRecord(record)).toBe(true)
      if (isDesignRecord(record)) {
        expect(record.article).toBeDefined()
        expect(record.designClassification).toBeDefined()
        expect(record.imageRef).toBeDefined()
        expect(typeof record.isPartialDesign).toBe('boolean')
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
      expect(record.episode).toBe(4)
      expect(['main', 'noise', 'dark', 'filler']).toContain(record.role)
      expect(record.substories).toBeInstanceOf(Array)
      expect(record.searchableKeywords).toBeInstanceOf(Array)
      expect(record.searchableKeywords.length).toBeGreaterThan(0)
      expect(record.references).toBeInstanceOf(Array)
    }
  })
})

describe('R-DS4-02: キャラクター型食卓用コップ（main）', () => {
  const record = data.records.find((r) => r.managementId === 'R-DS4-02')!

  it('書誌事項がep4_records.mdと一致する', () => {
    expect(record.displayId).toBe('意匠登録第1680234号')
    expect(record.title).toBe('キャラクター型食卓用コップ')
    expect(record.applicant).toBe('中村 拓真（個人）')
    expect(record.filingDate).toBe('2021-09-10')
    expect(record.registrationDate).toBe('2022-06-15')
    expect(record.status).toBe('登録')
    expect(record.role).toBe('main')
  })

  it('意匠固有フィールドがep4_records.mdと一致する', () => {
    expect(isDesignRecord(record)).toBe(true)
    if (!isDesignRecord(record)) return
    expect(record.article).toBe('キャラクター型食卓用コップ')
    expect(record.designClassification).toContain('07-06')
    expect(record.isPartialDesign).toBe(true)
    expect(record.partialDesignNote).toContain('座りポーズ')
    expect(record.partialDesignNote).toContain('破線')
    expect(record.relatedDesignOf).toBe('R-DS4-05')
  })

  it('関連意匠参照が本意匠R-DS4-05を指す', () => {
    const ref = record.references.find((r) => r.targetId === 'R-DS4-05')
    expect(ref).toBeDefined()
    expect(ref!.type).toBe('relatedDesign')
  })
})

describe('R-DS4-05: キャラクターフィギュア〈まるお〉（本意匠）', () => {
  const record = data.records.find((r) => r.managementId === 'R-DS4-05')!

  it('書誌事項がep4_records.mdと一致する', () => {
    expect(record.displayId).toBe('意匠登録第1502345号')
    expect(record.title).toBe('キャラクターフィギュア〈まるお〉')
    expect(record.applicant).toBe('中村 拓真（個人）')
    expect(record.filingDate).toBe('2014-03-15')
    expect(record.registrationDate).toBe('2015-01-20')
    expect(record.role).toBe('main')
  })

  it('創作者に藤原と中村の両名が記載されている', () => {
    expect(isDesignRecord(record)).toBe(true)
    if (!isDesignRecord(record)) return
    expect(record.creator).toContain('藤原 彩')
    expect(record.creator).toContain('中村 拓真')
  })

  it('部分意匠ではない（本意匠）', () => {
    if (!isDesignRecord(record)) return
    expect(record.isPartialDesign).toBe(false)
  })
})

describe('R-DS4-06: キャラクター型加湿器（filler）', () => {
  const record = data.records.find((r) => r.managementId === 'R-DS4-06')!

  it('フィールド値がep4_records.mdと一致する', () => {
    expect(record.displayId).toBe('意匠登録第1698765号')
    expect(record.applicant).toBe('株式会社モイスチャーデザイン')
    expect(record.role).toBe('filler')
  })
})

describe('R-DSX-01, R-DSX-02: TSUKUMO アバター（noise）', () => {
  const dsx01 = data.records.find((r) => r.managementId === 'R-DSX-01')!
  const dsx02 = data.records.find((r) => r.managementId === 'R-DSX-02')!

  it('R-DSX-01がB-04伏線ノイズレコードである', () => {
    expect(dsx01.role).toBe('noise')
    expect(dsx01.noiseId).toBe('B-04')
    expect(dsx01.substories).toEqual(['SS-01'])
    expect(dsx01.applicant).toBe('ツクモテクノロジーズ株式会社')
  })

  it('R-DSX-02がB-05伏線ノイズレコードである', () => {
    expect(dsx02.role).toBe('noise')
    expect(dsx02.noiseId).toBe('B-05')
    expect(dsx02.substories).toEqual(['SS-01'])
  })

  it('R-DSX-02がR-DSX-01の関連意匠である', () => {
    if (!isDesignRecord(dsx02)) return
    expect(dsx02.relatedDesignOf).toBe('R-DSX-01')
  })
})

describe('hypotheses: 仮説定義', () => {
  const hypotheses = data.hypotheses!

  it('5つの仮説が定義されている', () => {
    expect(hypotheses).toHaveLength(5)
  })

  it('仮説①「中村が藤原のアバターを盗用した」がcandidate状態', () => {
    const h1 = hypotheses.find((h) => h.id === 'hyp-ep4-01')!
    expect(h1.text).toContain('盗用')
    expect(h1.status).toBe('candidate')
  })

  it('仮説②「藤原が意識的に模倣した」がcandidate状態', () => {
    const h2 = hypotheses.find((h) => h.id === 'hyp-ep4-02')!
    expect(h2.text).toContain('模倣')
    expect(h2.status).toBe('candidate')
  })

  it('仮説③「無意識に影響された」がcandidate状態', () => {
    const h3 = hypotheses.find((h) => h.id === 'hyp-ep4-03')!
    expect(h3.text).toContain('無意識')
    expect(h3.status).toBe('candidate')
  })

  it('仮説④「偶然の一致」がcandidate状態', () => {
    const h4 = hypotheses.find((h) => h.id === 'hyp-ep4-04')!
    expect(h4.text).toContain('偶然')
    expect(h4.status).toBe('candidate')
  })

  it('仮説⑤「共同創作歴がある」がlocked状態で解放条件付き', () => {
    const h5 = hypotheses.find((h) => h.id === 'hyp-ep4-05')!
    expect(h5.text).toContain('共同創作')
    expect(h5.status).toBe('locked')
    expect(h5.unlockCondition).toBeDefined()
    expect(h5.unlockCondition!.requiredEvidenceIds).toContain('cmp-4-partial-face')
  })

  it('各仮説にid, episodeId, text, statusが設定されている', () => {
    for (const h of hypotheses) {
      expect(h.id).toBeTruthy()
      expect(h.episodeId).toBe(4)
      expect(h.text).toBeTruthy()
      expect(['candidate', 'locked', 'eliminated']).toContain(h.status)
    }
  })
})

describe('eliminationPairings: 消去ペアリング', () => {
  const pairings = data.eliminationPairings!

  it('4つの消去ペアリングが定義されている', () => {
    expect(pairings).toHaveLength(4)
  })

  it('仮説②の消去: 分類障壁', () => {
    const p = pairings.find((p) => p.hypothesisId === 'hyp-ep4-02')!
    expect(p.feedbackText).toContain('分類')
  })

  it('仮説①③の消去: 時系列', () => {
    const p1 = pairings.find((p) => p.hypothesisId === 'hyp-ep4-01')!
    expect(p1.feedbackText).toContain('時系列')

    const p3 = pairings.find((p) => p.hypothesisId === 'hyp-ep4-03')!
    expect(p3.feedbackText).toContain('商店街')
  })

  it('仮説④の消去: 共同創作の確認', () => {
    const p4 = pairings.find((p) => p.hypothesisId === 'hyp-ep4-04')!
    expect(p4.feedbackText).toContain('否定')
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

  it('3つの対比定義が存在する', () => {
    expect(defs).toHaveLength(3)
  })

  it('ビジュアル対比（顔の造形）が6行定義されている', () => {
    const visual = defs.find((d) => d.id === 'cmpdef-ep4-visual-face')!
    expect(visual.rows).toHaveLength(6)
    expect(visual.resultCardTexts[0]).toContain('顔の造形')
  })

  it('ビジュアル対比にvisualModeが設定されている', () => {
    const visual = defs.find((d) => d.id === 'cmpdef-ep4-visual-face')!
    expect(visual.visualMode).toBeDefined()
    expect(visual.visualMode!.leftImageRef).toContain('fujiwara')
    expect(visual.visualMode!.rightImageRefs).toHaveLength(3)
  })

  it('部分意匠パターン対比が6行定義されている', () => {
    const partial = defs.find((d) => d.id === 'cmpdef-ep4-partial-face')!
    expect(partial.rows).toHaveLength(6)
    expect(partial.resultCardTexts[0]).toContain('破線')
  })

  it('創作者フィールド対比が4行定義されている', () => {
    const creator = defs.find((d) => d.id === 'cmpdef-ep4-creator-field')!
    expect(creator.rows).toHaveLength(4)
    expect(creator.resultCardTexts[0]).toContain('共同創作者')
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
    expect(scenario.npcClaimText).toContain('模倣')
  })

  it('矛盾候補が4箇所定義されている', () => {
    expect(scenario.claims).toHaveLength(4)
  })

  it('正答が1箇所「他人の」である', () => {
    const correctClaims = scenario.claims.filter((c) => c.isCorrect)
    expect(correctClaims).toHaveLength(1)
    expect(correctClaims[0].text).toBe('他人の')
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
    expect(scenario.cooperativeText).toContain('共同創作者')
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
  const script = data.script

  it('シーンが10個定義されている', () => {
    expect(script.scenes).toHaveLength(10)
  })

  it('開始シーンIDが正しい', () => {
    expect(script.startingSceneId).toBe('ep4-opening')
  })

  it('フェーズ遷移トリガーが定義されている', () => {
    expect(script.phaseTransitionTriggers.toPhase2).toBe('ep4-breakthrough')
    expect(script.phaseTransitionTriggers.toEnding).toBe('ep4-truth')
  })

  it('全シーンにid, linesが設定されている', () => {
    for (const scene of script.scenes) {
      expect(scene.id).toBeTruthy()
      expect(scene.lines).toBeInstanceOf(Array)
      expect(scene.lines.length).toBeGreaterThan(0)
    }
  })

  it('全台詞行にspeaker, textが設定されている', () => {
    for (const scene of script.scenes) {
      for (const line of scene.lines) {
        expect(line.speaker).toBeTruthy()
        expect(line.text).toBeTruthy()
      }
    }
  })

  it('フェーズ遷移シーンIDが実際のシーンIDに含まれる', () => {
    const sceneIds = new Set(script.scenes.map((s) => s.id))
    expect(sceneIds.has(script.phaseTransitionTriggers.toPhase2)).toBe(true)
    expect(sceneIds.has(script.phaseTransitionTriggers.toEnding)).toBe(true)
  })
})
