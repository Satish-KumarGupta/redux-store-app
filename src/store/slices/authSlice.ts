import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import { AuthState, User } from '@/types'
import { DUMMY_USERS, DEMO_CREDENTIALS } from '@/constants/users'
import { storage, STORAGE_KEYS } from '@/utils/localStorage'

// ─── Async Thunks ─────────────────────────────────────────────────────────────

export const loginUser = createAsyncThunk(
  'auth/login',
  async (credentials: { email: string; password: string }, { rejectWithValue }) => {
    // Simulate API call
    await new Promise(r => setTimeout(r, 800))

    if (
      credentials.email === DEMO_CREDENTIALS.email &&
      credentials.password === DEMO_CREDENTIALS.password
    ) {
      const user = DUMMY_USERS[0]
      const token = `mock-token-${Date.now()}`
      storage.set(STORAGE_KEYS.AUTH_TOKEN, token)
      return { user, token }
    }

    return rejectWithValue('Invalid email or password.')
  }
)

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  storage.remove(STORAGE_KEYS.AUTH_TOKEN)
})

// ─── Initial State ────────────────────────────────────────────────────────────

const initialState: AuthState = {
  user: null,
  token: storage.get<string>(STORAGE_KEYS.AUTH_TOKEN),
  isAuthenticated: !!storage.get<string>(STORAGE_KEYS.AUTH_TOKEN),
  isLoading: false,
  error: null,
}

// If we have a token on init, auto-restore the user
if (initialState.isAuthenticated) {
  initialState.user = DUMMY_USERS[0]
}

// ─── Slice ────────────────────────────────────────────────────────────────────

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError(state) {
      state.error = null
    },
    updateUser(state, action: PayloadAction<Partial<User>>) {
      if (state.user) {
        state.user = { ...state.user, ...action.payload }
      }
    },
  },
  extraReducers: builder => {
    builder
      // Login
      .addCase(loginUser.pending, state => {
        state.isLoading = true
        state.error = null
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false
        state.user = action.payload.user
        state.token = action.payload.token
        state.isAuthenticated = true
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload as string
      })
      // Logout
      .addCase(logoutUser.fulfilled, state => {
        state.user = null
        state.token = null
        state.isAuthenticated = false
      })
  },
})

export const { clearError, updateUser } = authSlice.actions
export default authSlice.reducer
