import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ResultRow } from './ResultRow'
import type { ResultItem } from '@common/types/search'

const sampleRecord: ResultItem = {
  managementId: 'R-TM1-01',
  displayId: '商願2024-048215',
  type: 'trademark',
  title: '九十九屋',
  applicant: '山瀬 彩（個人）',
  filingDate: '2024-04-15',
  status: '審査中',
}

describe('ResultRow', () => {
  it('3行構成で表示される: 種別Badge+表示ID / タイトル / 出願人+出願日+状態', () => {
    render(<ResultRow record={sampleRecord} isSelected={false} onClick={vi.fn()} />)

    expect(screen.getByText('商標')).toBeInTheDocument()
    expect(screen.getByText('商願2024-048215')).toBeInTheDocument()
    expect(screen.getByText('九十九屋')).toBeInTheDocument()
    expect(screen.getByText(/山瀬 彩（個人）/)).toBeInTheDocument()
    expect(screen.getByText(/2024-04-15/)).toBeInTheDocument()
    expect(screen.getByText(/審査中/)).toBeInTheDocument()
  })

  it('クリック時にonClickが正しいmanagementIdで呼ばれる', () => {
    const onClick = vi.fn()
    render(<ResultRow record={sampleRecord} isSelected={false} onClick={onClick} />)

    fireEvent.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledWith('R-TM1-01')
  })

  it('Enterキーでも選択できる', () => {
    const onClick = vi.fn()
    render(<ResultRow record={sampleRecord} isSelected={false} onClick={onClick} />)

    fireEvent.keyDown(screen.getByRole('button'), { key: 'Enter' })
    expect(onClick).toHaveBeenCalledWith('R-TM1-01')
  })

  it('選択中のResultRowにselectedクラスが付与される', () => {
    render(<ResultRow record={sampleRecord} isSelected={true} onClick={vi.fn()} />)

    const row = screen.getByRole('button')
    expect(row.className).toContain('result-row--selected')
    expect(row).toHaveAttribute('aria-selected', 'true')
  })

  it('未選択時にselectedクラスが付与されない', () => {
    render(<ResultRow record={sampleRecord} isSelected={false} onClick={vi.fn()} />)

    const row = screen.getByRole('button')
    expect(row.className).not.toContain('result-row--selected')
    expect(row).toHaveAttribute('aria-selected', 'false')
  })

  it('特許レコードのBadgeが表示される', () => {
    const patentRecord: ResultItem = {
      ...sampleRecord,
      type: 'patent',
      displayId: '特願2024-001234',
    }
    render(<ResultRow record={patentRecord} isSelected={false} onClick={vi.fn()} />)
    expect(screen.getByText('特許')).toBeInTheDocument()
  })

  it('意匠レコードのBadgeが表示される', () => {
    const designRecord: ResultItem = {
      ...sampleRecord,
      type: 'design',
      displayId: '意願2024-005678',
    }
    render(<ResultRow record={designRecord} isSelected={false} onClick={vi.fn()} />)
    expect(screen.getByText('意匠')).toBeInTheDocument()
  })
})
