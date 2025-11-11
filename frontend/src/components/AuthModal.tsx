import React, { useState } from 'react'
import { usePrivy } from '@privy-io/react-auth'
import { useAuth } from '../contexts/AuthContext'

interface AuthModalProps {
  mode: 'login' | 'register'
  onClose: () => void
  onSwitchMode: (mode: 'login' | 'register') => void
}

const AuthModal: React.FC<AuthModalProps> = ({ mode, onClose, onSwitchMode }) => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const { login, register, exchangePrivyToken } = useAuth()
  const { login: privyLogin, ready: privyReady, authenticated: privyAuthenticated, user: privyUser } = usePrivy()

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    setError(null) // Clear error when user types
  }

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      if (mode === 'login') {
        await login(formData.username, formData.password)
      } else {
        if (!formData.email) {
          throw new Error('Email is required for registration')
        }
        await register(formData.username, formData.email, formData.password)
      }
      onClose()
    } catch (err: any) {
      setError(err.detail || err.message || 'Authentication failed')
    } finally {
      setIsLoading(false)
    }
  }

  const handlePrivyAuth = async () => {
    if (!privyReady) return

    setIsLoading(true)
    setError(null)

    try {
      // Trigger Privy login
      await privyLogin()
      
      // After successful Privy login, we need to exchange the token
      // This will be handled by the useEffect in AuthContext when privyUser changes
      // For now, we'll close the modal and let the context handle the exchange
      onClose()
    } catch (err: any) {
      setError(err.message || 'Privy authentication failed')
      setIsLoading(false)
    }
  }

  // Handle Privy token exchange when user is authenticated
  React.useEffect(() => {
    const handlePrivyExchange = async () => {
      if (privyAuthenticated && privyUser && privyUser.id) {
        setIsLoading(true)
        try {
          // In a real implementation, you'd get the actual Privy token
          // For now, we'll use the user ID as a placeholder
          await exchangePrivyToken(privyUser.id.toString())
          onClose()
        } catch (err: any) {
          setError(err.detail || err.message || 'Failed to complete authentication')
        } finally {
          setIsLoading(false)
        }
      }
    }

    handlePrivyExchange()
  }, [privyAuthenticated, privyUser, exchangePrivyToken, onClose])

  const validateForm = () => {
    if (!formData.username.trim()) return 'Username is required'
    if (!formData.password.trim()) return 'Password is required'
    if (mode === 'register' && !formData.email.trim()) return 'Email is required'
    if (formData.password.length < 8) return 'Password must be at least 8 characters'
    return null
  }

  const formError = validateForm()

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{mode === 'login' ? 'Welcome Back' : 'Join Lyrica'}</h2>
          <button className="modal-close" onClick={onClose}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <div className="modal-body">
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          {/* Privy Authentication */}
          <div className="auth-section">
            <button
              className="privy-btn"
              onClick={handlePrivyAuth}
              disabled={isLoading || !privyReady}
            >
              {isLoading ? (
                <div className="loading-spinner" />
              ) : (
                <>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 12l2 2 4-4"></path>
                    <circle cx="12" cy="12" r="9"></circle>
                  </svg>
                  Continue with Privy
                </>
              )}
            </button>
          </div>

          <div className="divider">
            <span>or</span>
          </div>

          {/* Email/Password Form */}
          <form onSubmit={handleEmailAuth} className="auth-form">
            <div className="form-group">
              <label htmlFor="username">Username</label>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleInputChange}
                placeholder="Enter your username"
                required
              />
            </div>

            {mode === 'register' && (
              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Enter your email"
                  required
                />
              </div>
            )}

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                placeholder="Enter your password"
                required
                minLength={8}
              />
            </div>

            <button
              type="submit"
              className="submit-btn"
              disabled={isLoading || !!formError}
            >
              {isLoading ? (
                <div className="loading-spinner" />
              ) : (
                mode === 'login' ? 'Log In' : 'Sign Up'
              )}
            </button>
          </form>

          {/* Switch Mode */}
          <div className="switch-mode">
            {mode === 'login' ? (
              <p>
                Don't have an account?{' '}
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => onSwitchMode('register')}
                >
                  Sign up
                </button>
              </p>
            ) : (
              <p>
                Already have an account?{' '}
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => onSwitchMode('login')}
                >
                  Log in
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default AuthModal