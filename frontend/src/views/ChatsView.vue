<template>
  <div class="chats-view">
    <!-- DESKTOP APP: Full-screen messenger -->
    <template v-if="isDesktop">
      <DesktopSidebar />
      <DesktopChatArea />
    </template>
    
    <!-- WEB APP: Original floating chat windows -->
    <template v-else>
      <ChatSidebar />
      <ChatWindowsContainer />
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useChatStore } from '@/stores/chat'

// Desktop components
import DesktopSidebar from '@/components/chat-desktop/DesktopSidebar.vue'
import DesktopChatArea from '@/components/chat-desktop/DesktopChatArea.vue'

// Web components
import ChatSidebar from '@/components/chat/chatsidebar.vue'
import ChatWindowsContainer from '@/components/chat/chatwindowscontainer.vue'

const chatStore = useChatStore()

// Check if running as desktop app
const isDesktop = ref(typeof window !== 'undefined' && window.electron?.isDesktop === true)

onMounted(() => {
  // Fetch conversations on mount
  chatStore.fetchConversations()
})
</script>

<style scoped>
.chats-view {
  display: flex;
  width: 100%;
  height: 100%;
  overflow: hidden;
}
</style>
