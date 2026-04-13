import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { SearchPane } from './SearchPane'
import { useSearchStore } from '@renderer/stores/searchStore'
import { useGameStore } from '@renderer/stores/gameStore'
import type { IPCResult, EpisodeData } from '@common/ipc-types'
import type { TrademarkRecord } from '@common/types/records'

const ep1Records: TrademarkRecord[] = [
  {
    managementId: 'R-TM1-01',
    displayId: '商願2024-048215',
    type: 'trademark',
    title: '九十九屋',
    applicant: '山瀬 彩（個人）',
    filingDate: '2024-04-15',
    status: '審査中',
    episode: 1,
    role: 'main',
    substories: [],
    searchableKeywords: ['つくも', '九十九屋', '九十九', '山瀬', '菓子', '和菓子'],
    references: [],
    markText: '九十九屋',
    niceClassification: [30],
    designatedGoods:
      '和生菓子、半生菓子、干菓子、餅菓子、まんじゅう、どら焼き、大福餅、羊羹、煎餅、焼菓子、洋菓子、パン',
  },
  {
    managementId: 'R-TM1-02',
    displayId: '登録第6890123号',
    type: 'trademark',
    title: '九十九里の風',
    applicant: '九十九里観光協会',
    filingDate: '2019-06-20',
    registrationDate: '2020-04-08',
    status: '登録',
    episode: 1,
    role: 'filler',
    substories: [],
    searchableKeywords: ['つくも', '九十九', '九十九里'],
    references: [],
    markText: '九十九里の風',
    niceClassification: [43],
    designatedGoods: '飲食物の提供、宿泊施設の提供',
  },
  {
    managementId: 'R-TM1-03',
    displayId: '登録第6345678号',
    type: 'trademark',
    title: 'つくも堂',
    applicant: '有限会社つくも堂',
    filingDate: '2017-11-08',
    registrationDate: '2019-01-15',
    status: '登録',
    episode: 1,
    role: 'filler',
    substories: [],
    searchableKeywords: ['つくも', 'つくも堂'],
    references: [],
    markText: 'つくも堂',
    niceClassification: [16],
    designatedGoods: '書籍、雑誌、印刷物',
  },
  {
    managementId: 'R-TMX-01',
    displayId: '登録第6501234号',
    type: 'trademark',
    title: 'TSUKUMO',
    applicant: 'ツクモテクノロジーズ株式会社',
    filingDate: '2020-03-15',
    registrationDate: '2020-12-22',
    status: '登録',
    episode: 1,
    role: 'noise',
    noiseId: 'B-01',
    substories: ['SS-01'],
    searchableKeywords: ['つくも', 'ツクモ', 'TSUKUMO'],
    references: [],
    markText: 'TSUKUMO',
    niceClassification: [9, 42],
    designatedGoods: 'AIソフトウェア',
  },
]

function mockApi() {
  const episodeData: EpisodeData = {
    episodeNumber: 1,
    title: '看板娘の名前',
    records: ep1Records,
    script: {
      scenes: [],
      startingSceneId: 'ep1-opening',
      phaseTransitionTriggers: { toPhase2: 'ep1-phase2', toEnding: 'ep1-ending' },
    },
    searchHints: [],
  }
  const api = {
    episodeLoad: vi
      .fn<() => Promise<IPCResult<EpisodeData>>>()
      .mockResolvedValue({ success: true, data: episodeData }),
    saveList: vi.fn().mockResolvedValue({ success: true, data: [] }),
    saveWrite: vi.fn().mockResolvedValue({ success: true, data: undefined }),
    saveRead: vi.fn().mockResolvedValue({ success: true, data: null }),
    saveDelete: vi.fn().mockResolvedValue({ success: true, data: undefined }),
    getVersion: vi.fn().mockResolvedValue({ success: true, data: '1.0.0' }),
    quit: vi.fn(),
    episodeProgress: vi.fn().mockResolvedValue({ success: true, data: null }),
    onSaveLoaded: vi.fn(),
    removeAllListeners: vi.fn(),
  }
  Object.defineProperty(window, 'api', { value: api, writable: true, configurable: true })
  return api
}

describe('SearchPane', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useSearchStore.setState(useSearchStore.getInitialState(), true)
    useGameStore.setState(useGameStore.getInitialState(), true)
  })

  it('visible=false のとき何も表示しない', () => {
    mockApi()
    const { container } = render(<SearchPane visible={false} />)
    expect(container.querySelector('.search-pane')).toBeNull()
  })

  it('visible=true のとき検索フォームが表示される', () => {
    mockApi()
    render(<SearchPane visible={true} />)
    expect(screen.getByLabelText('キーワード')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'クリア' })).toBeInTheDocument()
  })

  it('エピソード読み込み時にレコードがストアに設定される', async () => {
    const api = mockApi()
    render(<SearchPane visible={true} />)

    await waitFor(() => {
      expect(api.episodeLoad).toHaveBeenCalledWith(1)
    })

    await waitFor(() => {
      expect(useSearchStore.getState().allRecords).toHaveLength(4)
    })
  })

  it('検索フォーム入力→検索実行→結果一覧表示→レコード選択→詳細表示の一連のフロー', async () => {
    mockApi()
    render(<SearchPane visible={true} />)

    // エピソードロード完了を待つ
    await waitFor(() => {
      expect(useSearchStore.getState().allRecords).toHaveLength(4)
    })

    // キーワード入力
    const keywordInput = screen.getByLabelText('キーワード')
    fireEvent.change(keywordInput, { target: { value: 'つくも' } })

    // 検索実行（フォームに入力があるので submit ボタンの accessible name は "検索"）
    const form = screen.getByLabelText('キーワード').closest('form')!
    fireEvent.submit(form)

    // 結果一覧に4件表示
    await waitFor(() => {
      expect(screen.getByText(/4件/)).toBeInTheDocument()
    })
    expect(screen.getByText('九十九屋')).toBeInTheDocument()

    // レコード選択
    fireEvent.click(screen.getByText('九十九屋').closest('[role="button"]')!)

    // 詳細表示を確認 — displayIdはResultRowとRecordDetailの両方に表示される
    await waitFor(() => {
      expect(screen.getAllByText('商願2024-048215').length).toBeGreaterThanOrEqual(2)
    })
    // 商標詳細のタブが表示される
    expect(screen.getByRole('tab', { name: '書誌事項' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: '指定商品・区分' })).toBeInTheDocument()
  })

  it('レコード未選択時に案内文が表示される', async () => {
    mockApi()
    render(<SearchPane visible={true} />)

    await waitFor(() => {
      expect(useSearchStore.getState().allRecords).toHaveLength(4)
    })

    expect(screen.getByText('レコードを選択してください')).toBeInTheDocument()
  })
})
