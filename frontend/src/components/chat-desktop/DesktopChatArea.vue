<template>
  <div class="desktop-chat-area">
    <!-- Incognito mode notification -->
    <IncognitoPopUp :show="showIncognitoWarning" />
    <!-- Offline notification -->
    
    <!-- Empty state -->
    <div v-if="!activeChat && !activeGroup" class="empty-state">
      <div class="empty-content">
        <div class="empty-illustration">
          <!-- Custom SVG illustration -->
          <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="60" cy="60" r="60" fill="#f6f0f9" opacity="0.6"/>
            <circle cx="60" cy="60" r="40" fill="#92bfb1" opacity="0.8"/>
            <path d="M45 50c0-8.284 6.716-15 15-15s15 6.716 15 15v10c0 2.761-2.239 5-5 5H50c-2.761 0-5-2.239-5-5V50z" fill="white"/>
            <circle cx="52" cy="55" r="3" fill="#92bfb1"/>
            <circle cx="68" cy="55" r="3" fill="#92bfb1"/>
            <path d="M55 62c2 2 5 2 10 0" stroke="#92bfb1" stroke-width="2" stroke-linecap="round"/>
            <!-- Message bubbles -->
            <rect x="30" y="80" width="25" height="15" rx="7" fill="#f6bd60" opacity="0.7"/>
            <rect x="65" y="85" width="20" height="12" rx="6" fill="#92bfb1" opacity="0.5"/>
            <rect x="40" y="98" width="30" height="10" rx="5" fill="#f6bd60" opacity="0.4"/>
          </svg>
        </div>
        
        <div class="empty-text">
          <h2>Welcome to C&D Messenger</h2>
          <p>Ready to connect? Select a conversation from the sidebar.</p>
        </div>
        
        <div class="empty-decoration">
          <div class="floating-dot dot-1"></div>
          <div class="floating-dot dot-2"></div>
          <div class="floating-dot dot-3"></div>
        </div>
      </div>
    </div>

    <!-- Active chat -->
    <div v-else class="chat-container">
      <!-- Chat header -->
      <div class="chat-header">
        <div class="header-left">
          <div class="chat-avatar">
            <img 
              v-if="activeChat?.avatar" 
              :src="getImageUrl(activeChat.avatar)" 
              alt="Avatar"
            />
            <img 
              v-else-if="activeChat"
              :src="'/images/placeholder.png'"
              alt="Avatar"
            />
            <div v-else-if="activeGroup" class="avatar-placeholder">
              {{ activeGroup.group_name?.charAt(0).toUpperCase() }}
            </div>
          </div>
          <div class="header-info">
            <h3>{{ activeChat?.username || activeGroup?.group_name }}</h3>
            <span v-if="activeChat?.online" class="status-online">online</span>
            <span v-else-if="activeChat" class="status-offline">offline</span>
            <span v-else class="status-group">Group chat</span>
          </div>
        </div>
        <div class="header-actions">
          <div class="search-wrapper">
            <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"/>
              <path d="m21 21-4.35-4.35"/>
            </svg>
            <input 
              type="text" 
              placeholder="Search messages..." 
              v-model="searchQuery"
              class="search-input"
            />
          </div>
        </div>
      </div>

      <!-- Messages area -->
      <div class="messages-container" ref="messagesContainer">
        <div class="messages-list">
          <div v-if="messages.length === 0" class="no-messages">
            <span>No messages yet. Start the conversation!</span>
          </div>
          
          <div 
            v-for="(message, index) in messages" 
            :key="message.id"
            class="message-wrapper"
            :class="{ 'own-message': isOwnMessage(message) }"
          >
            <!-- Date separator -->
            <div v-if="showDateSeparator(index)" class="date-separator">
              <span>{{ formatDate(message.created_at) }}</span>
            </div>

            <div class="message-bubble">
              <!-- Sender name for group chats -->
              <div v-if="activeGroup && !isOwnMessage(message)" class="message-sender">
                {{ message.sender_username }}
              </div>
              
              <!-- Message content -->
              <div class="message-content">
                <div v-if="message.content && isImageUrl(message.content)" class="message-image">
                  <img 
                    :src="getImageUrl(message.content)" 
                    :alt="message.content" 
                    loading="lazy"
                  />
                </div>
                <div v-else class="message-text">
                  {{ message.content }}
                </div>
              </div>

              <!-- Message time -->
              <div class="message-time">
                {{ formatMessageTime(message.created_at) }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Input area -->
      <div class="input-container">
        <button class="icon-btn attach-btn" @click="triggerImageUpload" title="Attach file">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
          <circle cx="8.5" cy="8.5" r="1.5"/>
          <polyline points="21 15 16 10 5 21"/>
        </svg>
        </button>
        
        <input 
          ref="imageInput" 
          type="file" 
          accept="image/jpeg,image/png,image/gif" 
          style="display: none"
          @change="handleImageUpload"
        />
        
        <div class="input-wrapper">
          <textarea
            v-model="messageText"
            placeholder="Write a message..."
            class="message-input"
            rows="1"
            @keydown.enter.exact.prevent="sendMessage"
            @input="autoResize"
            ref="messageInput"
          ></textarea>
        </div>

        <div class="emoji-picker-wrapper">
          <button class="icon-btn emoji-btn" @click="toggleEmojiPicker" title="Emoji">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <path d="M8 14s1.5 2 4 2 4-2 4-2"/>
              <line x1="9" y1="9" x2="9.01" y2="9"/>
              <line x1="15" y1="9" x2="15.01" y2="9"/>
            </svg>
          </button>
          
          <!-- Emoji picker dropdown -->
          <transition name="emoji-fade">
            <div v-if="showEmojiPicker" class="emoji-picker" @click.stop>
              <div class="emoji-grid">
                <button 
                  v-for="emoji in emojis" 
                  :key="emoji"
                  @click="insertEmoji(emoji)"
                  class="emoji-item"
                  :title="emoji"
                >
                  {{ emoji }}
                </button>
              </div>
            </div>
          </transition>
        </div>
        
        <button 
          @click="sendMessage"
          class="send-btn"
          :class="{ 'active': messageText.trim() || pendingImage }"
          :disabled="!messageText.trim() && !pendingImage"
        >
          <span>Send</span>
        </button>
      </div>

      <!-- Image preview -->
      <div v-if="pendingImage" class="image-preview-container">
        <div class="image-preview">
          <img :src="pendingImage.preview" :alt="pendingImage.name" />
          <button 
            type="button" 
            class="remove-image-btn"
            @click="removePendingImage"
          >
            ×
          </button>
        </div>
      </div>

      <!-- Upload progress -->
      <div v-if="isUploading" class="upload-progress">
        <div class="spinner"></div>
        <span>Uploading image...</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { useChatStore } from '@/stores/chat'
import { useAuthStore } from '@/stores/auth'
import api from '@/services/api'
import IncognitoPopUp from '../IncognitoPopUp.vue'


const chatStore = useChatStore()
const authStore = useAuthStore()
const messageText = ref('')
const messagesContainer = ref(null)
const messageInput = ref(null)
const searchQuery = ref('')
const showEmojiPicker = ref(false)
const imageInput = ref(null)
const pendingImage = ref(null)
const isUploading = ref(false)
const showIncognitoWarning = ref(false)

const API_BASE_URL = import.meta.env.VITE_API_URL

// Extended emoji collection
const emojis = [
  '😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇',
  '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚',
  '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🤩',
  '🥳', '😏', '😒', '😞', '😔', '😟', '😕', '🙁', '😣', '😖',
  '😫', '😩', '🥺', '😢', '😭', '😤', '😠', '😡', '🤬', '🤯',
  '😳', '🥵', '🥶', '😱', '😨', '😰', '😥', '😓', '🤗', '🤔',
  '🤭', '🤫', '🤥', '😶', '😐', '😑', '😬', '🙄', '😯', '😦',
  '👍', '👎', '👊', '✊', '🤛', '🤜', '🤞', '✌️', '🤟', '🤘',
  '👌', '🤌', '🤏', '👈', '👉', '👆', '👇', '☝️', '👋', '🤚',
  '🖐️', '✋', '🖖', '👏', '🙌', '👐', '🤲', '🤝', '🙏', '✍️',
  '💪', '🦾', '🦿', '🦵', '🦶', '👂', '🦻', '👃', '🧠', '🫀',
  '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔',
  '❤️‍🔥', '❤️‍🩹', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '💟',
  '🔥', '💯', '💢', '💥', '💫', '💦', '💨', '🕳️', '💬', '👁️‍🗨️',
  '🗨️', '🗯️', '💭', '💤', '🎉', '🎊', '🎈', '🎁', '🏆', '🥇'
]

const activeChat = computed(() => {
  if (!chatStore.activeChatId || chatStore.activeChatIsGroup) return null
  return chatStore.conversations.find(c => c.id === chatStore.activeChatId)
})

const activeGroup = computed(() => {
  if (!chatStore.activeChatId || !chatStore.activeChatIsGroup) return null
  return chatStore.groups.find(g => g.id === chatStore.activeChatId)
})

const messages = computed(() => {
  if (!chatStore.activeChatId) return []
  
  let allMessages = []
  if (chatStore.activeChatIsGroup) {
    allMessages = chatStore.groupMessages[chatStore.activeChatId] || []
  } else {
    allMessages = chatStore.messages[chatStore.activeChatId] || []
  }

  // Filter by search query
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase()
    return allMessages.filter(msg => 
      msg.content?.toLowerCase().includes(query) ||
      msg.sender_username?.toLowerCase().includes(query)
    )
  }

  return allMessages
})

