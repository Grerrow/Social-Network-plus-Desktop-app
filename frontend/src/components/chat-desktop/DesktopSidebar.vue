<template>
  <div class="desktop-sidebar">
    <!-- Search bar -->
    <div class="sidebar-search">
      <div class="search-wrapper">
        <span class="search-icon"></span>
        <input 
          type="text" 
          placeholder="Search contacts or groups..." 
          v-model="searchQuery"
          class="search-input"
        />
      </div>
    </div>

    <!-- Contacts list -->
    <div class="contacts-section">
      <div class="section-header">
        <h3>Direct Messages</h3>
        <span class="count">{{ filteredPrivate.length }}</span>
      </div>
      <div class="contacts-list">
        <div 
          v-for="conv in filteredPrivate" 
          :key="conv.id" 
          @click="selectChat(conv.id)"
          class="contact-item"
          :class="{ 'active': selectedChatId === conv.id, 'has-unread': conv.unreadCount > 0 }"
        >
          <div class="contact-avatar" :class="{ 'online': conv.online }">
            <img 
              v-if="conv.avatar" 
              :src="getImageUrl(conv.avatar)" 
              alt="Avatar"
            />
            <img 
              v-else
              :src="'/images/placeholder.png'"
              alt="Avatar"
            />
          </div>
          
          
          <div class="contact-info">
            <div class="contact-header">
              <span class="contact-name">{{ conv.username }}</span>
              <span class="contact-time">{{ formatTime(conv.lastMessageTime) }}</span>
            </div>
            <div class="contact-preview">
                <!-- maybe add that -->
              <!-- <span class="preview-text">{{ conv.lastMessage || 'No messages yet' }}</span> -->
              <span v-if="conv.unreadCount > 0" class="unread-badge">
                {{ conv.unreadCount > 99 ? '99+' : conv.unreadCount }}
              </span>
              
            </div>
          </div>
        </div>

        <div v-if="filteredPrivate.length === 0" class="no-contacts">
          <span v-if="searchQuery">No contacts found</span>
          <span v-else>No conversations yet</span>
        </div>
      </div>
    </div>

    <!-- Group chats -->
    <div class="contacts-section">
      <div class="section-header">
        <h3>Group Chats</h3>
        <span class="count">{{ filteredGroups.length }}</span>
      </div>
      <div class="contacts-list">
        <div 
          v-for="group in filteredGroups" 
          :key="'group-' + group.id" 
          @click="selectGroupChat(group.id)"
          class="contact-item"
          :class="{ 'active': selectedGroupId === group.id }"
        >
          <div class="contact-avatar group-avatar">
            <div class="avatar-placeholder">
              {{ group.group_name?.charAt(0).toUpperCase() }}
            </div>
          </div>
          
          <div class="contact-info">
            <div class="contact-header">
              <span class="contact-name">{{ group.group_name }}</span>
              <span class="contact-time">{{ formatTime(group.lastMessageTime) }}</span>
            </div>
            <!-- <div class="contact-preview">
              <span class="preview-text">{{ group.lastMessage || 'Group chat' }}</span>
            </div> -->
          </div>
        </div>

        <div v-if="filteredGroups.length === 0" class="no-contacts">
          <span v-if="searchQuery">No groups found</span>
          <span v-else>No group chats yet</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useChatStore } from '@/stores/chat'

const chatStore = useChatStore()
const searchQuery = ref('')
const selectedChatId = ref(null)
const selectedGroupId = ref(null)

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'

const filteredPrivate = computed(() => {
  if (!searchQuery.value) return chatStore.conversations
  return chatStore.conversations.filter(c => 
    c.username?.toLowerCase().includes(searchQuery.value.toLowerCase())
  )
})

const filteredGroups = computed(() => {
  if (!searchQuery.value) return chatStore.groups
  return chatStore.groups.filter(g => 
    g.group_name?.toLowerCase().includes(searchQuery.value.toLowerCase())
  )
})

function getImageUrl(path) {
  if (!path) return ''
  return path.startsWith('http') ? path : `${API_BASE_URL}${path}`
}

function selectChat(chatId) {
  selectedChatId.value = chatId
  selectedGroupId.value = null
  chatStore.setActiveChat(chatId, false)
}

function selectGroupChat(groupId) {
  selectedGroupId.value = groupId
  selectedChatId.value = null
  chatStore.setActiveChat(groupId, true)
}

