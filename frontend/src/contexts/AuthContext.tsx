'use client'

import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { apiClient, TokenManager, User, LoginCredentials, RegisterData, handleApiError, ApiError } from '@/lib/api'

// Auth State Types
interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  isInitialized: boolean
}

interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<boolean>
  register: (data: RegisterData) => Promise<boolean>
  logout: () => Promise<void>
  verifyEmail: (token: string) => Promise<boolean>
  resendVerification: (email: string) => Promise<boolean>
  requestPasswordReset: (email: string) => Promise<boolean>
  resetPassword: (token: string, newPassword: string) => Promise<boolean>
  changePassword: (oldPassword: string, newPassword: string) => Promise<boolean>
  updateProfile: (data: Partial<User>) => Promise<boolean>
  refreshUser: () => Promise<void>
}

// Auth Actions
type AuthAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'LOGIN_SUCCESS'; payload: User }
  | { type: 'LOGOUT' }
  | { type: 'UPDATE_USER'; payload: User }
  | { type: 'INITIALIZE_SUCCESS'; payload: { user: User | null } }
  | { type: 'INITIALIZE_FAILURE' }

// Initial State
const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
  isInitialized: false,
}

// Auth Reducer
const authReducer = (state: AuthState, action: AuthAction): AuthState => {
  switch (action.type) {
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      }
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        isLoading: false,
        isInitialized: true,
      }
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        isInitialized: true,
      }
    case 'UPDATE_USER':
      return {
        ...state,
        user: action.payload,
        isLoading: false,
      }
    case 'INITIALIZE_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        isAuthenticated: !!action.payload.user,
        isLoading: false,
        isInitialized: true,
      }
    case 'INITIALIZE_FAILURE':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        isInitialized: true,
      }
    default:
      return state
  }
}

// Create Context
const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Auth Provider Component
interface AuthProviderProps {
  children: ReactNode
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [state, dispatch] = useReducer(authReducer, initialState)
  const router = useRouter()

  // Initialize authentication on mount
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const storedUser = TokenManager.getUser()
        const isAuthenticated = TokenManager.isAuthenticated()