watch(() => messages.value.length, () => {
  nextTick(() => scrollToBottom())
})

function getImageUrl(path) {
  if (!path) return ''
  return path.startsWith('http') ? path : `${API_BASE_URL}${path}`
}
const isImageUrl = (content) => {
  return content?.startsWith('/images/')
}

function isOwnMessage(message) {
  return message.sender_id === chatStore.currentUser?.id
}

function formatDate(timestamp) {
  // Handle both Unix seconds and milliseconds
  const ms = timestamp < 10000000000 ? timestamp * 1000 : timestamp
  const date = new Date(ms)
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  if (date.toDateString() === today.toDateString()) return 'Today'
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday'
  
  return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}

function formatMessageTime(timestamp) {
  // Handle both Unix seconds and milliseconds
  const ms = timestamp < 10000000000 ? timestamp * 1000 : timestamp
  const date = new Date(ms)
  
  return date.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: false  // 24-hour format
  })
}

function showDateSeparator(index) {
  if (index === 0) return true
  const currentDate = new Date(messages.value[index].created_at).toDateString()
  const previousDate = new Date(messages.value[index - 1].created_at).toDateString()
  return currentDate !== previousDate
}

async function sendMessage() {
  if (!messageText.value.trim() && !pendingImage.value) return
  
  // Check if user is in incognito mode or offline
  if (authStore.isIncognito || authStore.isOffline) {
    showIncognitoWarning.value = true
    setTimeout(() => {
      showIncognitoWarning.value = false
    }, 3000)
    return
  }
  
  try {
    let imageUrl = null

    // Upload image if present
    if (pendingImage.value) {
      isUploading.value = true
      const uploadResult = await api.uploadImage(pendingImage.value.file, 'message')
      imageUrl = uploadResult.image_url
      isUploading.value = false
    }

    const content = messageText.value.trim() || imageUrl
    
    if (chatStore.activeChatIsGroup) {
      await chatStore.sendGroupMessage(chatStore.activeChatId, content)
    } else {
      await chatStore.sendPrivateMessage(chatStore.activeChatId, content)
    }

    messageText.value = ''
    removePendingImage()
    showEmojiPicker.value = false
  } catch (error) {
    console.error('Failed to send message:', error)
    isUploading.value = false
    alert('Failed to send message')
  }
}

