import { app, BrowserWindow, session, ipcMain, shell, net, Notification, Tray, Menu } from 'electron'
import express from 'express'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Set app name to prevent "electron.app" prefix in notifications
app.setName('C&D Messenger')

let mainWindow
let tray
let localServer
let activeNotifications = new Set() // Track visible notifications

// IPC handler for opening external URLs
//ipcPreload.invoke/ipcMain.handle ----> two way communication bridge
//ipcPreload.send/ipcMain.on ----> one way communication bridge

// Function to show notification with duplicate prevention
function showNotificationSafely(title, body, notificationId) {
  // Prevent duplicate notifications
  if (activeNotifications.has(notificationId)) {
    console.log(`[NOTIFICATION] Skipping duplicate notification: ${notificationId}`)
    return
  }

  const notification = new Notification({ 
    title: title, 
    body: body, 
    silent: false 
  })
  
  // Track active notification
  activeNotifications.add(notificationId)
  
  // Remove from tracking when notification is closed or clicked
  notification.on('close', () => {
    activeNotifications.delete(notificationId)
  })
  
  notification.on('click', () => {
    activeNotifications.delete(notificationId)
    // Bring app to front when notification is clicked
    if (mainWindow) {
      mainWindow.show()
      mainWindow.focus()
    }
  })
  
  notification.show()
}

ipcMain.handle('open-external', async (event, url) => {
  console.log('[MAIN] Opening external URL:', url)
  return shell.openExternal(url)
})

ipcMain.on('new-message', () => {
  showNotificationSafely('New Message', 'You have a new message!', 'new-message')
})

// Session management handlers
ipcMain.handle('get-session-cookie', async () => {
  try {
    const ses = session.fromPartition('persist:session')
    const cookies = await ses.cookies.get({ url: 'http://localhost:8080', name: 'session_token' })
    return cookies.length > 0 ? cookies[0] : null
  } catch (error) {
    console.error('[SESSION] Error getting session cookie:', error)
    return null
  }
})

ipcMain.handle('clear-session', async () => {
  try {
    const ses = session.fromPartition('persist:session')
    await ses.clearStorageData()
    console.log('[SESSION] Session cleared successfully')
    return true
  } catch (error) {
    console.error('[SESSION] Error clearing session:', error)
    return false
  }
})

// if this is true the render/vue world can only access electron APIs from electron-main via the preload script
// preload runs in an isolated context
// and its a bridge between main/app system world and renderer/vue world
// by ipcRenderer we can send messages between the two worlds
// Electron-main --> preload (contextBridge + ipcRenderer) --> Electron-renderer


function createWindow() {
  //prevent from opening multiple windows when user clicks the app icon multiple times
  if (mainWindow) {
    mainWindow.show()
    return
  }
  const isDev = !app.isPackaged
  const basePath = isDev ? __dirname : __dirname

  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    show: false, // Start hidden until ready
    //hide menu bar for windows and linux
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      preload: path.join(basePath, 'electron-preload.cjs'),
      partition: 'persist:session',
      webSecurity: true,    },
    icon: path.join(basePath, 'build', 'icons', 'png', '512x512.png')
  })

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools()
  } else {
    // Production: Start local Express server
    startLocalServer(basePath)
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show()
    
    // Check for existing session cookie when window is ready
    checkExistingSession()
  })
  
  // Function to check existing session
  const checkExistingSession = () => {
    const ses = session.fromPartition('persist:session')
    ses.cookies.get({ url: 'http://localhost:8080', name: 'session_token' })
    .then(cookies => {
      if (cookies.length > 0) {
        console.log('[SESSION] Existing session cookie found:', cookies[0])
        // Notify renderer about existing session
        mainWindow.webContents.send('session-restored', true)
      } else {
        console.log('[SESSION] No existing session cookie found')
        mainWindow.webContents.send('session-restored', false)
      }
    })
    .catch(err => {
      console.error('[SESSION] Error retrieving session cookie:', err)
      mainWindow.webContents.send('session-restored', false)
    })
  }

  mainWindow.on('close', (event) => {
    if (!app.isQuiting) {
      event.preventDefault()
      mainWindow.hide()
    }
  })
}

