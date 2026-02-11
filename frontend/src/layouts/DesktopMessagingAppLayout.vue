<template>
  <div class="desktop-messenger-layout">
    <!-- WebSocket connection -->
    <WebSocketVue />
    
    <!-- Offline notification -->
    <OfflinePopUp />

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

      <div class="toggle-incognito-mode">
         <button
          @click="toggleIncognitoMode"
          class="btn-incognito"
          title="Toggle Incognito Mode"
        >
          <svg viewBox="0 0 24 24" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" fill="#000000"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <!-- Uploaded to: SVG Repo, www.svgrepo.com, Generator: SVG Repo Mixer Tools --> <title>ic_fluent_incognito_24_regular</title> <desc>Created with Sketch.</desc> <g id="🔍-Product-Icons" stroke="none" stroke-width="1" fill="none" fill-rule="evenodd"> <g id="ic_fluent_incognito_24_regular" fill="#212121" fill-rule="nonzero"> <path d="M17.5,12 C19.9852814,12 22,14.0147186 22,16.5 C22,18.9852814 19.9852814,21 17.5,21 C15.3591076,21 13.5674006,19.5049595 13.1119514,17.5019509 L10.8880486,17.5019509 C10.4325994,19.5049595 8.64089238,21 6.5,21 C4.01471863,21 2,18.9852814 2,16.5 C2,14.0147186 4.01471863,12 6.5,12 C8.81637876,12 10.7239814,13.7501788 10.9725684,16.000297 L13.0274316,16.000297 C13.2760186,13.7501788 15.1836212,12 17.5,12 Z M6.5,13.5 C4.84314575,13.5 3.5,14.8431458 3.5,16.5 C3.5,18.1568542 4.84314575,19.5 6.5,19.5 C8.15685425,19.5 9.5,18.1568542 9.5,16.5 C9.5,14.8431458 8.15685425,13.5 6.5,13.5 Z M17.5,13.5 C15.8431458,13.5 14.5,14.8431458 14.5,16.5 C14.5,18.1568542 15.8431458,19.5 17.5,19.5 C19.1568542,19.5 20.5,18.1568542 20.5,16.5 C20.5,14.8431458 19.1568542,13.5 17.5,13.5 Z M12,9.25 C15.3893368,9.25 18.5301001,9.58954198 21.4217795,10.2699371 C21.8249821,10.3648083 22.0749341,10.7685769 21.9800629,11.1717795 C21.8851917,11.5749821 21.4814231,11.8249341 21.0782205,11.7300629 C18.3032332,11.0771247 15.2773298,10.75 12,10.75 C8.72267018,10.75 5.69676679,11.0771247 2.9217795,11.7300629 C2.51857691,11.8249341 2.11480832,11.5749821 2.01993712,11.1717795 C1.92506593,10.7685769 2.17501791,10.3648083 2.5782205,10.2699371 C5.46989988,9.58954198 8.61066315,9.25 12,9.25 Z M15.7002538,3.25 C16.7230952,3.25 17.6556413,3.81693564 18.1297937,4.71158956 L18.2132356,4.88311922 L19.6853587,8.19539615 C19.8535867,8.57390929 19.683117,9.0171306 19.3046038,9.18535866 C18.9576335,9.33956772 18.5562903,9.20917654 18.3622308,8.89482229 L18.3146413,8.80460385 L16.8425183,5.49232692 C16.6601304,5.08195418 16.2735894,4.80422037 15.8336777,4.75711483 L15.7002538,4.75 L8.29974618,4.75 C7.85066809,4.75 7.43988259,4.99042719 7.21817192,5.37329225 L7.15748174,5.49232692 L5.68535866,8.80460385 C5.5171306,9.18311699 5.07390929,9.35358672 4.69539615,9.18535866 C4.34842577,9.03114961 4.17626965,8.64586983 4.27956492,8.29117594 L4.31464134,8.19539615 L5.78676442,4.88311922 C6.20217965,3.94843495 7.09899484,3.32651789 8.10911143,3.25658537 L8.29974618,3.25 L15.7002538,3.25 Z" id="🎨-Color"> </path> </g> </g> </g></svg>
        </button>
      </div>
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
import OfflinePopUp from '@/components/offlinePopUp.vue'


const router = useRouter()
const authStore = useAuthStore()

function toggleIncognitoMode() {
  authStore.toggleIncognito()
}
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

.connection-status {
  font-size: 0.875rem;
  font-weight: 600;
}
.status-online {
  color: green;
}
.status-offline {
  color: red;
}

.toggle-incognito-mode {
  display: flex;
  align-items: center;
}
.btn-incognito {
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
.btn-incognito:hover {
  background: rgba(146, 191, 177, 0.3);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(146, 191, 177, 0.25);
}
.btn-incognito:active {
  transform: translateY(0);
}


</style>