function triggerImageUpload() {
  imageInput.value?.click()
}

function handleImageUpload(event) {
  const file = event.target.files?.[0]
  if (!file) return

  if (!['image/jpeg', 'image/png', 'image/gif'].includes(file.type)) {
    alert('Only JPEG, PNG, and GIF images are allowed')
    imageInput.value.value = ''
    return
  }

  if (file.size > 5 * 1024 * 1024) {
    alert('Image must be less than 5MB')
    imageInput.value.value = ''
    return
  }

  const reader = new FileReader()
  reader.onload = (e) => {
    pendingImage.value = {
      file,
      name: file.name,
      preview: e.target?.result
    }
  }
  reader.readAsDataURL(file)
}

function removePendingImage() {
  pendingImage.value = null
  if (imageInput.value) imageInput.value.value = ''
}

function autoResize() {
  const textarea = messageInput.value
  if (textarea) {
    textarea.style.height = 'auto'
    textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px'
  }
}

function scrollToBottom() {
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

function toggleEmojiPicker() {
  showEmojiPicker.value = !showEmojiPicker.value
}

function insertEmoji(emoji) {
  messageText.value += emoji
  showEmojiPicker.value = false
  // Focus back on input
  nextTick(() => {
    if (messageInput.value) {
      messageInput.value.focus()
    }
  })
}

// Close emoji picker when clicking outside
function handleClickOutside(e) {
  if (showEmojiPicker.value && !e.target.closest('.emoji-picker-wrapper')) {
    showEmojiPicker.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
:root {
  --lavender-mist: #f6f0f9;
  --ink-black: #0d1321;
  --honey-bronze: #f6bd60;
  --muted-teal: #92bfb1;
}

.desktop-chat-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: #f8f8f8;
  height: 100%;
}

/* Empty state */
.empty-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 40px;
  background: linear-gradient(135deg, #f8f8f8 0%, #f2f2f2 100%);
  position: relative;
  overflow: hidden;
}

.empty-content {
  max-width: 500px;
  text-align: center;
  position: relative;
  z-index: 2;
}

.empty-illustration {
  margin-bottom: 32px;
  animation: float 6s ease-in-out infinite;
}

.empty-text {
  margin-bottom: 40px;
}

.empty-text h2 {
  font-size: 28px;
  font-weight: 700;
  color: var(--ink-black);
  margin: 0 0 12px 0;
  background: linear-gradient(135deg, var(--ink-black) 0%, #2a3546 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;  
  line-height: 1.2;
}

.empty-text p {
  font-size: 16px;
  color: rgba(13, 19, 33, 0.6);
  line-height: 1.5;
  margin: 0;
  font-weight: 400;
}



.empty-decoration {
  position: absolute;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
  pointer-events: none;
  z-index: 1;
}

.floating-dot {
  position: absolute;
  border-radius: 50%;
  background: var(--honey-bronze);
  opacity: 0.1;
}

.dot-1 {
  width: 80px;
  height: 80px;
  top: 20%;
  left: 15%;
  animation: float-slow 8s ease-in-out infinite;
}

.dot-2 {
  width: 60px;
  height: 60px;
  top: 60%;
  right: 20%;
  animation: float-slow 10s ease-in-out infinite reverse;
}

.dot-3 {
  width: 40px;
  height: 40px;
  bottom: 25%;
  left: 25%;
  background: var(--muted-teal);
  animation: float-slow 12s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { 
    transform: translateY(0px) scale(1); 
  }
  50% { 
    transform: translateY(-10px) scale(1.05); 
  }
}

@keyframes float-slow {
  0%, 100% { 
    transform: translateY(0px) translateX(0px);
    opacity: 0.1;
  }
  50% { 
    transform: translateY(-20px) translateX(10px);
    opacity: 0.2;
  }
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .empty-state {
    padding: 40px 20px;
  }
  
  .empty-text h2 {
    font-size: 24px;
  }
  
  .empty-text p {
    font-size: 15px;
  }
  

}

/* Chat container */
.chat-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #ffffff;
}

/* Header */
.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 24px;
  background: #ffffff;
  border-bottom: 1px solid #e8e8e8;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.chat-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  overflow: hidden;
}

.chat-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--honey-bronze);
  color: #ffffff;
  font-weight: 700;
  font-size: 18px;
}

