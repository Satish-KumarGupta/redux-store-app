import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { UIState, Notification, NotificationType } from '@/types'
import { uid } from '@/utils/formatters'

const initialState: UIState = {
  sidebarOpen: false,
  theme: 'dark',
  notifications: [],
}

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar(state) {
      state.sidebarOpen = !state.sidebarOpen
    },
    setSidebarOpen(state, action: PayloadAction<boolean>) {
      state.sidebarOpen = action.payload
    },
    toggleTheme(state) {
      state.theme = state.theme === 'dark' ? 'light' : 'dark'
    },
    addNotification(
      state,
      action: PayloadAction<{ type: NotificationType; message: string; title?: string }>
    ) {
      const notification: Notification = {
        id: uid(),
        ...action.payload,
      }
      state.notifications.push(notification)
    },
    removeNotification(state, action: PayloadAction<string>) {
      state.notifications = state.notifications.filter(n => n.id !== action.payload)
    },
    clearNotifications(state) {
      state.notifications = []
    },
  },
})

export const {
  toggleSidebar,
  setSidebarOpen,
  toggleTheme,
  addNotification,
  removeNotification,
  clearNotifications,
} = uiSlice.actions
export default uiSlice.reducer
