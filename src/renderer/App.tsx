import { useState, useEffect } from 'react'

export function App(): JSX.Element {
  const [version, setVersion] = useState<string>('')

  useEffect(() => {
    window.api.getVersion().then(setVersion)
  }, [])

  return (
    <div>
      <h1>検索探偵パテ太郎</h1>
      <p>バージョン: {version || '読込中...'}</p>
    </div>
  )
}
