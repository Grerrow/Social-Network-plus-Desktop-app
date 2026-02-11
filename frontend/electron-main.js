import { app, BrowserWindow, session, ipcMain, shell, net } from 'electron'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

let mainWindow

// IPC handler for opening external URLs
//ipcPreload.invoke/ipcMain.handle ----> two way communication bridge
//ipcPreload.send/ipcMain.on ----> one way communication bridge

ipcMain.handle('open-external', async (event, url) => {
  console.log('[MAIN] Opening external URL:', url)
  return shell.openExternal(url)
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

  mainWindow.on('closed', () => {
    mainWindow = null
  })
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

  setTimeout(checkInternetConnection, 5000)
  setInterval(checkInternetConnection, 30000)
  
  
  createWindow()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})


//ping google to check connectivity in local environment
//the work around cause everything runs in localhost
//so funcs like net.isOnline doesnt function properly
// Check internet periodically after app is ready
//ping google very 30 seconds
function checkInternetConnection() {
  const ping = net.fetch('https://google.com', { method: 'HEAD', timeout: 5000 })
  ping.then(() => {
    sendInternetStatus(true)
    console.log('[INTERNET] Connection is online')
  }).catch(() => {
    sendInternetStatus(false)
    console.log('[INTERNET] Connection is offline')
  })
}




function sendInternetStatus(isOnline) {
  if (mainWindow && mainWindow.webContents) {
    mainWindow.webContents.send('internet-status', isOnline)
  }
}
