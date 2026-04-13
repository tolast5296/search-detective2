import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { OfuAnimation } from './OfuAnimation'
import { useUiStore } from '@renderer/stores/uiStore'

function resetStore(): void {
  useUiStore.setState(useUiStore.getInitialState(), true)
  useUiStore.setState({ offuStage: null })
}

describe('OfuAnimation', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    resetStore()
    // app-shell 要素をセットアップ
    const appShell = document.createElement('div')
    appShell.className = 'app-shell'
    document.body.appendChild(appShell)
  })

  afterEach(() => {
    vi.useRealTimers()
    document.querySelector('.app-shell')?.remove()
  })

  describe('offuStage === null 時', () => {
    it('何も描画しない', () => {
      const { container } = render(<OfuAnimation />)
      expect(container.firstChild).toBeNull()
    })
  })

  describe('O1 基本演出', () => {
    it('offuStage O1 で描画される', () => {
      useUiStore.setState({ offuStage: 'O1' })
      render(<OfuAnimation />)
      expect(screen.getByTestId('ofu-animation')).toBeTruthy()
      expect(screen.getByTestId('ofu-animation').dataset.stage).toBe('O1')
    })

    it('app-shell に data-ofu-active が付与される', () => {
      useUiStore.setState({ offuStage: 'O1' })
      render(<OfuAnimation />)
      const appShell = document.querySelector('.app-shell')
      expect(appShell?.hasAttribute('data-ofu-active')).toBe(true)
    })

    it('O1 ではパルス・フラッシュ要素が描画されない', () => {
      useUiStore.setState({ offuStage: 'O1' })
      render(<OfuAnimation />)
      expect(screen.queryByTestId('ofu-avatar-pulse')).toBeNull()
      expect(screen.queryByTestId('ofu-portrait-flash')).toBeNull()
      expect(screen.queryByTestId('ofu-whiteout')).toBeNull()
    })

    it('160ms 後に offuStage が null にリセットされる', () => {
      useUiStore.setState({ offuStage: 'O1' })
      render(<OfuAnimation />)

      expect(useUiStore.getState().offuStage).toBe('O1')
      vi.advanceTimersByTime(160)
      expect(useUiStore.getState().offuStage).toBeNull()
    })

    it('完了後に app-shell の data-ofu-active が除去される', () => {
      useUiStore.setState({ offuStage: 'O1' })
      render(<OfuAnimation />)

      vi.advanceTimersByTime(160)
      const appShell = document.querySelector('.app-shell')
      expect(appShell?.hasAttribute('data-ofu-active')).toBe(false)
    })
  })

  describe('O2 追加演出', () => {
    it('O2 でアバターパルスが描画される', () => {
      useUiStore.setState({ offuStage: 'O2' })
      render(<OfuAnimation />)
      expect(screen.getByTestId('ofu-avatar-pulse')).toBeTruthy()
    })

    it('O2 ではフラッシュ・ホワイトアウトが描画されない', () => {
      useUiStore.setState({ offuStage: 'O2' })
      render(<OfuAnimation />)
      expect(screen.queryByTestId('ofu-portrait-flash')).toBeNull()
      expect(screen.queryByTestId('ofu-whiteout')).toBeNull()
    })

    it('400ms 後に offuStage が null にリセットされる', () => {
      useUiStore.setState({ offuStage: 'O2' })
      render(<OfuAnimation />)

      vi.advanceTimersByTime(399)
      expect(useUiStore.getState().offuStage).toBe('O2')
      vi.advanceTimersByTime(1)
      expect(useUiStore.getState().offuStage).toBeNull()
    })
  })

  describe('O3 クライマックス演出', () => {
    it('O3 でアバターパルス・フラッシュ・ホワイトアウトが全て描画される', () => {
      useUiStore.setState({ offuStage: 'O3' })
      render(<OfuAnimation />)
      expect(screen.getByTestId('ofu-avatar-pulse')).toBeTruthy()
      expect(screen.getByTestId('ofu-portrait-flash')).toBeTruthy()
      expect(screen.getByTestId('ofu-whiteout')).toBeTruthy()
    })

    it('1200ms 後に offuStage が null にリセットされる', () => {
      useUiStore.setState({ offuStage: 'O3' })
      render(<OfuAnimation />)

      vi.advanceTimersByTime(1199)
      expect(useUiStore.getState().offuStage).toBe('O3')
      vi.advanceTimersByTime(1)
      expect(useUiStore.getState().offuStage).toBeNull()
    })
  })

  describe('pointer-events: none', () => {
    it('オーバーレイが操作を透過する', () => {
      useUiStore.setState({ offuStage: 'O1' })
      render(<OfuAnimation />)
      const el = screen.getByTestId('ofu-animation')
      expect(el.style.pointerEvents).toBe('none')
    })
  })
})
