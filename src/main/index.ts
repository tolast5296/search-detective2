import { app } from 'electron'
import { registerIPCHandlers } from './ipc/handlers'
import { createMainWindow } from './window/window-manager'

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
