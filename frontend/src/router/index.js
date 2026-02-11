import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import PublicLayout from '../layouts/PublicLayout.vue'
import MainLayout from '../layouts/MainLayout.vue'
import DesktopMessagingAppLayout from '../layouts/DesktopMessagingAppLayout.vue'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import FeedView from '../views/FeedView.vue'
import ProfileView from '../views/ProfileView.vue'
import SettingsView from '../views/SettingsView.vue'
import CreatePostView from '../views/CreatePostView.vue'
import NotificationsView from '../views/NotificationsView.vue'
import GroupsBrowse from '../views/GroupsBrowse.vue'
import GroupDetails from '../views/GroupDetails.vue'

// Check if running as desktop app (Electron)
// Use a function so it's evaluated after the preload script runs
function isDesktopApp() {
  return typeof window !== 'undefined' && window.electron?.isDesktop === true
}

const isDesktop = isDesktopApp()
console.log('[ROUTER] Running as desktop app:', isDesktop)
console.log('[ROUTER] window.electron:', window.electron)

// Conditional routes based on environment
const routes = isDesktop
  ? [
      { path: '/', redirect: '/chats' },
      {
        path: '/login',
        component: LoginView,
        meta: { layout: PublicLayout, requiresAuth: false }
      },
      {
        path: '/chats',
        name: 'Chats',
        component: () => import('@/views/ChatsView.vue'),
        meta: { layout: DesktopMessagingAppLayout, requiresAuth: true }
      },
      {
        path: '/settings',
        component: SettingsView,
        meta: { layout: DesktopMessagingAppLayout, requiresAuth: true }
      }
    ]
  : [
      { path: '/', redirect: '/login' },
      {
        path: '/login',
        component: LoginView,
        meta: { layout: PublicLayout, requiresAuth: false }
      },
      {
        path: '/register',
        component: RegisterView,
        meta: { layout: PublicLayout, requiresAuth: false }
      },
      {
        path: '/feed',
        component: FeedView,
        meta: { layout: MainLayout, requiresAuth: true }
      },
      {
        path: '/profile',
        component: ProfileView,
        meta: { layout: MainLayout, requiresAuth: true }
      },
      {
        path: '/settings',
        component: SettingsView,
        meta: { layout: MainLayout, requiresAuth: true }
      },
      {
        path: '/notifications',
        component: NotificationsView,
        meta: { layout: MainLayout, requiresAuth: true }
      },
      {
        path: '/create-post',
        component: CreatePostView,
        meta: { layout: MainLayout, requiresAuth: true }
      },
      {
        path: '/groups',
        name: 'Groups',
        component: GroupsBrowse,
        meta: { layout: MainLayout, requiresAuth: true }
      },
      {
        path: '/groups/:id',
        name: 'GroupDetails',
        component: GroupDetails,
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
  history: createWebHistory(),
  routes
})

router.beforeEach(async (to) => {
  const authStore = useAuthStore()

  // Only check auth once on app start, not on every navigation
  if (!authStore.checked) {
    await authStore.checkAuth()
  }

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return '/login'
  }

  if (!to.meta.requiresAuth && authStore.isAuthenticated &&
      (to.path === '/login' || to.path === '/register')) {
    // Desktop: redirect to /chats, Web: redirect to /
    if (isDesktop) {
      return '/chats'
    } else {
      return '/feed'
    }
  }
})

export default router
