<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { useNotificationsStore } from '@/stores/notifications'
import { useChatStore } from '@/stores/chat'
import { useAuthStore } from '@/stores/auth'

const store = useNotificationsStore()
const chatStore = useChatStore()
const authStore = useAuthStore()
const socket = ref(null)
let pingInterval = null
let reconnectTimeout = null

// Watch for logout
watch(() => authStore.user, (newUser, oldUser) => {
  if (oldUser && !newUser) {
    // User logged out
    console.log('[WS] User logged out, resetting chat')
    chatStore.reset()
    disconnect()
  } else if (!oldUser && newUser) {
    // User logged in
    console.log('[WS] User logged in, connecting')
    connect()
  }
}, { immediate: false })

const WS_URL = import.meta.env.VITE_WS_URL



const connect = () => {
  // Double-check authentication before connecting
  if (!authStore.user || !authStore.isAuthenticated) {
    console.log('[WS] Not authenticated, skipping connection')
    return
  }
  
  if (socket.value) {
    socket.value.close()
    socket.value = null
  }

  console.log('[WS] Connecting...')
  socket.value = new WebSocket(WS_URL)

  socket.value.onopen = () => {
    console.log('[WS] Connected')
    
    // Store WebSocket instance
    chatStore.setWebSocket(socket.value)
    
    // Send current incognito state immediately after connecting
    if (authStore.user?.incognito) {
      socket.value.send(JSON.stringify({ 
        type: 'incognito_toggle', 
        data: { incognito: true } 
      }))
    }
    
    chatStore.initCurrentUser()
    chatStore.loadOpenChats()
    startPing()
  }

  socket.value.onmessage = (event) => {
    try {
      const message = JSON.parse(event.data)
      console.log('[WS] Received:', message.type)

      switch (message.type) {
        case 'pong':
          break
        case 'message_blocked':
          console.warn('[WS] Message blocked:', message.data.reason)
          break
        case 'notification':
          if (window.location.pathname === '/notifications') {
            store.fetchNotifications()
          } else {
            store.addNotificationSignal(message.data)
          }
          break
        case 'private_message':
          chatStore.addMessage(message.data)
          window.electronAPI?.sendNewMessageNotification()
          break
          case 'group_message':
          chatStore.addGroupMessage(message.data)
          window.electronAPI?.sendNewMessageNotification()
          break
        case 'new_message_notification':
          // update the chat in chat sidebar notification indicator
          chatStore.notifyChat(message.data)
          break
        case 'presence:init':
          chatStore.setOnlineUsers(message.data)
          break
        case 'presence':
          chatStore.updateUserPresence(message.data.user_id, message.data.online)
          break
        case 'group_invitation':
          store.addNotificationSignal(message.data)
          break
        case 'group_join_request':
          store.addNotificationSignal(message.data)
          break
          case 'group_join_request_approved':
          store.addNotificationSignal(message.data)
          break
        case 'event_created':
          store.addNotificationSignal(message.data)
          break
      }
    } catch (e) {
      console.error('[WS] Parse error:', e)
    }
  }

  socket.value.onclose = (event) => {
    console.log('[WS] Closed:', event.code)
    stopPing()
    chatStore.clearOnlineUsers()
    chatStore.setWebSocket(null)
    
    // User-friendly error messages for connection issues
    if (event.code === 1006 || event.code === 1005) {
      console.error('[WS] ⚠️ Cannot connect to backend. Make sure Docker is running:')
      console.error('[WS] → Run: docker compose up backend')
    }
    
    // Only reconnect if user is still logged in
    if (authStore.user) {
      reconnectTimeout = setTimeout(() => {
        console.log('[WS] Reconnecting...')
        connect()
      }, 2000)
    }
  }

  socket.value.onerror = (err) => {
    console.error('[WS] ❌ WebSocket connection error')
    console.error('[WS] ⚠️ Is the backend running? Start it with: docker compose up backend')
  }
}

const disconnect = () => {
  stopPing()
  if (reconnectTimeout) {
    clearTimeout(reconnectTimeout)
    reconnectTimeout = null
  }
  if (socket.value) {
    socket.value.close()
    socket.value = null
  }
}

const startPing = () => {
  stopPing()
  pingInterval = setInterval(() => {
    if (socket.value && socket.value.readyState === WebSocket.OPEN) {
      socket.value.send(JSON.stringify({ type: 'ping' }))
    }
  }, 25000)
}

const stopPing = () => {
  if (pingInterval) {
    clearInterval(pingInterval)
    pingInterval = null
  }
}


onMounted(() => {
  if (authStore.user) {
    connect()
  }
})

onBeforeUnmount(() => {
  disconnect()
})

// when user toggles incognito mode, we want to send a message
// to the server for the readPump to update the OnlineStatus of the user
//in WebSocketClient structure to false, so that the user will appear offline to other users
// watch for changes in incognito mode and send a message to the server
watch(() => authStore.isIncognito, (newVal) => {
  if (socket.value && socket.value.readyState === WebSocket.OPEN) {
    socket.value.send(JSON.stringify({ type: 'incognito_toggle', data: { incognito: newVal } }))
  }
})
</script>