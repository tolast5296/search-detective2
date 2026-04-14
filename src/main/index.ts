import { app } from 'electron'
import { registerIPCHandlers } from './ipc/handlers'
import { createMainWindow } from './window/window-manager'

if (process.env.ELECTRON_E2E_USER_DATA) {
  app.setPath('userData', process.env.ELECTRON_E2E_USER_DATA)
}

if (process.env.ELECTRON_E2E_USER_DATA) {
  app.setPath('userData', process.env.ELECTRON_E2E_USER_DATA)
}

registerIPCHandlers()

app.whenReady().then(async () => {
  const mainWindow = await createMainWindow()

  if (process.env.NODE_ENV === 'development') {
    mainWindow.webContents.openDevTools()
  }
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