.header-info h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--ink-black);
}

.status-online {
  font-size: 13px;
  color: #4caf50;
}

.status-offline {
  font-size: 13px;
  color: rgba(13, 19, 33, 0.5);
}

.status-group {
  font-size: 13px;
  color: rgba(13, 19, 33, 0.5);
}

.header-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.search-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  width: 280px;
}

.search-icon {
  position: absolute;
  left: 12px;
  color: rgba(13, 19, 33, 0.4);
  pointer-events: none;
}

.search-input {
  width: 100%;
  padding: 8px 12px 8px 36px;
  border: 2px solid rgba(246, 189, 96, 0.3);
  border-radius: 20px;
  font-size: 13px;
  background: #ffffff;
  transition: all 0.2s;
}

.search-input:focus {
  outline: none;
  border-color: var(--honey-bronze);
  box-shadow: 0 0 0 3px rgba(246, 189, 96, 0.1);
}

/* Messages */
.messages-container {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  background: #f8f8f8;
}

.messages-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.no-messages {
  text-align: center;
  padding: 40px;
  color: rgba(13, 19, 33, 0.4);
}

.date-separator {
  text-align: center;
  margin: 16px 0;
}

.date-separator span {
  background: rgba(13, 19, 33, 0.08);
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  color: rgba(13, 19, 33, 0.6);
}

