import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { PeekingEffects } from './PeekingEffects'
import { ColorToneOverlay } from './ColorToneOverlay'
import { useUiStore, initialUIState } from '@renderer/stores/uiStore'

function resetStore(): void {
  useUiStore.setState(initialUIState, true)
}

describe('PeekingEffects — フェーズ別表示制御', () => {
  beforeEach(resetStore)

  describe('Phase 1: 音声波形のみ表示', () => {
    it('voiceWaveform が表示される', () => {
      useUiStore.setState({
        peekingEffect: { voiceWaveform: true, silhouette: false, fingerShadow: false },
      })
      render(<PeekingEffects />)
      expect(screen.getByTestId('voice-waveform')).toBeTruthy()
    })

    it('silhouette / fingerShadow は非表示', () => {
      useUiStore.setState({
        peekingEffect: { voiceWaveform: true, silhouette: false, fingerShadow: false },
      })
      render(<PeekingEffects />)
      expect(screen.queryByTestId('silhouette-overlay')).toBeNull()
      expect(screen.queryByTestId('finger-shadow')).toBeNull()
    })
  })

  describe('Phase 2: 音声波形＋シルエット表示', () => {
    it('voiceWaveform と silhouette が両方表示される', () => {
      useUiStore.setState({
        peekingEffect: { voiceWaveform: true, silhouette: true, fingerShadow: false },
      })
      render(<PeekingEffects />)
      expect(screen.getByTestId('voice-waveform')).toBeTruthy()
      expect(screen.getByTestId('silhouette-overlay')).toBeTruthy()
      expect(screen.queryByTestId('finger-shadow')).toBeNull()
    })
  })

  describe('Phase 2.5: 全演出ON', () => {
    it('voiceWaveform, silhouette, fingerShadow がすべて表示される', () => {
      useUiStore.setState({
        peekingEffect: { voiceWaveform: true, silhouette: true, fingerShadow: true },
      })
      render(<PeekingEffects />)
      expect(screen.getByTestId('voice-waveform')).toBeTruthy()
      expect(screen.getByTestId('silhouette-overlay')).toBeTruthy()
      expect(screen.getByTestId('finger-shadow')).toBeTruthy()
    })
  })

  describe('Phase 3A/3B: 全演出OFF', () => {
    it('全コンポーネントが非表示', () => {
      useUiStore.setState({
        peekingEffect: { voiceWaveform: false, silhouette: false, fingerShadow: false },
      })
      render(<PeekingEffects />)
      expect(screen.queryByTestId('voice-waveform')).toBeNull()
      expect(screen.queryByTestId('silhouette-overlay')).toBeNull()
      expect(screen.queryByTestId('finger-shadow')).toBeNull()
    })
  })
})

describe('ColorToneOverlay — 5色調の適用', () => {
  beforeEach(resetStore)

  it('default: オーバーレイ非表示', () => {
    useUiStore.setState({ colorTone: 'default' })
    const { container } = render(<ColorToneOverlay />)
    expect(container.firstChild).toBeNull()
  })

  it('lavender: オーバーレイ表示・data-tone="lavender"', () => {
    useUiStore.setState({ colorTone: 'lavender' })
    render(<ColorToneOverlay />)
    const el = screen.getByTestId('color-tone-overlay')
    expect(el.dataset.tone).toBe('lavender')
  })

  it('whiteout: オーバーレイ表示・data-tone="whiteout"', () => {
    useUiStore.setState({ colorTone: 'whiteout' })
    render(<ColorToneOverlay />)
    const el = screen.getByTestId('color-tone-overlay')
    expect(el.dataset.tone).toBe('whiteout')
  })

  it('morningCream: オーバーレイ表示・data-tone="morningCream"', () => {
    useUiStore.setState({ colorTone: 'morningCream' })
    render(<ColorToneOverlay />)
    const el = screen.getByTestId('color-tone-overlay')
    expect(el.dataset.tone).toBe('morningCream')
  })

  it('eveningDusk: オーバーレイ表示・data-tone="eveningDusk"', () => {
    useUiStore.setState({ colorTone: 'eveningDusk' })
    render(<ColorToneOverlay />)
    const el = screen.getByTestId('color-tone-overlay')
    expect(el.dataset.tone).toBe('eveningDusk')
  })

  it('pointer-events: none で操作を透過する', () => {
    useUiStore.setState({ colorTone: 'lavender' })
    render(<ColorToneOverlay />)
    const el = screen.getByTestId('color-tone-overlay')
    expect(el.style.pointerEvents).toBe('none')
  })
})

describe('VoiceWaveform — pointer-events: none', () => {
  beforeEach(resetStore)

  it('操作を透過する', () => {
    useUiStore.setState({
      peekingEffect: { voiceWaveform: true, silhouette: false, fingerShadow: false },
    })
    render(<PeekingEffects />)
    const el = screen.getByTestId('voice-waveform')
    expect(el.style.pointerEvents).toBe('none')
  })
})

describe('SilhouetteOverlay — pointer-events: none', () => {
  beforeEach(resetStore)

  it('操作を透過する', () => {
    useUiStore.setState({
      peekingEffect: { voiceWaveform: false, silhouette: true, fingerShadow: false },
    })
    render(<PeekingEffects />)
    const el = screen.getByTestId('silhouette-overlay')
    expect(el.style.pointerEvents).toBe('none')
  })
})

describe('FingerShadow — pointer-events: none', () => {
  beforeEach(resetStore)

  it('操作を透過する', () => {
    useUiStore.setState({
      peekingEffect: { voiceWaveform: false, silhouette: false, fingerShadow: true },
    })
    render(<PeekingEffects />)
    const el = screen.getByTestId('finger-shadow')
    expect(el.style.pointerEvents).toBe('none')
  })
})
