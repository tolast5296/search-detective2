import { useUiStore } from '@renderer/stores/uiStore'
import { PeekingEffects } from '@renderer/components/layout/PeekingEffects'
import { Toast } from '@renderer/components/common/Toast'

interface AppShellProps {
  version: string
}

const FRAME_SHADOW_STYLES: Record<'normal' | 'strong', string> = {
  normal: 'inset 0 0 40px rgba(0, 0, 0, 0.06)',
  strong: 'inset 0 0 80px rgba(0, 0, 0, 0.25)',
}

export function AppShell({ version }: AppShellProps): JSX.Element {
  const frameShadow = useUiStore((s) => s.frameShadow)

  return (
    <div
      className="app-shell"
      style={{
        boxShadow: FRAME_SHADOW_STYLES[frameShadow],
        transition: 'box-shadow 400ms cubic-bezier(0.2, 0, 0, 1)',
      }}
    >
      <header className="app-header">
        <h1>検索探偵パテ太郎</h1>
      </header>
      <main className="app-main">{/* M1以降でfeatureコンポーネントを配置 */}</main>
      <footer className="app-footer">
        {version && <span className="app-version">v{version}</span>}
      </footer>
      <PeekingEffects />
      <Toast />
    </div>
  )
}
