/// <reference types="vite/client" />

declare global {
  interface Window {
    api: import('@common/ipc-types').PreloadAPI
  }
}
