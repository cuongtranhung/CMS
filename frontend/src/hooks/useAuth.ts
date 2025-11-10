import { useContext } from 'react'
import { AuthContext, AuthContextType } from '../contexts/AuthContext'

/**
 * Hook to access authentication context
 * @throws {Error} If used outside of AuthProvider
 * @returns {AuthContextType} Authentication context with user state and auth functions
 *
 * @example
 * ```tsx
 * const { user, isAuthenticated, login, logout } = useAuth()
 *
 * // Check if user is logged in
 * if (isAuthenticated) {
 *   console.log('User:', user)
 * }
 *
 * // Login
 * await login({ email: 'user@example.com', password: 'password' })
 *
 * // Logout
 * logout()
 * ```
 */
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext)

  if (context === undefined) {
    throw new Error(
      'useAuth must be used within an AuthProvider. ' +
      'Wrap your component tree with <AuthProvider> to use authentication features.'
    )
  }

  return context
}
