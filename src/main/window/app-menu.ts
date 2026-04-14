import { Menu } from 'electron'

/** ズーム操作のコールバック */
export interface ZoomCallbacks {
  onZoomIn: () => void
  onZoomOut: () => void
  onZoomReset: () => void
}

/**
 * アプリケーションメニューを構築し、ズームショートカットを登録する。
 * メニューバーは autoHideMenuBar で非表示にし、accelerator のみ機能させる。
 */
export function setupApplicationMenu(callbacks: ZoomCallbacks): void {
  const template: Electron.MenuItemConstructorOptions[] = [
    {
      label: 'View',
      submenu: [
        {
          label: 'Zoom In',
          accelerator: 'CmdOrCtrl+Plus',
          click: callbacks.onZoomIn,
        },
        {
          // = キー対応（Shift なしで + を打てないキーボードレイアウト用）
          label: 'Zoom In',
          accelerator: 'CmdOrCtrl+=',
          visible: false,
          click: callbacks.onZoomIn,
        },
        {
          label: 'Zoom Out',
          accelerator: 'CmdOrCtrl+-',
          click: callbacks.onZoomOut,
        },
        {
          label: 'Reset Zoom',
          accelerator: 'CmdOrCtrl+0',
          click: callbacks.onZoomReset,
        },
      ],
    },
  ]

  const menu = Menu.buildFromTemplate(template)
  Menu.setApplicationMenu(menu)
}
