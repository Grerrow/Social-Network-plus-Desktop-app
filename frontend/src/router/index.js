import { createRouter, createWebHistory, createWebHashHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
// Import layouts directly since they're always needed
import PublicLayout from '../layouts/PublicLayout.vue'
import MainLayout from '../layouts/MainLayout.vue'
import DesktopMessagingAppLayout from '../layouts/DesktopMessagingAppLayout.vue'

// Check if running as desktop app (Electron)
// Use a function so it's evaluated at runtime
function isDesktopApp() {
  return typeof window !== 'undefined' && window.electron?.isDesktop === true
}

// all routes are included in the build small kb size increase is negligible and
//  allows for dynamic imports and better code splitting
const routes = [
  // Root redirects - handled in beforeEach guard
  { path: '/', name: 'Root', redirect: () => isDesktopApp() ? '/chats' : '/login' },
  
  // Public routes (available in both environments)
  {
    path: '/login',
    component: () => import('@/views/LoginView.vue'),
    meta: { layout: PublicLayout, requiresAuth: false }
  },
  {
    path: '/register',
    component: () => import('@/views/RegisterView.vue'),
    meta: { layout: PublicLayout, requiresAuth: false }
  },
  
  // Desktop-specific routes
  {
    path: '/chats',
    name: 'Chats',
    component: () => import('@/views/ChatsView.vue'),
    meta: { layout: DesktopMessagingAppLayout, requiresAuth: true, desktopOnly: true }
  },
  
  // Web/Desktop shared routes
  {
    path: '/feed',
    component: () => import('@/views/FeedView.vue'),
    meta: { layout: MainLayout, requiresAuth: true }
  },
  {
    path: '/profile',
    component: () => import('@/views/ProfileView.vue'),
    meta: { layout: MainLayout, requiresAuth: true }
  },
  {
    path: '/settings',
    component: () => import('@/views/SettingsView.vue'),
    meta: { layout: MainLayout, requiresAuth: true }
  },
  {
    path: '/notifications',
    component: () => import('@/views/NotificationsView.vue'),
    meta: { layout: MainLayout, requiresAuth: true }
  },
  {
    path: '/create-post',
    component: () => import('@/views/CreatePostView.vue'),
    meta: { layout: MainLayout, requiresAuth: true }
  },
  {
    path: '/groups',
    name: 'Groups',
    component: () => import('@/views/GroupsBrowse.vue'),
    meta: { layout: MainLayout, requiresAuth: true }
  },
  {
    path: '/groups/:id',
    name: 'GroupDetails',
    component: () => import('@/views/GroupDetails.vue'),
    meta: { layout: MainLayout, requiresAuth: true }
  },
  {
    path: '/friends',
    name: 'friends',
    component: () => import('@/views/FriendsView.vue'),
    meta: { layout: MainLayout, requiresAuth: true }
  },
  {
    path: '/post/:id',
    name: 'Post',
    component: () => import('@/views/PostView.vue'),
    meta: { layout: MainLayout, requiresAuth: true }
  }
]

const router = createRouter({
  // Use hash routing for Electron (file:// protocol) and web history for web apps
  history: isDesktopApp() ? createWebHashHistory() : createWebHistory(),
  routes
})

router.beforeEach(async (to) => {
  const authStore = useAuthStore()
  const isDesktop = isDesktopApp()
  
  console.log('[ROUTER] Navigation to:', to.path)
  console.log('[ROUTER] Running as desktop app:', isDesktop)
  console.log('[ROUTER] Router history mode:', router.options.history.base)
  console.log('[ROUTER] Current URL:', window.location.href)

  // Only check auth once on app start, not on every navigation
  if (!authStore.checked) {
    console.log('[ROUTER] Checking auth...')
    await authStore.checkAuth()
    console.log('[ROUTER] Auth check complete. Authenticated:', authStore.isAuthenticated)
  }

  // Handle desktop-only routes
  if (to.meta.desktopOnly && !isDesktop) {
    return '/feed' // Redirect web users away from desktop-only routes
  }

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return '/login'
  }

  if (!to.meta.requiresAuth && authStore.isAuthenticated &&
      (to.path === '/login' || to.path === '/register')) {
    // Desktop: redirect to /chats, Web: redirect to /feed
    return isDesktop ? '/chats' : '/feed'
  }
})

export default router
