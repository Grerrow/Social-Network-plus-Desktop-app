import { ref, computed, onMounted } from 'vue'

export function useConnectionStatus() {
  const isOffline = ref(false)

  onMounted(() => {
    if (window.electron?.onInternetStatus) {
      window.electron.onInternetStatus((isOnline) => {
        isOffline.value = !isOnline
      })
    }
  })

  return {
    isOffline,
    isOnline: computed(() => !isOffline.value)
  }
}
