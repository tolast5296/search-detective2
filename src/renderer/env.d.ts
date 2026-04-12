/// <reference types="vite/client" />

import type { PreloadApi } from '../preload/api'

declare global {
  interface Window {
    api: PreloadApi
  }
}
