import { useEffect, useState, useRef } from 'react'

interface TextShatterAnimationProps {
  text: string
  onComplete: () => void
}

interface ShatteredChar {
  char: string
  translateX: number
  translateY: number
  rotation: number
}

/**
 * テキスト砕けアニメーション（rebuttal_phase.md §3.1 準拠）
 *
 * 1. テキストを個別文字に分解
 * 2. 各文字が下方向にランダム角度で落下 + フェードアウト
 *    - 落下距離: 50-150px (ランダム)
 *    - 回転角度: -45° ~ +45° (2D回転のみ)
 *    - 持続時間: --duration-slow (400ms)
 * 3. 周囲テキストはゆっくりフェードアウト (800ms)
 *
 * 禁止: パーティクル・レンズフレア・3D回転
 */
export function TextShatterAnimation({ text, onComplete }: TextShatterAnimationProps): JSX.Element {
  const [phase, setPhase] = useState<'highlight' | 'shatter' | 'fadeout' | 'done'>('highlight')
  const [chars, setChars] = useState<ShatteredChar[]>([])
  const completeFiredRef = useRef(false)

  // ランダム値を初期化時に一度だけ算出（pure function原則: randomは初期化時のみ）
  useEffect(() => {
    const shattered = text.split('').map((char) => ({
      char,
      translateX: Math.round((Math.random() - 0.5) * 60),
      translateY: Math.round(50 + Math.random() * 100),
      rotation: Math.round((Math.random() - 0.5) * 90),
    }))
    setChars(shattered)
  }, [text])

  // フェーズ遷移タイマー
  useEffect(() => {
    completeFiredRef.current = false

    // Step 1: highlight (160ms)
    const t1 = setTimeout(() => setPhase('shatter'), 160)
    // Step 2: shatter (400ms)
    const t2 = setTimeout(() => setPhase('fadeout'), 560)
    // Step 3: fadeout (800ms)
    const t3 = setTimeout(() => setPhase('done'), 1360)

    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      clearTimeout(t3)
    }
  }, [text])

  // 完了コールバック
  useEffect(() => {
    if (phase === 'done' && !completeFiredRef.current) {
      completeFiredRef.current = true
      onComplete()
    }
  }, [phase, onComplete])

  if (phase === 'done') return <span style={{ opacity: 0 }}>{text}</span>

  return (
    <span
      className="text-shatter"
      style={{
        display: 'inline',
        position: 'relative',
        ...(phase === 'fadeout' ? { opacity: 0, transition: 'opacity 800ms ease' } : {}),
      }}
      aria-hidden="true"
    >
      {chars.map((ch, i) => {
        const isShattered = phase === 'shatter' || phase === 'fadeout'
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              willChange: 'transform, opacity',
              transition: isShattered
                ? 'transform 400ms cubic-bezier(0.3, 0, 1, 1), opacity 400ms cubic-bezier(0.3, 0, 1, 1)'
                : 'none',
              transform: isShattered
                ? `translate(${ch.translateX}px, ${ch.translateY}px) rotate(${ch.rotation}deg)`
                : 'none',
              opacity: isShattered ? 0 : 1,
              ...(phase === 'highlight'
                ? {
                    color: 'var(--color-accent-wakakusa, #7A9E54)',
                    transition: 'color 160ms cubic-bezier(0, 0, 0, 1)',
                  }
                : {}),
            }}
          >
            {ch.char}
          </span>
        )
      })}
    </span>
  )
}