        if (isAuthenticated && storedUser) {
          // Verify token with server
          try {
            const response = await apiClient.checkAuth()
            dispatch({ type: 'INITIALIZE_SUCCESS', payload: { user: response.user || storedUser } })
          } catch {
            // Token invalid, clear storage
            TokenManager.clearAll()
            dispatch({ type: 'INITIALIZE_FAILURE' })
          }
        } else {
          dispatch({ type: 'INITIALIZE_FAILURE' })
        }
      } catch (error) {
        console.error('Auth initialization error:', error)
        dispatch({ type: 'INITIALIZE_FAILURE' })
      }
    }

    initializeAuth()
  }, [])

  // Login function
  const login = async (credentials: LoginCredentials): Promise<boolean> => {
    dispatch({ type: 'SET_LOADING', payload: true })
    
    try {
      const response = await apiClient.login(credentials)
      
      if (response.user) {
        dispatch({ type: 'LOGIN_SUCCESS', payload: response.user })
        
        // Show success message
        toast.success(response.message || 'Welcome back!')
        
        // Redirect based on email verification status
        if (response.email_verification_required) {
          router.push('/verify-email')
        } else if (!response.user.profile_completed) {
          router.push('/profile/complete')
        } else {
          router.push('/')
        }
        
        return true
      }
      
      return false
    } catch (error) {
      dispatch({ type: 'SET_LOADING', payload: false })
      handleApiError(error as ApiError)
      return false
    }
  }

  // Register function
  const register = async (data: RegisterData): Promise<boolean> => {
    dispatch({ type: 'SET_LOADING', payload: true })
    
    try {
      const response = await apiClient.register(data)
      
      if (response.user) {
        dispatch({ type: 'LOGIN_SUCCESS', payload: response.user })
        
        toast.success(response.message || 'Registration successful! Please complete your profile.')
        
        // Redirect to profile completion after registration
        router.push('/profile/complete')
        return true
      }
      
      return false
    } catch (error) {
      dispatch({ type: 'SET_LOADING', payload: false })
      handleApiError(error as ApiError)
      return false
    }
  }

  // Logout function
  const logout = async (): Promise<void> => {
    dispatch({ type: 'SET_LOADING', payload: true })
    
    try {
      await apiClient.logout()
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      dispatch({ type: 'LOGOUT' })
      toast.success('You have been logged out')
      router.push('/')
    }
  }

  // Email verification
  const verifyEmail = async (token: string): Promise<boolean> => {
    try {
      const response = await apiClient.verifyEmail(token)
      
      if (response.user) {
        dispatch({ type: 'UPDATE_USER', payload: response.user })
        toast.success(response.message || 'Email verified successfully!')
        
        // Redirect to profile completion if needed
        if (!response.user.profile_completed) {
          router.push('/profile/complete')
        } else {
          router.push('/')
        }
        
        return true
      }
      
      return false
    } catch (error) {
      handleApiError(error as ApiError)
      return false
    }
  }

  // Resend verification email
  const resendVerification = async (email: string): Promise<boolean> => {
    try {
      const response = await apiClient.resendVerification(email)
      toast.success(response.message || 'Verification email sent!')
      return true
    } catch (error) {
      handleApiError(error as ApiError)
      return false
    }
  }

  // Request password reset
  const requestPasswordReset = async (email: string): Promise<boolean> => {
    try {
      const response = await apiClient.requestPasswordReset(email)
      toast.success(response.message || 'Password reset email sent!')
      return true
    } catch (error) {
      handleApiError(error as ApiError)
      return false
    }
  }

  // Reset password
  const resetPassword = async (token: string, newPassword: string): Promise<boolean> => {
    try {
      const response = await apiClient.resetPassword(token, newPassword)
      toast.success(response.message || 'Password reset successful!')
      router.push('/login')
      return true
    } catch (error) {
      handleApiError(error as ApiError)
      return false
    }
  }

  // Change password
  const changePassword = async (oldPassword: string, newPassword: string): Promise<boolean> => {
    try {
      const response = await apiClient.changePassword(oldPassword, newPassword)
      toast.success(response.message || 'Password changed successfully!')
      return true
    } catch (error) {
      handleApiError(error as ApiError)
      return false
    }
  }

  // Update user profile
  const updateProfile = async (data: Partial<User>): Promise<boolean> => {
    try {
      const response = await apiClient.updateUserProfile(data)
      
      if (response.user) {
        dispatch({ type: 'UPDATE_USER', payload: response.user })
        toast.success(response.message || 'Profile updated successfully!')
        return true
      }
      
      return false
    } catch (error) {
      handleApiError(error as ApiError)
      return false
    }
  }

  // Refresh user data
  const refreshUser = async (): Promise<void> => {
    try {
      const response = await apiClient.getUserProfile()
      if (response.user || response) {
        const userData = response.user || response
        dispatch({ type: 'UPDATE_USER', payload: userData })
      }
    } catch (error) {
      console.error('Failed to refresh user data:', error)
    }
  }

  const value: AuthContextType = {
    ...state,
    login,
    register,
    logout,
    verifyEmail,
    resendVerification,
    requestPasswordReset,
    resetPassword,
    changePassword,
    updateProfile,
    refreshUser,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

// HOC for protected routes
export const withAuth = <P extends object>(Component: React.ComponentType<P>) => {
  return function ProtectedComponent(props: P) {
    const { isAuthenticated, isLoading, isInitialized } = useAuth()
    const router = useRouter()

    useEffect(() => {
      if (isInitialized && !isLoading && !isAuthenticated) {
        router.push('/login')
      }
    }, [isAuthenticated, isLoading, isInitialized, router])

    if (!isInitialized || isLoading) {
      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
        </div>
      )
    }

    if (!isAuthenticated) {
      return null
    }

    return <Component {...props} />
  }
}

export default AuthContext