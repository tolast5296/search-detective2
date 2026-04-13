import { useState } from 'react'
import { Button } from '@renderer/components/common/Button'

interface ErrorFallbackProps {
  error: Error
  resetError: () => void
}

export function ErrorFallback({ error, resetError }: ErrorFallbackProps): JSX.Element {
  const [showDetails, setShowDetails] = useState(false)

  const handleReload = (): void => {
    window.location.reload()
  }

  const handleReturnToTitle = (): void => {
    resetError()
  }

  return (
    <div
      role="alert"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        padding: '32px',
        backgroundColor: 'var(--color-bg-base, #f5f0e8)',
        fontFamily: 'var(--font-gothic, sans-serif)',
        color: 'var(--color-ink-primary, #1a1a1a)',
      }}
    >
      <h1 style={{ fontSize: '24px', marginBottom: '16px' }}>予期せぬエラーが発生しました</h1>
      <p style={{ fontSize: '16px', marginBottom: '24px', textAlign: 'center' }}>{error.message}</p>

      <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
        <Button variant="primary" onClick={handleReturnToTitle}>
          タイトルに戻る
        </Button>
        <Button variant="secondary" onClick={handleReload}>
          再読み込み
        </Button>
      </div>

      <details
        open={showDetails}
        onToggle={(e) => setShowDetails((e.target as HTMLDetailsElement).open)}
        style={{ maxWidth: '600px', width: '100%' }}
      >
        <summary style={{ cursor: 'pointer', marginBottom: '8px' }}>エラー詳細</summary>
        <pre
          style={{
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
            backgroundColor: 'var(--color-bg-base-soft, #ece7df)',
            padding: '16px',
            borderRadius: '4px',
            fontSize: '12px',
            maxHeight: '200px',
            overflow: 'auto',
          }}
        >
          {error.stack ?? error.message}
        </pre>
      </details>
    </div>
  )
}
