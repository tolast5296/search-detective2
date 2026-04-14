import { describe, it, expect } from 'vitest'
import { determineHintLevel, selectHintText, detectStuck, getHintForState } from './hintSystem'
import type { HintContext, StuckThreshold } from '@common/types/hint'
import type { EpisodeProgressState, PhaseState } from '@common/game-types'
import type { SearchHint } from '@common/ipc-types'

describe('determineHintLevel', () => {
  describe('相棒モード (partner)', () => {
    it('0秒: レベル0を返す', () => {
      expect(determineHintLevel(0, 'partner')).toBe(0)
    })

    it('29秒: レベル0を返す', () => {
      expect(determineHintLevel(29, 'partner')).toBe(0)
    })

    it('30秒: レベル1を返す', () => {
      expect(determineHintLevel(30, 'partner')).toBe(1)
    })

    it('59秒: レベル1を返す', () => {
      expect(determineHintLevel(59, 'partner')).toBe(1)
    })

    it('60秒: レベル2を返す', () => {
      expect(determineHintLevel(60, 'partner')).toBe(2)
    })

    it('120秒: レベル2を返す', () => {
      expect(determineHintLevel(120, 'partner')).toBe(2)
    })

    it('負の値: レベル0を返す', () => {
      expect(determineHintLevel(-5, 'partner')).toBe(0)
    })
  })

  describe('自力モード (solo)', () => {
    it('0秒: レベル0を返す', () => {
      expect(determineHintLevel(0, 'solo')).toBe(0)
    })

    it('29秒: レベル0を返す', () => {
      expect(determineHintLevel(29, 'solo')).toBe(0)
    })

    it('30秒: レベル1を返す（独り言レベルまで）', () => {
      expect(determineHintLevel(30, 'solo')).toBe(1)
    })

    it('60秒: レベル1を返す（レベル2以上には上がらない）', () => {
      expect(determineHintLevel(60, 'solo')).toBe(1)
    })

    it('120秒: レベル1を返す', () => {
      expect(determineHintLevel(120, 'solo')).toBe(1)
    })
  })

  describe('ノーヒントモード (none)', () => {
    it('0秒: レベル0を返す', () => {
      expect(determineHintLevel(0, 'none')).toBe(0)
    })

    it('60秒: レベル0を返す', () => {
      expect(determineHintLevel(60, 'none')).toBe(0)
    })

    it('120秒: レベル0を返す', () => {
      expect(determineHintLevel(120, 'none')).toBe(0)
    })
  })

  describe('指導モード (guided)', () => {
    it('0秒: レベル0を返す', () => {
      expect(determineHintLevel(0, 'guided')).toBe(0)
    })

    it('14秒: レベル0を返す', () => {
      expect(determineHintLevel(14, 'guided')).toBe(0)
    })

    it('15秒: レベル2を返す', () => {
      expect(determineHintLevel(15, 'guided')).toBe(2)
    })

    it('60秒: レベル2を返す', () => {
      expect(determineHintLevel(60, 'guided')).toBe(2)
    })
  })
})

describe('selectHintText', () => {
  const basePhase: PhaseState = {
    phase: 2,
    subPhase: null,
    isPlayerControlActive: true,
    currentEpisode: 1,
    playerChoice: null,
  }

  const baseContext: HintContext = {
    currentPhase: basePhase,
    discoveredCount: 2,
    viewedCount: 3,
    lastHintLevel: 0,
  }

  const sampleHints: SearchHint[] = [
    { triggerId: 'ep1-idle-level-1', hintText: '独り言ヒント', phase: 2 },
    { triggerId: 'ep1-idle-level-2', hintText: '具体ヒント', phase: 2 },
    { triggerId: 'ep1-wrongAnswer-level-1', hintText: '誤答ヒント1', phase: 2 },
    { triggerId: 'ep1-stuckDetection-level-2', hintText: '詰まりヒント', phase: 2 },
    { triggerId: 'ep1-idle-level-1-b', hintText: '独り言ヒントB', phase: 1 },
  ]

  it('レベル0ではヒントテキストを返さない', () => {
    expect(selectHintText(0, 'idle', sampleHints, baseContext)).toBe('')
  })

  it('レベル1 + idle でフェーズ2のidleヒントを選択する', () => {
    const result = selectHintText(1, 'idle', sampleHints, baseContext, 0)
    expect(result).toBe('独り言ヒント')
  })

  it('レベル2 + idle で具体ヒントを選択する', () => {
    const result = selectHintText(2, 'idle', sampleHints, baseContext, 0)
    expect(result).toBe('具体ヒント')
  })

  it('wrongAnswer タイプでマッチするヒントを選択する', () => {
    const result = selectHintText(1, 'wrongAnswer', sampleHints, baseContext, 0)
    expect(result).toBe('誤答ヒント1')
  })

  it('stuckDetection タイプでマッチするヒントを選択する', () => {
    const result = selectHintText(2, 'stuckDetection', sampleHints, baseContext, 0)
    expect(result).toBe('詰まりヒント')
  })

  it('フェーズ1のヒントはフェーズ2のコンテキストで返されない', () => {
    const result = selectHintText(1, 'idle', sampleHints, baseContext, 0)
    expect(result).not.toBe('独り言ヒントB')
  })

  it('空のヒント配列では空文字列を返す', () => {
    expect(selectHintText(1, 'idle', [], baseContext)).toBe('')
  })

  it('randomValueでバリエーション選択が変わる', () => {
    const hints: SearchHint[] = [
      { triggerId: 'ep1-idle-level-1-a', hintText: 'ヒントA', phase: 2 },
      { triggerId: 'ep1-idle-level-1-b', hintText: 'ヒントB', phase: 2 },
    ]
    const resultA = selectHintText(1, 'idle', hints, baseContext, 0)
    const resultB = selectHintText(1, 'idle', hints, baseContext, 0.99)
    expect(resultA).toBe('ヒントA')
    expect(resultB).toBe('ヒントB')
  })
})

