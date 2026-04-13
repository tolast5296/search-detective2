import { useEffect, useState } from 'react'
import { setupIPCListeners } from '@renderer/ipc/listeners'
import { setupErrorHandler } from '@renderer/ipc/errorHandler'
import { setupSubscriptions } from '@renderer/stores/subscriptions'
import { ErrorBoundary } from '@renderer/components/layout/ErrorBoundary'
import { AppShell } from '@renderer/components/layout/AppShell'

export function App(): JSX.Element {
  const [version, setVersion] = useState<string>('')

  useEffect(() => {
    const cleanupIPC = setupIPCListeners()
    const cleanupSubscriptions = setupSubscriptions()
    const cleanupErrorHandler = setupErrorHandler()

    window.api.getVersion().then((result) => {
      if (result.success) {
        setVersion(result.data)
      }
    })

    return () => {
      cleanupIPC()
      cleanupSubscriptions()
      cleanupErrorHandler()
    }
  }, [])

  return (
    <ErrorBoundary>
      <AppShell version={version} />
    </ErrorBoundary>
  )
}
