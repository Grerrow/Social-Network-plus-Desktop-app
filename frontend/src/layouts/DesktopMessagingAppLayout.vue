<template>
  <div class="desktop-messenger-layout">
    <!-- WebSocket connection -->
    <WebSocketVue />

    <!-- Simple header -->
    <header class="messenger-header">
      <div class="header-content">
        <!-- BRUTALIST C&D LOGO -->
        <router-link to="/" class="brutalist-logo">
          <div class="logo-grid">
            <div class="logo-square logo-c">C</div>
            <div class="logo-square logo-ampersand">&</div>
            <div class="logo-square logo-d">D</div>
          </div>
        </router-link>
        
        <div class="header-actions">
          <button @click="goToSettings" class="btn-settings" title="Settings">
            <svg class="w-6 h-6" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M10 19H5a1 1 0 0 1-1-1v-1a3 3 0 0 1 3-3h2m10 1a3 3 0 0 1-3 3m3-3a3 3 0 0 0-3-3m3 3h1m-4 3a3 3 0 0 1-3-3m3 3v1m-3-4a3 3 0 0 1 3-3m-3 3h-1m4-3v-1m-2.121 1.879-.707-.707m5.656 5.656-.707-.707m-4.242 0-.707.707m5.656-5.656-.707.707M12 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"/>
            </svg>
          </button>
          <button @click="handleLogout" class="btn-logout" title="Logout">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            <span>Logout</span>
          </button>
        </div>
      </div>
    </header>

    <!-- Main content area -->
    <main class="messenger-content">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import WebSocketVue from '@/components/WebSocket.vue'

const router = useRouter()
const authStore = useAuthStore()

function goToSettings() {
  router.push('/settings')
}

async function handleLogout() {
  await authStore.logout()
  router.push('/login')
}
</script>

<style scoped>
:root {
  --lavender-mist: #f6f0f9;
  --ink-black: #0d1321;
  --honey-bronze: #f6bd60;
  --muted-teal: #92bfb1;
  --brutalist-black: #000;
  --brutalist-white: #fff;
  --brutalist-blue: #00a4ef;
}

.desktop-messenger-layout {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: var(--lavender-mist);
  overflow: hidden;
}

.messenger-header {
  background: #ffffff;
  border-bottom: 2px solid rgba(246, 189, 96, 0.2);
  padding: 12px 32px;
  box-shadow: 0 2px 16px rgba(13, 19, 33, 0.08);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 100%;
}

/* =========================== BRUTALIST C&D LOGO =========================== */
.brutalist-logo {
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  width: 110px;
  height: 50px;
  background-color: var(--brutalist-black);
  color: var(--brutalist-white);
  text-decoration: none;
  font-family: Arial, sans-serif;
  font-weight: bold;
  border: 3px solid var(--brutalist-white);
  outline: 3px solid var(--brutalist-black);
  box-shadow: 6px 6px 0 var(--brutalist-blue);
  transition: all 0.1s ease-out;
  padding: 0;
  box-sizing: border-box;
  position: relative;
  overflow: hidden;
}

/* Shine effect on hover */
.brutalist-logo::before {
  content: "";
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.8),
    transparent
  );
  z-index: 1;
  transition: none;
  opacity: 0;
}

@keyframes slide {
  0% {
    left: -100%;
  }
  100% {
    left: 100%;
  }
}

.brutalist-logo:hover::before {
  opacity: 1;
  animation: slide 2s infinite;
}

.brutalist-logo:hover {
  transform: translate(-4px, -4px);
  box-shadow: 10px 10px 0 var(--brutalist-black);
  background-color: var(--brutalist-black);
  color: var(--brutalist-white);
}

.brutalist-logo:active {
  transform: translate(4px, 4px);
  box-shadow: 0px 0px 0 var(--brutalist-blue);
  background-color: var(--brutalist-white);
  color: var(--brutalist-black);
  border-color: var(--brutalist-black);
}

/* Logo Grid - 3 squares for C & D */
.logo-grid {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  position: relative;
  z-index: 2;
  transition: transform 0.2s ease-out;
}

.brutalist-logo:hover .logo-grid {
  transform: rotate(-5deg) scale(1.05);
}

.brutalist-logo:active .logo-grid {
  transform: rotate(5deg) scale(0.95);
}

.logo-square {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: 900;
  color: var(--brutalist-white);
  text-transform: uppercase;
  letter-spacing: -0.05em;
}

.logo-c {
  background-color: #f25022; /* Microsoft red */
}

.logo-ampersand {
  background-color: #7fba00; /* Microsoft green */
  font-size: 16px;
}

.logo-d {
  background-color: #00a4ef; /* Microsoft blue */
}

/* Active state - invert colors */
.brutalist-logo:active .logo-square {
  color: var(--brutalist-black);
}

.header-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

/* Settings button */
.btn-settings {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border-radius: 12px;
  border: none;
  cursor: pointer;
  background: var(--lavender-mist);
  color: var(--ink-black);
  transition: all 0.2s ease;
}

.btn-settings:hover {
  background: rgba(246, 189, 96, 0.3);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(246, 189, 96, 0.25);
}

.btn-settings:active {
  transform: translateY(0);
}

/* Logout button - matching MainLayout */
.btn-logout {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  border-radius: 12px;
  border: none;
  cursor: pointer;
  font-weight: 700;
  font-size: 0.9375rem;
  background: var(--ink-black);
  color: white;
  transition: all 0.2s ease;
  letter-spacing: 0.01em;
  white-space: nowrap;
}

.btn-logout:hover {
  background: #1a2332;
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(13, 19, 33, 0.25);
}

.btn-logout:active {
  transform: translateY(0);
}

.btn-logout svg {
  flex-shrink: 0;
}

.messenger-content {
  flex: 1;
  overflow: hidden;
  display: flex;
}
</style>
