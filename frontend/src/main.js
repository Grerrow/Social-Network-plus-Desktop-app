import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import { useAuthStore } from './stores/auth'
// if the file inside router folder is not named index.js, the import would be:
// import router from './router/someOtherFileName.js'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)

// Initialize auth check after mounting (non-blocking)
const authStore = useAuthStore()
app.mount('#app')

// Initialize Electron session listeners if in Electron environment
if (window.electronAPI) {
  authStore.initializeElectronListeners()
}

// Check auth in the background - don't block app startup
// In Electron, this will be triggered by session-restored event instead
if (!window.electronAPI) {
  authStore.checkAuth().catch(error => {
    console.warn('[AUTH] Initial auth check failed:', error)
    // App still works, user can navigate to login
  })
}

/* notes:

this file does 3 things:

    1. creates the Vue application instance with "createApp(App)"
    2. integrates Pinia for state management with "app.use(createPinia())"
    3. sets up Vue Router for navigation with "app.use(router)"
    4. mounts the app to the DOM element with id 'app' using "app.mount('#app')" (it links the app to the HTML)

*/