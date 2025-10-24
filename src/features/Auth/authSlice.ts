import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'

interface AuthState {
    accessToken: string | null
    refreshToken: string | null
    user: string | null
    status: 'idle' | 'loading' | 'succeeded' | 'failed'
    error: string | null
}

const ACCESS_KEY = 'auth_access_token'
const REFRESH_KEY = 'auth_refresh_token'

const initialAccess = localStorage.getItem(ACCESS_KEY)
const initialRefresh = localStorage.getItem(REFRESH_KEY)

const initialState: AuthState = {
  accessToken: initialAccess,
  refreshToken: initialRefresh,
  user: 'Admin',
  status: 'idle',
  error: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setLoading(state) {
      state.status = 'loading'
      state.error = null
    },
    setCredentials(
      state,
      action: PayloadAction<{ access: string; refresh: string }>
    ) {
      state.status = 'succeeded'
      state.accessToken = action.payload.access
      state.refreshToken = action.payload.refresh
      localStorage.setItem(ACCESS_KEY, action.payload.access)
      localStorage.setItem(REFRESH_KEY, action.payload.refresh)
    },
    updateAccessToken(state, action: PayloadAction<string>) {
      state.accessToken = action.payload
      localStorage.setItem(ACCESS_KEY, action.payload)
    },
    setError(state, action: PayloadAction<string>) {
      state.status = 'failed'
      state.error = action.payload
    },
    logout(state) {
      state.accessToken = null
      state.refreshToken = null
      state.status = 'idle'
      localStorage.removeItem(ACCESS_KEY)
      localStorage.removeItem(REFRESH_KEY)
    },
  },
})

export const { setLoading, setCredentials, updateAccessToken, setError, logout } = authSlice.actions
export default authSlice.reducer