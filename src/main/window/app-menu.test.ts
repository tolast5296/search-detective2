import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockBuildFromTemplate = vi.fn((template: unknown[]) => ({ items: template }))
const mockSetApplicationMenu = vi.fn()

vi.mock('electron', () => ({
  Menu: {
    buildFromTemplate: (...args: unknown[]) => mockBuildFromTemplate(...(args as [unknown[]])),
    setApplicationMenu: (...args: unknown[]) => mockSetApplicationMenu(...args),
  },
}))

import { setupApplicationMenu } from './app-menu'
import type { ZoomCallbacks } from './app-menu'

beforeEach(() => {
  vi.clearAllMocks()
})

describe('setupApplicationMenu', () => {
  const callbacks: ZoomCallbacks = {
    onZoomIn: vi.fn(),
    onZoomOut: vi.fn(),
    onZoomReset: vi.fn(),
  }

  it('Menu.buildFromTemplate を呼ぶ', () => {
    setupApplicationMenu(callbacks)
    expect(mockBuildFromTemplate).toHaveBeenCalledOnce()
  })

  it('Menu.setApplicationMenu を呼ぶ', () => {
    setupApplicationMenu(callbacks)
    expect(mockSetApplicationMenu).toHaveBeenCalledOnce()
  })

  it('テンプレートにズームイン accelerator が含まれる', () => {
    setupApplicationMenu(callbacks)
    const template = mockBuildFromTemplate.mock
      .calls[0]![0] as Electron.MenuItemConstructorOptions[]
    const viewMenu = template[0]!.submenu as Electron.MenuItemConstructorOptions[]
    const zoomInItem = viewMenu.find(
      (item) => item.accelerator === 'CmdOrCtrl+Plus' && item.visible !== false,
    )
    expect(zoomInItem).toBeDefined()
    expect(zoomInItem!.label).toBe('Zoom In')
  })

  it('テンプレートに = キー用のズームイン accelerator が含まれる', () => {
    setupApplicationMenu(callbacks)
    const template = mockBuildFromTemplate.mock
      .calls[0]![0] as Electron.MenuItemConstructorOptions[]
    const viewMenu = template[0]!.submenu as Electron.MenuItemConstructorOptions[]
    const equalsItem = viewMenu.find((item) => item.accelerator === 'CmdOrCtrl+=')
    expect(equalsItem).toBeDefined()
    expect(equalsItem!.visible).toBe(false)
  })

  it('テンプレートにズームアウト accelerator が含まれる', () => {
    setupApplicationMenu(callbacks)
    const template = mockBuildFromTemplate.mock
      .calls[0]![0] as Electron.MenuItemConstructorOptions[]
    const viewMenu = template[0]!.submenu as Electron.MenuItemConstructorOptions[]
    const zoomOutItem = viewMenu.find((item) => item.accelerator === 'CmdOrCtrl+-')
    expect(zoomOutItem).toBeDefined()
    expect(zoomOutItem!.label).toBe('Zoom Out')
  })

  it('テンプレートにズームリセット accelerator が含まれる', () => {
    setupApplicationMenu(callbacks)
    const template = mockBuildFromTemplate.mock
      .calls[0]![0] as Electron.MenuItemConstructorOptions[]
    const viewMenu = template[0]!.submenu as Electron.MenuItemConstructorOptions[]
    const resetItem = viewMenu.find((item) => item.accelerator === 'CmdOrCtrl+0')
    expect(resetItem).toBeDefined()
    expect(resetItem!.label).toBe('Reset Zoom')
  })

  it('ズームインメニューの click で onZoomIn が呼ばれる', () => {
    setupApplicationMenu(callbacks)
    const template = mockBuildFromTemplate.mock
      .calls[0]![0] as Electron.MenuItemConstructorOptions[]
    const viewMenu = template[0]!.submenu as Electron.MenuItemConstructorOptions[]
    const zoomInItem = viewMenu.find(
      (item) => item.accelerator === 'CmdOrCtrl+Plus' && item.visible !== false,
    )
    zoomInItem!.click!(undefined as never, undefined, undefined as never)
    expect(callbacks.onZoomIn).toHaveBeenCalledOnce()
  })

  it('ズームアウトメニューの click で onZoomOut が呼ばれる', () => {
    setupApplicationMenu(callbacks)
    const template = mockBuildFromTemplate.mock
      .calls[0]![0] as Electron.MenuItemConstructorOptions[]
    const viewMenu = template[0]!.submenu as Electron.MenuItemConstructorOptions[]
    const zoomOutItem = viewMenu.find((item) => item.accelerator === 'CmdOrCtrl+-')
    zoomOutItem!.click!(undefined as never, undefined, undefined as never)
    expect(callbacks.onZoomOut).toHaveBeenCalledOnce()
  })

  it('リセットメニューの click で onZoomReset が呼ばれる', () => {
    setupApplicationMenu(callbacks)
    const template = mockBuildFromTemplate.mock
      .calls[0]![0] as Electron.MenuItemConstructorOptions[]
    const viewMenu = template[0]!.submenu as Electron.MenuItemConstructorOptions[]
    const resetItem = viewMenu.find((item) => item.accelerator === 'CmdOrCtrl+0')
    resetItem!.click!(undefined as never, undefined, undefined as never)
    expect(callbacks.onZoomReset).toHaveBeenCalledOnce()
  })
})
