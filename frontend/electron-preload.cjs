const { contextBridge, ipcRenderer } = require('electron')

console.log('[PRELOAD] Setting up electron bridge')

// Track offline status
let isOffline = false

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
// Be Secrrrd!!
contextBridge.exposeInMainWorld('electronAPI', {
  isDesktop: true,
  platform: process.platform,
  isOffline: () => isOffline,
  versions: {
    node: process.versions.node,
    chrome: process.versions.chrome,
    electron: process.versions.electron
  },
  // External URLs
  openExternal: (url) => {
    return ipcRenderer.invoke('open-external', url)
  },
  // Notifications
  sendNewMessageNotification: () => {
    ipcRenderer.send('new-message')
  },
  // Internet status
  onInternetStatus: (callback) => {
    ipcRenderer.on('internet-status', (event, isOnline) => {
      isOffline = !isOnline
      callback(isOnline)
      console.log('[PRELOAD] Received internet status from main:', isOnline ? 'online' : 'offline')
    })
  },
  // Session management
  getSessionCookie: () => {
    return ipcRenderer.invoke('get-session-cookie')
  },
  clearSession: () => {
    return ipcRenderer.invoke('clear-session')
  },
  // Event listeners
  on: (channel, callback) => {
    const validChannels = ['session-restored', 'internet-status']
    if (validChannels.includes(channel)) {
      ipcRenderer.on(channel, callback)
    }
  },
  removeAllListeners: (channel) => {
    const validChannels = ['session-restored', 'internet-status']
    if (validChannels.includes(channel)) {
      ipcRenderer.removeAllListeners(channel)
    }
  }
})

// Maintain backward compatibility
contextBridge.exposeInMainWorld('electron', {
  isDesktop: true,
  platform: process.platform,
  isOffline: () => isOffline,
  versions: {
    node: process.versions.node,
    chrome: process.versions.chrome,
    electron: process.versions.electron
  },
  openExternal: (url) => {
    return ipcRenderer.invoke('open-external', url)
  },
  sendNewMessageNotification: () => {
    ipcRenderer.send('new-message')
  },
  onInternetStatus: (callback) => {
    ipcRenderer.on('internet-status', (event, isOnline) => {
      isOffline = !isOnline
      callback(isOnline)
      console.log('[PRELOAD] Received internet status from main:', isOnline ? 'online' : 'offline')
    })
  }
})


