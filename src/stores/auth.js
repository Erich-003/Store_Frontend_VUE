import { defineStore } from 'pinia'
import { api } from '../api/client'

const TOKEN_KEY = 'rikera_token'
const USER_KEY = 'rikera_user'

function readUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || 'null')
  } catch {
    return null
  }
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem(TOKEN_KEY) || '',
    user: readUser(),
  }),
  getters: {
    isLoggedIn: (state) => Boolean(state.token && state.user),
    isAdmin: (state) => state.user?.roll === 'admin',
  },
  actions: {
    persist() {
      if (this.token && this.user) {
        localStorage.setItem(TOKEN_KEY, this.token)
        localStorage.setItem(USER_KEY, JSON.stringify(this.user))
      } else {
        localStorage.removeItem(TOKEN_KEY)
        localStorage.removeItem(USER_KEY)
      }
    },
    setSession(data) {
      const { token, ...user } = data
      this.token = token
      this.user = user
      this.persist()
    },
    logout() {
      this.token = ''
      this.user = null
      this.persist()
    },
    async login(phone, password) {
      const payload = await api('/users/login', {
        method: 'POST',
        body: { phone, password },
      })
      this.setSession(payload.data)
      return payload.data
    },
    async register({ name, phone, email, password }) {
      const payload = await api('/users', {
        method: 'POST',
        body: { name, phone, email, password },
      })
      this.setSession(payload.data)
      return payload.data
    },
    async updateProfile({ name, phone, password }) {
      const body = { name, phone }
      if (password) body.password = password
      const payload = await api('/users', {
        method: 'PATCH',
        token: this.token,
        body,
      })
      this.user = { ...this.user, ...payload.data }
      this.persist()
      return payload.data
    },
    async deleteAccount() {
      await api('/users', {
        method: 'DELETE',
        token: this.token,
        query: { user_id: this.user.user_id },
      })
      this.logout()
    },
    async ensureSession() {
      if (!this.token) return false
      try {
        // /states is public now, so a dead token would still look valid there.
        await api('/towns', { token: this.token })
        return true
      } catch (error) {
        if (error.status === 401) this.logout()
        return this.isLoggedIn
      }
    },
  },
})
