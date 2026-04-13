import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { RecordDetail } from './RecordDetail'
import type { TrademarkRecord, PatentRecord, DesignRecord } from '@common/types/records'

const trademarkRecord: TrademarkRecord = {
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
  searchableKeywords: ['つくも'],
  references: [],
  markText: '九十九屋',
  niceClassification: [30],
  designatedGoods:
    '和生菓子、半生菓子、干菓子、餅菓子、まんじゅう、どら焼き、大福餅、羊羹、煎餅、焼菓子、洋菓子、パン',
}

const patentRecord: PatentRecord = {
  managementId: 'R-PT1-01',
  displayId: '特願2024-000001',
  type: 'patent',
  title: 'テスト特許',
  applicant: 'テスト出願人',
  filingDate: '2024-01-01',
  status: '審査中',
  episode: 1,
  role: 'filler',
  substories: [],
  searchableKeywords: [],
  references: [],
  ipcClassification: 'G06Q30/07',
  claims: 'テストクレーム',
  specification: {
    technicalField: 'テスト分野',
    problem: 'テスト課題',
    solution: 'テスト解決',
  },
}

const designRecord: DesignRecord = {
  managementId: 'R-DS1-01',
  displayId: '意願2024-000001',
  type: 'design',
  title: 'テスト意匠',
  applicant: 'テスト出願人',
  filingDate: '2024-01-01',
  status: '登録',
  episode: 1,
  role: 'filler',
  substories: [],
  searchableKeywords: [],
  references: [],
  article: 'テスト物品',
  designClassification: 'D1-100',
  imageRef: 'test.png',
  isPartialDesign: false,
}

const defaultProps = {
  activeTab: 'bibliography',
  onTabChange: vi.fn(),
  onPin: vi.fn(),
}

describe('RecordDetail', () => {
  describe('商標レコード表示', () => {
    it('書誌事項サマリが表示される', () => {
      const { container } = render(<RecordDetail record={trademarkRecord} {...defaultProps} />)
      const header = container.querySelector('.record-detail__header')!
      expect(header.querySelector('.badge')).toHaveTextContent('商標')
      expect(header.querySelector('.record-detail__display-id')).toHaveTextContent(
        '商願2024-048215',
      )
      expect(header.querySelector('.record-detail__title')).toHaveTextContent('九十九屋')
      expect(header.querySelector('.record-detail__applicant')).toHaveTextContent('山瀬 彩（個人）')
    })

    it('書誌タブでフィールドが表示される', () => {
      render(<RecordDetail record={trademarkRecord} {...defaultProps} />)
      expect(screen.getByText('出願日')).toBeInTheDocument()
      expect(screen.getAllByText('2024-04-15')).toHaveLength(2) // ヘッダーとフィールド
      expect(screen.getAllByText('審査中')).toHaveLength(2) // ヘッダーとフィールド
    })

    it('指定商品・区分タブで区分バッジとリストが表示される', () => {
      render(
        <RecordDetail record={trademarkRecord} {...defaultProps} activeTab="designatedGoods" />,
      )
      expect(screen.getByText('30')).toBeInTheDocument()
      expect(screen.getByText(/和生菓子/)).toBeInTheDocument()
    })

    it('ピン留めボタン押下時にonPinが呼ばれる', () => {
      const onPin = vi.fn()
      render(<RecordDetail record={trademarkRecord} {...defaultProps} onPin={onPin} />)
      // aria-label に "ピン留め" を含むボタンを取得
      const pinButtons = screen
        .getAllByRole('button')
        .filter((btn) => btn.getAttribute('aria-label')?.includes('ピン留め'))
      expect(pinButtons.length).toBeGreaterThan(0)
      fireEvent.click(pinButtons[0])
      expect(onPin).toHaveBeenCalled()
    })

    it('prosecutionHistoryがない場合は経過情報タブが非表示', () => {
      render(<RecordDetail record={trademarkRecord} {...defaultProps} />)
      expect(screen.queryByText('経過情報')).not.toBeInTheDocument()
    })

    it('タブ切替でonTabChangeが呼ばれる', () => {
      const onTabChange = vi.fn()
      render(<RecordDetail record={trademarkRecord} {...defaultProps} onTabChange={onTabChange} />)
      fireEvent.click(screen.getByText('指定商品・区分'))
      expect(onTabChange).toHaveBeenCalledWith('designatedGoods')
    })
  })

  describe('特許レコード（スタブ表示）', () => {
    it('特許バッジが表示される', () => {
      render(<RecordDetail record={patentRecord} {...defaultProps} />)
      expect(screen.getByText('特許')).toBeInTheDocument()
    })

    it('4タブ構成でスタブ表示される', () => {
      render(<RecordDetail record={patentRecord} {...defaultProps} />)
      expect(screen.getByText('書誌事項')).toBeInTheDocument()
      expect(screen.getByText('特許請求の範囲')).toBeInTheDocument()
      expect(screen.getByText('明細書')).toBeInTheDocument()
      expect(screen.getByText('経過情報')).toBeInTheDocument()
    })

    it('スタブコンテンツが表示される', () => {
      render(<RecordDetail record={patentRecord} {...defaultProps} />)
      expect(screen.getByText(/後続マイルストーン/)).toBeInTheDocument()
    })
  })

  describe('意匠レコード（スタブ表示）', () => {
    it('意匠バッジが表示される', () => {
      render(<RecordDetail record={designRecord} {...defaultProps} />)
      expect(screen.getByText('意匠')).toBeInTheDocument()
    })

    it('4タブ構成でスタブ表示される', () => {
      render(<RecordDetail record={designRecord} {...defaultProps} />)
      expect(screen.getByText('書誌事項')).toBeInTheDocument()
      expect(screen.getByText('意匠画像')).toBeInTheDocument()
      expect(screen.getByText('分類')).toBeInTheDocument()
      expect(screen.getByText('経過情報')).toBeInTheDocument()
    })
  })
})
