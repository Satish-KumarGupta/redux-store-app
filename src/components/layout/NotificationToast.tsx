import React, { useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '@/store'
import { removeNotification } from '@/store/slices/uiSlice'

const icons: Record<string, string> = {
  success: '✓',
  error:   '✕',
  info:    'i',
  warning: '!',
}

const colors: Record<string, string> = {
  success: 'border-brand-700 bg-brand-950/90 text-brand-300',
  error:   'border-red-700 bg-red-950/90 text-red-300',
  info:    'border-blue-700 bg-blue-950/90 text-blue-300',
  warning: 'border-amber-700 bg-amber-950/90 text-amber-300',
}

export const NotificationToast: React.FC = () => {
  const dispatch = useAppDispatch()
  const notifications = useAppSelector(s => s.ui.notifications)

  useEffect(() => {
    if (notifications.length === 0) return
    const latest = notifications[notifications.length - 1]
    const timer = setTimeout(() => dispatch(removeNotification(latest.id)), 3000)
    return () => clearTimeout(timer)
  }, [notifications, dispatch])

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 pointer-events-none">
      {notifications.map(n => (
        <div
          key={n.id}
          className={`
            flex items-start gap-3 px-4 py-3 rounded-xl border backdrop-blur-xl
            shadow-2xl pointer-events-auto animate-slide-up max-w-sm
            ${colors[n.type]}
          `}
        >
          <span className="w-5 h-5 rounded-full border border-current flex items-center
            justify-center text-xs font-bold flex-shrink-0 mt-0.5">
            {icons[n.type]}
          </span>
          <div className="flex-1 min-w-0">
            {n.title && <p className="text-sm font-display font-semibold">{n.title}</p>}
            <p className="text-sm font-body opacity-90 leading-snug">{n.message}</p>
          </div>
          <button
            onClick={() => dispatch(removeNotification(n.id))}
            className="text-current opacity-50 hover:opacity-100 transition-opacity ml-1 flex-shrink-0"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  )
}