function formatTime(timestamp) {
  if (!timestamp) return ''
  const date = new Date(timestamp)
  const now = new Date()
  const diffMs = now - date
  const diffMins = Math.floor(diffMs / 60000)
  
  if (diffMins < 1) return 'now'
  if (diffMins < 60) return `${diffMins}m`
  
  const diffHours = Math.floor(diffMins / 60)
  if (diffHours < 24) return `${diffHours}h`
  
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
</script>

<style scoped>
:root {
  --lavender-mist: #f6f0f9;
  --ink-black: #0d1321;
  --honey-bronze: #f6bd60;
  --muted-teal: #92bfb1;
}

.desktop-sidebar {
  width: 500px;
  height: 100%;
  background: linear-gradient(to bottom, #ffffff 0%, var(--lavender-mist) 100%);
  border-right: 2px solid rgba(246, 189, 96, 0.2);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* Search */
.sidebar-search {
  padding: 16px;
  background: #ffffff;
  border-bottom: 1px solid #e8e8e8;
}

.search-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: 12px;
  font-size: 16px;
  color: rgba(13, 19, 33, 0.4);
}

.search-input {
  width: 100%;
  padding: 10px 12px 10px 40px;
  border: 2px solid rgba(246, 189, 96, 0.3);
  border-radius: 20px;
  font-size: 14px;
  background: #ffffff;
  transition: all 0.2s;
}

.search-input:focus {
  outline: none;
  border-color: var(--honey-bronze);
  background: #ffffff;
  box-shadow: 0 0 0 3px rgba(246, 189, 96, 0.1);
}

/* Sections */
.contacts-section {
  flex: 1;
  overflow-y: auto;
  min-height: 0;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 16px 8px;
  position: sticky;
  top: 0;
  background: #ffffff;
  z-index: 10;
}

.section-header h3 {
  font-size: 13px;
  font-weight: 600;
  color: rgba(13, 19, 33, 0.5);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin: 0;
}

.section-header .count {
  font-size: 12px;
  color: var(--ink-black);
  background: linear-gradient(135deg, var(--honey-bronze) 0%, #f7ce85 100%);
  padding: 2px 8px;
  border-radius: 10px;
  font-weight: 700;
}

/* Contacts list */
.contacts-list {
  padding: 0 8px;
}

.contact-item {
  display: flex;
  align-items: center;
  padding: 12px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
  gap: 12px;
  margin-bottom: 2px;
}

.contact-item:hover {
  background: linear-gradient(to right, rgba(246, 189, 96, 0.15), rgba(246, 240, 249, 0.8));
  transform: translateX(4px);
}

.contact-item.active {
  background: linear-gradient(135deg, var(--honey-bronze) 0%, #f7ce85 100%);
  box-shadow: 0 4px 12px rgba(246, 189, 96, 0.3);
}

.contact-item.active .contact-name,
.contact-item.active .preview-text,
.contact-item.active .contact-time {
  color: var(--ink-black);
  font-weight: 700;
}

.contact-item.has-unread {
  background: linear-gradient(to right, rgba(246, 189, 96, 0.12), rgba(246, 240, 249, 0.5));
  border-left: 3px solid var(--honey-bronze);
}

.contact-item.has-unread .contact-name {
  font-weight: 700;
  color: var(--ink-black);
}

/* Avatar */
.contact-avatar {
  position: relative;
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  overflow: hidden;
  border: 2px solid transparent;
  transition: all 0.3s ease;
}

.contact-avatar.online {
  border-color: var(--honey-bronze);
  box-shadow: 0 0 0 3px rgba(246, 189, 96, 0.2),
              0 0 12px rgba(246, 189, 96, 0.4);
  animation: pulseGlow 2s ease-in-out infinite;
}

@keyframes pulseGlow {
  0%, 100% {
    box-shadow: 0 0 0 3px rgba(246, 189, 96, 0.2),
                0 0 12px rgba(246, 189, 96, 0.4);
  }
  50% {
    box-shadow: 0 0 0 4px rgba(246, 189, 96, 0.3),
                0 0 16px rgba(246, 189, 96, 0.6);
  }
}

.contact-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--honey-bronze) 0%, #f7ce85 100%);
  color: #ffffff;
  font-weight: 700;
  font-size: 20px;
}

/* Contact info */
.contact-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.contact-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.contact-name {
  font-weight: 600;
  font-size: 15px;
  color: var(--ink-black);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.contact-time {
  font-size: 12px;
  color: rgba(13, 19, 33, 0.5);
  flex-shrink: 0;
}

.contact-preview {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.preview-text {
  font-size: 13px;
  color: rgba(13, 19, 33, 0.6);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
}

.unread-badge {
  background: var(--honey-bronze);
  color: #ffffff;
  font-size: 11px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 10px;
  min-width: 20px;
  text-align: center;
  flex-shrink: 0;
}

.no-contacts {
  padding: 40px 20px;
  text-align: center;
  color: rgba(13, 19, 33, 0.4);
  font-size: 14px;
}

/* Scrollbar */
.contacts-section::-webkit-scrollbar {
  width: 6px;
}

.contacts-section::-webkit-scrollbar-track {
  background: transparent;
}

.contacts-section::-webkit-scrollbar-thumb {
  background: rgba(13, 19, 33, 0.1);
  border-radius: 3px;
}

.contacts-section::-webkit-scrollbar-thumb:hover {
  background: rgba(13, 19, 33, 0.2);
}
</style>
