import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react'
import { usePrivy } from '@privy-io/react-auth'
import { AuthState, AuthUser, AuthToken } from '../types'
import { apiClient } from '../api/client'

// Auth actions
type AuthAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_USER'; payload: { user: AuthUser; token: string } }
  | { type: 'CLEAR_USER' }
  | { type: 'UPDATE_USER'; payload: Partial<AuthUser> }

// Initial state
const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,
}

// Auth reducer
function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload }
    case 'SET_USER':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        isLoading: false,
      }
    case 'CLEAR_USER':
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      }
    case 'UPDATE_USER':
      return {
        ...state,
        user: state.user ? { ...state.user, ...action.payload } : null,
      }
    default:
      return state
  }
}

// Context type
interface AuthContextType extends AuthState {
  login: (username: string, password: string) => Promise<void>
  register: (username: string, email: string, password: string) => Promise<void>
  logout: () => void
  exchangePrivyToken: (privyToken: string) => Promise<void>
  refreshUser: () => Promise<void>
}

// Create context
const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Auth provider component
interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [state, dispatch] = useReducer(authReducer, initialState)
  const { ready: privyReady, authenticated: privyAuthenticated, user: privyUser, logout: privyLogout } = usePrivy()

  // Initialize auth state on app load
  useEffect(() => {
    const initializeAuth = async () => {
      dispatch({ type: 'SET_LOADING', payload: true })
      
      try {
        const savedToken = apiClient.getToken()
        if (savedToken) {
          // Verify token by fetching user profile
          const userProfile = await apiClient.getCurrentUserProfile()
          dispatch({
            type: 'SET_USER',
            payload: {
              user: userProfile.user,
              token: savedToken,
            },
          })
        } else {
          dispatch({ type: 'SET_LOADING', payload: false })
        }
      } catch (error) {
        // Token is invalid, clear it
        apiClient.clearToken()
        dispatch({ type: 'CLEAR_USER' })
      }
    }

    initializeAuth()
  }, [])

  // Listen for auth logout events from API client
  useEffect(() => {
    const handleAuthLogout = () => {
      logout()
    }

    window.addEventListener('auth:logout', handleAuthLogout)
    return () => window.removeEventListener('auth:logout', handleAuthLogout)
  }, [])

  // Handle Privy authentication state changes
  useEffect(() => {
    if (privyReady && privyAuthenticated && privyUser && !state.isAuthenticated) {
      // User authenticated with Privy but not with our backend yet
      // This will be handled by the AuthModal component
    }
  }, [privyReady, privyAuthenticated, privyUser, state.isAuthenticated])

  // Auth methods
  const login = async (username: string, password: string): Promise<void> => {
    dispatch({ type: 'SET_LOADING', payload: true })
    
    try {
      const tokenResponse: AuthToken = await apiClient.login(username, password)
      apiClient.setToken(tokenResponse.access_token)
      
      // Fetch user profile
      const userProfile = await apiClient.getCurrentUserProfile()
      
      dispatch({
        type: 'SET_USER',
        payload: {
          user: userProfile.user,
          token: tokenResponse.access_token,
        },
      })
    } catch (error) {
      dispatch({ type: 'SET_LOADING', payload: false })
      throw error
    }
  }

  const register = async (username: string, email: string, password: string): Promise<void> => {
    dispatch({ type: 'SET_LOADING', payload: true })
    
    try {
      const tokenResponse: AuthToken = await apiClient.register(username, email, password)
      apiClient.setToken(tokenResponse.access_token)
      
      // Fetch user profile
      const userProfile = await apiClient.getCurrentUserProfile()
      
      dispatch({
        type: 'SET_USER',
        payload: {
          user: userProfile.user,
          token: tokenResponse.access_token,
        },
      })
    } catch (error) {
      dispatch({ type: 'SET_LOADING', payload: false })
      throw error
    }
  }

  const exchangePrivyToken = async (privyToken: string): Promise<void> => {
    dispatch({ type: 'SET_LOADING', payload: true })
    
    try {
      const response = await apiClient.exchangePrivyToken(privyToken)
      apiClient.setToken(response.access_token)
      
      dispatch({
        type: 'SET_USER',
        payload: {
          user: response.user,
          token: response.access_token,
        },
      })
    } catch (error) {
      dispatch({ type: 'SET_LOADING', payload: false })
      throw error
    }
  }

  const logout = (): void => {
    apiClient.clearToken()
    dispatch({ type: 'CLEAR_USER' })
    
    // Also logout from Privy if authenticated
    if (privyAuthenticated) {
      privyLogout()
    }
  }

  const refreshUser = async (): Promise<void> => {
    if (!state.token) return
    
    try {
      const userProfile = await apiClient.getCurrentUserProfile()
      dispatch({
        type: 'UPDATE_USER',
        payload: userProfile.user,
      })
    } catch (error) {
      console.error('Failed to refresh user:', error)
    }
  }

  const contextValue: AuthContextType = {
    ...state,
    login,
    register,
    logout,
    exchangePrivyToken,
    refreshUser,
  }

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  )
}

// Custom hook to use auth context
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export default AuthContext