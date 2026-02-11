import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '../services/api'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const isLoading = ref(false)
  const error = ref(null)
  const checked = ref(false) // new: backend check done

  const isAuthenticated = computed(() => !!user.value)
  const isIncognito = computed(() => user.value?.incognito ?? false)

  const setUser = (userData) => (user.value = userData)
  const setLoading = (loading) => (isLoading.value = loading)
  const setError = (err) => (error.value = err)
  const clearError = () => (error.value = null)

  // New: check backend session on app start / refresh
  const checkAuth = async () => {
    setLoading(true)
    try {
      // Use direct fetch to avoid 401 redirect loop
      const res = await fetch(`${api.API_BASE_URL}/me`, {
        credentials: 'include'
      })
      if (!res.ok) {
        user.value = null
      } else {
        const data = await res.json()
        // Handle nested user object from /me endpoint
        if (data.user && data.user.id) {
          user.value = data.user
        } else if (data.user_id) {
          user.value = { id: data.user_id }
        } else {
          user.value = null
        }
      }
    } catch {
      user.value = null
    } finally {
      checked.value = true
      setLoading(false)
    }
  }

  const login = async (credentials) => {
    setLoading(true)
    clearError()
    try {
      const response = await api.login(credentials)
      // After successful login, fetch the full user profile
      await checkAuth()
      return response
    } catch (err) {
      setError(err.message || 'Login failed')
      throw err
    } finally {
      setLoading(false)
    }
  }

  const register = async (userData) => {
  setLoading(true)
  clearError()
  try {
    const { confirmPassword, ...registrationData } = userData
    await api.register(registrationData)
    checked.value = true
  } catch (err) {
    setError(err.message || 'Registration failed')
    throw err
  } finally {
    setLoading(false)
  }
}


  const logout = async () => {
    setLoading(true)
    clearError()
    try {
      await api.logout()
      setUser(null)
      checked.value = true
    } catch (err) {
      setError(err.message || 'Logout failed')
      throw err
    } finally {
      setLoading(false)
    }
  }

  const toggleIncognito = () => {
    user.value = { ...user.value, incognito: !user.value.incognito }
  }

  return {
    user,
    isLoading,
    error,
    checked,
    isAuthenticated,
    isIncognito,
    setUser,
    setLoading,
    setError,
    clearError,
    login,
    register,
    logout,
    checkAuth,
    toggleIncognito
  }
})
