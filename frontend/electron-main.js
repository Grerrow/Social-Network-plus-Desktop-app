import { app, BrowserWindow, session, ipcMain, shell, Tray, Menu, nativeImage, net } from 'electron'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

let mainWindow
let tray = null
let hasUnreadMessages = false

// IPC handler for opening external URLs
//ipcPreload.invoke/ipcMain.handle ----> two way communication bridge
//ipcPreload.send/ipcMain.on ----> one way communication bridge

ipcMain.handle('open-external', async (event, url) => {
  console.log('[MAIN] Opening external URL:', url)
  return shell.openExternal(url)
})

// IPC handler for badge updates
ipcMain.on('set-badge', (event, hasUnread) => {
  hasUnreadMessages = hasUnread
  updateTrayIcon()
})

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      // if this is true the render/vue world can only access electron APIs from electron-main via the preload script
      // preload runs in an isolated context
      // and its a bridge between main/app system world and renderer/vue world
      // by ipcRenderer we can send messages between the two worlds
      // Electron-main --> preload (contextBridge + ipcRenderer) --> Electron-renderer
      
      contextIsolation: true,
      preload: path.join(__dirname, 'electron-preload.cjs'),
      partition: 'persist:session', // Enable persistent session storage
      webSecurity: true,
      // Set custom origin for CORS
      additionalArguments: ['--origin=app://messenger']
    },
    icon: path.join(__dirname, 'public', 'logo.png')
  })

  // In development, load from Vite dev server
  // In production, load from built files
  const isDev = process.env.NODE_ENV === 'development'

  // Override origin for all requests (only in production)
  if (!isDev) {
    const ses = mainWindow.webContents.session
    ses.webRequest.onBeforeSendHeaders((details, callback) => {
      details.requestHeaders['Origin'] = 'app://messenger'
      callback({ requestHeaders: details.requestHeaders })
    })
  }
  
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, 'dist', 'index.html'))
  }

  // Prevent closing, minimize to tray instead
  mainWindow.on('close', (event) => {
    if (!app.isQuitting) {
      event.preventDefault()
      mainWindow.hide()
      return false
    }
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

function createTray() {
  const iconPath = path.join(__dirname, 'public', 'logo.png')
  const icon = nativeImage.createFromPath(iconPath)
  
  // Resize icon for system tray (16x16 or 32x32)
  const trayIcon = icon.resize({ width: 16, height: 16 })
  
  tray = new Tray(trayIcon)
  tray.setToolTip('C&D')
  
  updateTrayContextMenu()
  
  // Double-click to show/hide window
  tray.on('double-click', () => {
    if (mainWindow.isVisible()) {
      mainWindow.hide()
    } else {
      mainWindow.show()
      mainWindow.focus()
    }
  })
}

function updateTrayIcon() {
  if (!tray) return
  
  const iconPath = path.join(__dirname, 'public', 'logo.png')
  const icon = nativeImage.createFromPath(iconPath)
  const trayIcon = icon.resize({ width: 16, height: 16 })
  
  // On Windows, we can overlay a badge
  if (process.platform === 'win32' && hasUnreadMessages) {
    mainWindow?.setOverlayIcon(icon.resize({ width: 32, height: 32 }), 'Unread messages')
  } else if (process.platform === 'win32') {
    mainWindow?.setOverlayIcon(null, '')
  }
  
  // Update tooltip to show badge indicator
  const tooltip = hasUnreadMessages 
    ? 'C&D - New messages' 
    : 'C&D'
  tray.setToolTip(tooltip)
  
  // Flash icon on Windows/Linux when unread
  if (hasUnreadMessages && !mainWindow.isFocused()) {
    mainWindow.flashFrame(true)
  }
  
  updateTrayContextMenu()
}

function updateTrayContextMenu() {
  const contextMenu = Menu.buildFromTemplate([
    {
      label: hasUnreadMessages ? 'New Messages' : "C&D",
      enabled: false
    },
    { type: 'separator' },
    {
      label: 'Show App',
      click: () => {
        mainWindow.show()
        mainWindow.focus()
        mainWindow.flashFrame(false)
      }
    },
    {
      label: 'Hide App',
      click: () => {
        mainWindow.hide()
      }
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        app.isQuitting = true
        app.quit()
      }
    }
  ])
  
  tray.setContextMenu(contextMenu)
}

app.whenReady().then(() => {
  // Configure session to store cookies persistently
  // persist: prefix means data is saved to
  //  disk (cookies, localStorage, cache). 
  //  Without persist:, it would be in-memory only (cleared on app close).
  const ses = session.fromPartition('persist:session')
  // storage locatiion %APPDATA%
  
  // Ensure cookies are persisted
  //listens for cookie changes (electron api)
  ses.cookies.on('changed', (event, cookie, cause, removed) => {
    // Cookies will be automatically persisted by Electron
  })
  
  createWindow()
  createTray()
})

app.on('window-all-closed', (e) => {
  // Don't quit, keep running in tray
  e.preventDefault()
})

app.on('before-quit', () => {
  app.isQuitting = true
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

// Check internet connectivity using Electron's net.isOnline()
function checkInternetConnection() {
  const isOnline = net.isOnline()
  
  if (mainWindow && mainWindow.webContents) {
    mainWindow.webContents.send('internet-status', isOnline)
  }
  
  console.log('[MAIN] Internet status:', isOnline ? 'online' : 'offline')
}

// Check internet periodically after app is ready
app.whenReady().then(() => {
  // Initial check after window loads
  setTimeout(() => {
    checkInternetConnection()
  }, 2000)
  
  // Check every 10 seconds
  setInterval(checkInternetConnection, 10000)
})
