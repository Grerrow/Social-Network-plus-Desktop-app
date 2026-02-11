const { contextBridge, ipcRenderer } = require('electron')

console.log('[PRELOAD] Setting up electron bridge')

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
// Be Secrrrd!!
contextBridge.exposeInMainWorld('electron', {
  isDesktop: true,
  platform: process.platform,
  versions: {
    node: process.versions.node,
    chrome: process.versions.chrome,
    electron: process.versions.electron
  },
  openExternal: (url) => {
    return ipcRenderer.invoke('open-external', url)
  },
  // onConnectionStatus: (callback) => {
  //   ipcRenderer.on('connection-status', (event, status) => callback(status))
  // }
  onInternetStatus: (callback) => {
    ipcRenderer.on('internet-status', (event, isOnline) => {
      callback(isOnline)
      console.log('[PRELOAD] Received internet status from main:', isOnline ? 'online' : 'offline')
    })
  }
})


