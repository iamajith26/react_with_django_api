import axios from 'axios'
import type { AxiosError, AxiosRequestConfig } from 'axios'
import { store } from '@/store'
import { updateAccessToken, logout } from '@features/Auth/authSlice'

const API_BASE = import.meta.env.VITE_API_BASE || ''
const REFRESH_URL = '/login_app/refresh' // adjust if ending slash needed

export const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
})

interface RetryAxiosRequestConfig extends AxiosRequestConfig {
  _retry?: boolean
}

function forceLogoutRedirect() {
  store.dispatch(logout())
  // Use replace to prevent going back to protected page
  window.location.replace('/')
}

// Attach access token
api.interceptors.request.use(config => {
  const access = localStorage.getItem('auth_access_token')
  if (access) {
    config.headers = config.headers || {}
    config.headers.Authorization = `Bearer ${access}`
  }
  return config
})

let isRefreshing = false
let refreshPromise: Promise<string> | null = null
const requestQueue: {
  resolve: (value: unknown) => void
  reject: (err: unknown) => void
  config: RetryAxiosRequestConfig
}[] = []

function runQueue(error: unknown, token: string | null) {
  requestQueue.forEach(p => {
    if (token) {
      p.config.headers = p.config.headers || {}
      p.config.headers.Authorization = `Bearer ${token}`
      p.resolve(api(p.config))
    } else {
      p.reject(error)
    }
  })
  requestQueue.length = 0
}

async function refreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    const refreshToken = localStorage.getItem('auth_refresh_token')
    if (!refreshToken) {
      forceLogoutRedirect()
      throw new Error('No refresh token')
    }
    isRefreshing = true
    refreshPromise = (async () => {
      try {
        const { data } = await axios.post(
          API_BASE + REFRESH_URL,
          { refresh: refreshToken },
          { headers: { 'Content-Type': 'application/json' } }
        )
        if (!data?.access) throw new Error('Invalid refresh response')
        const newAccess: string = data.access
        store.dispatch(updateAccessToken(newAccess))
        return newAccess
      } catch (e: any) {
        // If backend signals expired / invalid refresh, logout + redirect
        if (
          e?.response?.status === 401 ||
          e?.response?.status === 403
        ) {
          forceLogoutRedirect()
        } else {
          store.dispatch(logout())
        }
        throw e
      } finally {
        isRefreshing = false
      }
    })().finally(() => {
      refreshPromise = null
    })
  }
  return refreshPromise
}

api.interceptors.response.use(
  r => r,
  async (error: AxiosError) => {
    const original = error.config as RetryAxiosRequestConfig | undefined
    if (!original) return Promise.reject(error)

    // If refresh call itself failed with 401/403 -> already handled
    if (
      original.url?.endsWith(REFRESH_URL) &&
      (error.response?.status === 401 || error.response?.status === 403)
    ) {
      forceLogoutRedirect()
      return Promise.reject(error)
    }

    if (error.response?.status === 401 && !original._retry) {
      original._retry = true

      // Queue while refreshing
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          requestQueue.push({ resolve, reject, config: original })
        })
      }

      try {
        const newAccess = await refreshAccessToken()
        runQueue(null, newAccess)
        original.headers = original.headers || {}
        original.headers.Authorization = `Bearer ${newAccess}`
        return api(original)
      } catch (e) {
        runQueue(e, null)
        return Promise.reject(e)
      }
    }

    // Optional: if 403 maybe token invalid (backend style)
    if (error.response?.status === 403) {
      forceLogoutRedirect()
    }

    return Promise.reject(error)
  }
)