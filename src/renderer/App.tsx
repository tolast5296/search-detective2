import { useEffect, useState } from 'react'
import { setupIPCListeners } from '@renderer/ipc/listeners'
import { setupSubscriptions } from '@renderer/stores/subscriptions'
import { AppShell } from '@renderer/components/layout/AppShell'

export function App(): JSX.Element {
  const [version, setVersion] = useState<string>('')

  useEffect(() => {
    const cleanupIPC = setupIPCListeners()
    const cleanupSubscriptions = setupSubscriptions()

    window.api.getVersion().then((result) => {
      if (result.success) {
        setVersion(result.data)
      }
    })

    return () => {
      cleanupIPC()
      cleanupSubscriptions()
    }
  }, [])

  return <AppShell version={version} />
}