// Start local Express server for production
//necessary solution to use an express server to serve the built Vue files in production, 
// because loading them directly with file:// protocol causes issues with routing and API calls due to CORS and cookie handling.
//  By serving the files through an Express server, we can ensure that the app behaves consistently in both development and production
//  environments, with proper support for client-side routing and API interactions.
function startLocalServer(basePath) {
  const server = express()
  const staticPath = path.join(basePath, 'dist')
  const PORT = 5174 // Different from Vite dev server port
  
  console.log('[LOCAL-SERVER] Starting Express server...')
  console.log('[LOCAL-SERVER] Static files path:', staticPath)
  
  server.use(express.static(staticPath))
  
  // Handle SPA routing - serve index.html for all non-asset routes
  server.get('*', (req, res) => {
    if (!req.path.includes('.')) {
      res.sendFile(path.join(staticPath, 'index.html'))
    }
  })
  
  localServer = server.listen(PORT, 'localhost', () => {
    console.log(`[LOCAL-SERVER] Express server running on http://localhost:${PORT}`)
    mainWindow.loadURL(`http://localhost:${PORT}`)
  })
  
  localServer.on('error', (error) => {
    console.error('[LOCAL-SERVER] Express server error:', error)
    // Fallback: try another port
    if (error.code === 'EADDRINUSE') {
      const fallbackPort = PORT + 1
      console.log(`[LOCAL-SERVER] Port ${PORT} in use, trying ${fallbackPort}...`)
      localServer = server.listen(fallbackPort, 'localhost', () => {
        console.log(`[LOCAL-SERVER] Express server running on http://localhost:${fallbackPort}`)
        mainWindow.loadURL(`http://localhost:${fallbackPort}`)
      })
    }
  })
}

app.whenReady().then(() => {
  // Configure session to store cookies persistently
  // persist: prefix means data is saved to
  //  disk (cookies, localStorage, cache). 
  //  Without persist:, it would be in-memory only (cleared on app close).
  const ses = session.fromPartition('persist:session')
  // storage locatiion %APPDATA%
  
  // Ensure cookies are persisted and configure for better session handling
  //listens for cookie changes (electron api)
  ses.cookies.on('changed', (event, cookie, cause, removed) => {
    if (cookie.name === 'session_token') {
      console.log(`[SESSION] Cookie ${removed ? 'removed' : 'changed'}:`, {
        name: cookie.name,
        value: cookie.value.substring(0, 8) + '...',
        domain: cookie.domain,
        path: cookie.path,
        httpOnly: cookie.httpOnly,
        secure: cookie.secure,
        sameSite: cookie.sameSite,
        cause: cause
      })
    }
  })
  
  // Configure session for better cookie handling
  ses.webRequest.onBeforeSendHeaders((details, callback) => {
    // Debug outgoing requests
    if (details.url.includes('localhost:8080')) {
      console.log(`[SESSION] Outgoing request to: ${details.url}`)
    }
    callback({ requestHeaders: details.requestHeaders })
  })
  
  createWindow()
  setupTrayIcon()
  
  setTimeout(checkInternetConnection, 5000)
  setInterval(checkInternetConnection, 30000)
})

//on window-all-closed all the os win, linux and mac have to
//keep the app in the taskbar
//unless the user click exit
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    // Close local server before quitting
    if (localServer) {
      localServer.close(() => {
        console.log('[LOCAL-SERVER] Express server closed')
      })
    }
    app.quit()
  }else {
    // For macOS, we don't quit the app when all windows are closed
    // Instead, we keep the app running in the background and show a notification
    showNotificationSafely('C&D Messenger', 'App is still running in the background. Click the dock icon to reopen.', 'macos-background')
  }
}) 


app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

// Cleanup before quitting
app.on('before-quit', () => {
  app.isQuiting = true
  if (localServer) {
    localServer.close(() => {
      console.log('[LOCAL-SERVER] Express server closed on app quit')
    })
  }
})





//ping google to check connectivity in local environment
//the work around cause everything runs in localhost
//so funcs like net.isOnline doesnt function properly
// Check internet periodically after app is ready
//ping google very 30 seconds
function checkInternetConnection() {
  const ping = net.fetch('https://google.com', { method: 'HEAD'})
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


//add task bar icon for mac, linux and windows
//and prevent default behavior of shutting down the app
//when user clicks (X) button on windows and linux
function setupTrayIcon() {
  let iconPath
  
  if (process.platform === 'win32') {
    iconPath = path.join(__dirname, 'build', 'icons', 'win', 'icon.ico')
  } else {
    iconPath = path.join(__dirname, 'build', 'icons', 'png', '32x32.png')
  }

  try {
    tray = new Tray(iconPath)
    
    tray.setToolTip('Social Network App')

    tray.on('click', () => {
      if (mainWindow) {
        mainWindow.isVisible() ? mainWindow.hide() : mainWindow.show()
      }
    })

    const contextMenu = Menu.buildFromTemplate([
      { label: 'Show App', click: () => mainWindow.show() },
      { 
        label: 'Logout', 
        click: async () => {
          try {
            const ses = session.fromPartition('persist:session')
            await ses.clearStorageData()
            console.log('[SESSION] Session cleared via tray menu')
            if (mainWindow) {
              mainWindow.reload()
            }
          } catch (error) {
            console.error('[SESSION] Error clearing session via tray:', error)
          }
        }
      },
      { label: 'Quit',
        click: () => {
          app.isQuiting = true
          app.quit()
        }
      }
    ])
    
    tray.setContextMenu(contextMenu)
  } catch (error) {
    console.error('Failed to create tray icon:', error)
  }
}



