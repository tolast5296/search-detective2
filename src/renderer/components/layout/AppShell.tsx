interface AppShellProps {
  version: string
}

export function AppShell({ version }: AppShellProps): JSX.Element {
  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>検索探偵パテ太郎</h1>
      </header>
      <main className="app-main">{/* M1以降でfeatureコンポーネントを配置 */}</main>
      <footer className="app-footer">
        {version && <span className="app-version">v{version}</span>}
      </footer>
    </div>
  )
}