.message-wrapper {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  max-width: 100%;
  width: 100%;
}

.message-wrapper.own-message {
  align-items: flex-end;
}

.message-bubble {
  max-width: 45%;
  min-width: 100px;
  background: #ffffff;
  border-radius: 16px;
  padding: 10px 14px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
  word-wrap: break-word;
  overflow-wrap: break-word;
  word-break: break-word;
}

.own-message .message-bubble {
  background: var(--muted-teal);
  color: #ffffff;
}

.message-sender {
  font-size: 12px;
  font-weight: 600;
  color: var(--honey-bronze);
  margin-bottom: 4px;
}

.message-content {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.message-image img {
  max-width: 300px;
  border-radius: 12px;
}

.message-text {
  font-size: 14px;
  line-height: 1.4;
  word-wrap: break-word;
}

.own-message .message-text {
  color: #ffffff;
}

.message-time {
  font-size: 11px;
  color: rgba(13, 19, 33, 0.5);
  margin-top: 4px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.own-message .message-time {
  color: rgba(255, 255, 255, 0.7);
}

.message-status {
  color: var(--honey-bronze);
}

/* Input */
.input-container {
  display: flex;
  align-items: flex-end;
  gap: 12px;
  padding: 16px 24px;
  background: #ffffff;
  border-top: 1px solid #e8e8e8;
}

.icon-btn {
  background: transparent;
  border: none;
  font-size: 20px;
  cursor: pointer;
  padding: 8px;
  border-radius: 50%;
  transition: background 0.2s;
  /* change color */
  color: #7da99d;
}

.icon-btn:hover {
  background: rgba(13, 19, 33, 0.05);
}

.input-wrapper {
  flex: 1;
  background: #f8f8f8;
  border-radius: 20px;
  padding: 8px 16px;
}

.message-input {
  width: 100%;
  border: none;
  background: transparent;
  font-size: 14px;
  font-family: inherit;
  resize: none;
  max-height: 120px;
  line-height: 1.5;
}

.message-input:focus {
  outline: none;
}

.send-btn {
  background: var(--muted-teal);
  /* increase the distance from the bottom */
  margin-bottom: 1.6px;
  color: #ffffff;
  border: none;
  padding: 12px 24px;
  border-radius: 20px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  opacity: 0.5;
}

.send-btn.active {
  opacity: 1;
}

.send-btn.active:hover {
  background: #7da99d;
  transform: translateY(-1px);
}

.send-btn:disabled {
  cursor: not-allowed;
}

/* Emoji Picker */
.emoji-picker-wrapper {
  position: relative;
}

.emoji-picker {
  position: absolute;
  bottom: 100%;
  right: 0;
  margin-bottom: 8px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(13, 19, 33, 0.15);
  border: 2px solid rgba(246, 189, 96, 0.3);
  padding: 12px;
  width: 320px;
  max-height: 280px;
  overflow-y: auto;
  z-index: 1000;
}

.emoji-grid {
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  gap: 4px;
}

.emoji-item {
  background: transparent;
  border: none;
  font-size: 24px;
  padding: 6px;
  cursor: pointer;
  border-radius: 8px;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 1;
}

.emoji-item:hover {
  background: rgba(246, 189, 96, 0.15);
  transform: scale(1.2);
}

.emoji-item:active {
  transform: scale(1.1);
}

/* Emoji picker scrollbar */
.emoji-picker::-webkit-scrollbar {
  width: 6px;
}

.emoji-picker::-webkit-scrollbar-track {
  background: transparent;
}

.emoji-picker::-webkit-scrollbar-thumb {
  background: rgba(13, 19, 33, 0.1);
  border-radius: 3px;
}

.emoji-picker::-webkit-scrollbar-thumb:hover {
  background: rgba(13, 19, 33, 0.2);
}

/* Emoji picker animation */
.emoji-fade-enter-active,
.emoji-fade-leave-active {
  transition: all 0.2s ease;
}

.emoji-fade-enter-from,
.emoji-fade-leave-to {
  opacity: 0;
  transform: translateY(10px);
}

/* Image Preview */
.image-preview-container {
  padding: 8px 24px 0;
  background: #ffffff;
}

.image-preview {
  position: relative;
  width: fit-content;
  max-width: 200px;
}

.image-preview img {
  width: 100%;
  height: auto;
  border-radius: 12px;
  border: 2px solid rgba(246, 189, 96, 0.3);
  max-height: 150px;
  object-fit: cover;
}

.remove-image-btn {
  position: absolute;
  top: -8px;
  right: -8px;
  width: 28px;
  height: 28px;
  background: #d32f2f;
  color: white;
  border: none;
  border-radius: 50%;
  font-size: 20px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  font-weight: 700;
  border: 2px solid white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.remove-image-btn:hover {
  background: #b71c1c;
  transform: scale(1.1);
}

/* Upload Progress */
.upload-progress {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 24px;
  background: rgba(246, 189, 96, 0.1);
  border-top: 1px solid rgba(246, 189, 96, 0.3);
  font-size: 14px;
  color: var(--ink-black);
  font-weight: 600;
}

.spinner {
  width: 20px;
  height: 20px;
  border: 3px solid rgba(246, 189, 96, 0.2);
  border-top-color: var(--honey-bronze);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Scrollbar */
.messages-container::-webkit-scrollbar {
  width: 6px;
}

.messages-container::-webkit-scrollbar-track {
  background: transparent;
}

.messages-container::-webkit-scrollbar-thumb {
  background: rgba(13, 19, 33, 0.1);
  border-radius: 3px;
}

.messages-container::-webkit-scrollbar-thumb:hover {
  background: rgba(13, 19, 33, 0.2);
}
</style>
