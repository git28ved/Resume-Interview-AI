import React from 'react'
import { Navigate } from 'react-router'
import { useAuth } from '../features/auth/hooks/useAuth'

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <main className="loading-screen">
        <div className="loading-content">
          <div className="loading-spinner" />
          <p>Verifying authentication...</p>
        </div>
      </main>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return children
}

export default ProtectedRoute
