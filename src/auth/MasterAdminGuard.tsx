import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAppSelector } from '@/store/index'

interface Props {
  children: React.ReactNode
}

/**
 * MasterAdminGuard
 *
 * Mirrors your existing ProtectedRoute pattern.
 * Reads `auth.user` from your authSlice (same shape ProtectedRoute uses).
 *
 * Flow:
 *   - Not logged in          → redirect to /auth/login
 *   - Logged in, wrong role  → redirect to / (forbidden)
 *   - role === 'master-admin' → renders the dashboard
 */
const MasterAdminGuard: React.FC<Props> = ({ children }) => {
  // Adjust `s.auth.user` to match your exact authSlice selector
  const user = useAppSelector((s) => s.auth.user)

  if (!user) {
    // Not authenticated — same redirect your ProtectedRoute uses
    return <Navigate to="/auth/login" replace />
  }

  if (user.role !== 'master-admin') {
    // Authenticated but not master-admin → send home
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}

export default MasterAdminGuard