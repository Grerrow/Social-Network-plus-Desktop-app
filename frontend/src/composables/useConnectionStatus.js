import { ref, computed, onMounted, onUnmounted } from 'vue'

export function useConnectionStatus() {
  const isOffline = ref(!navigator.onLine)

  const handleOnline = () => {
    isOffline.value = false
    console.log('[CONNECTION] Back online')
  }

  const handleOffline = () => {
    isOffline.value = true
    console.log('[CONNECTION] Connection lost')
  }

  onMounted(() => {
    // If running in Electron, use net.isOnline() via IPC (more reliable)
    if (window.electron?.onInternetStatus) {
      console.log('[CONNECTION] Using Electron net.isOnline() for detection')
      window.electron.onInternetStatus((isOnline) => {
        isOffline.value = !isOnline
        console.log('[CONNECTION] Electron reports:', isOnline ? 'online' : 'offline')
      })
    }
    
    // Also listen to browser network events as backup
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    
    // Set initial status
    isOffline.value = !navigator.onLine
    
    if (!navigator.onLine) {
      console.log('[CONNECTION] App started offline')
    }
  })

  onUnmounted(() => {
    window.removeEventListener('online', handleOnline)
    window.removeEventListener('offline', handleOffline)
  })

  return {
    isOffline,
    isOnline: computed(() => !isOffline.value)
  }
}