describe('detectStuck', () => {
  const thresholds: StuckThreshold = {
    minElapsedSeconds: 120,
    minProgressDelta: 2,
  }

  const baseProgress: EpisodeProgressState = {
    discoveredRecordIds: [],
    viewedRecordIds: [],
    viewedForeshadowingIds: [],
    autonomousStepsCompleted: 0,
    playTimeSeconds: 0,
  }

  it('経過時間が閾値未満の場合はfalseを返す', () => {
    expect(detectStuck(baseProgress, 60, thresholds)).toBe(false)
  })

  it('経過時間が閾値以上かつ進捗不足の場合はtrueを返す', () => {
    expect(detectStuck(baseProgress, 120, thresholds)).toBe(true)
  })

  it('進捗が十分な場合はfalseを返す', () => {
    const progress: EpisodeProgressState = {
      ...baseProgress,
      discoveredRecordIds: ['R1', 'R2'],
    }
    expect(detectStuck(progress, 120, thresholds)).toBe(false)
  })

  it('進捗が閾値ぎりぎり不足の場合はtrueを返す', () => {
    const progress: EpisodeProgressState = {
      ...baseProgress,
      discoveredRecordIds: ['R1'],
    }
    expect(detectStuck(progress, 120, thresholds)).toBe(true)
  })
})

describe('getHintForState', () => {
  const basePhase: PhaseState = {
    phase: 2,
    subPhase: null,
    isPlayerControlActive: true,
    currentEpisode: 1,
    playerChoice: null,
  }

  const baseContext: HintContext = {
    currentPhase: basePhase,
    discoveredCount: 2,
    viewedCount: 3,
    lastHintLevel: 0,
  }

  const sampleHints: SearchHint[] = [
    { triggerId: 'ep1-idle-level-1', hintText: '独り言ヒント', phase: 2 },
    { triggerId: 'ep1-idle-level-2', hintText: '具体ヒント', phase: 2 },
  ]

  describe('noneモード', () => {
    it('ヒントが一切返されない', () => {
      expect(getHintForState('none', 1, 'idle', sampleHints, baseContext)).toBeNull()
    })

    it('レベル2でもnullを返す', () => {
      expect(getHintForState('none', 2, 'idle', sampleHints, baseContext)).toBeNull()
    })
  })

  describe('soloモード', () => {
    it('レベル1のヒントは返される', () => {
      const result = getHintForState('solo', 1, 'idle', sampleHints, baseContext, 0)
      expect(result).toBe('独り言ヒント')
    })

    it('レベル2以上のヒントはnullを返す', () => {
      expect(getHintForState('solo', 2, 'idle', sampleHints, baseContext)).toBeNull()
    })

    it('レベル3のヒントもnullを返す', () => {
      expect(getHintForState('solo', 3, 'idle', sampleHints, baseContext)).toBeNull()
    })
  })

  describe('partnerモード', () => {
    it('レベル1のヒントが返される', () => {
      const result = getHintForState('partner', 1, 'idle', sampleHints, baseContext, 0)
      expect(result).toBe('独り言ヒント')
    })

    it('レベル2のヒントが返される', () => {
      const result = getHintForState('partner', 2, 'idle', sampleHints, baseContext, 0)
      expect(result).toBe('具体ヒント')
    })
  })

  it('レベル0ではnullを返す', () => {
    expect(getHintForState('partner', 0, 'idle', sampleHints, baseContext)).toBeNull()
  })
})
