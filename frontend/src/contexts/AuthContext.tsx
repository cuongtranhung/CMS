import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import axios from 'axios'

export interface User {
  id: string
  email: string
  name: string
  role: string
}

export interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined)

interface AuthProviderProps {
  children: ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check for existing token on mount
    const token = localStorage.getItem('accessToken')
    if (token) {
      // Set axios default header
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`

      // Verify token and get user info
      verifyToken().catch(() => {
        // Token invalid, clear it
        localStorage.removeItem('accessToken')
        delete axios.defaults.headers.common['Authorization']
      })
    }
    setIsLoading(false)
  }, [])

  const verifyToken = async () => {
    try {
      const response = await axios.get('/api/v1/auth/me')
      setUser(response.data)
    } catch (error) {
      throw error
    }
  }

  const login = async (email: string, password: string) => {
    try {
      const response = await axios.post('/api/v1/auth/login', {
        email,
        password,
      })

      const { accessToken, user: userData } = response.data

      // Store token
      localStorage.setItem('accessToken', accessToken)

      // Set axios default header
      axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`

      // Set user
      setUser(userData)
    } catch (error) {
      throw error
    }
  }

  const logout = () => {
    // Clear token
    localStorage.removeItem('accessToken')
    delete axios.defaults.headers.common['Authorization']

    // Clear user
    setUser(null)
  }

  const value = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
