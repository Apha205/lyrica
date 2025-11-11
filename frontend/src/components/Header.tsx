import React, { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import AuthModal from './AuthModal'
import Avatar from './Avatar'

const Header: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth()
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login')
  const [showUserMenu, setShowUserMenu] = useState(false)

  const handleAuthClick = (mode: 'login' | 'register') => {
    setAuthMode(mode)
    setShowAuthModal(true)
  }

  const handleLogout = () => {
    logout()
    setShowUserMenu(false)
  }

  const handleProfileClick = () => {
    // Navigate to profile page
    window.location.href = '/profile'
    setShowUserMenu(false)
  }

  return (
    <>
      <header className="header">
        <div className="header-content">
          {/* Logo/Title */}
          <div className="header-title">
            <h1>
              <a href="/" className="title-link">
                Lyrica
              </a>
            </h1>
            <p className="subtitle">Share your best music lyric lines</p>
          </div>

          {/* Auth Section */}
          <div className="header-auth">
            {isAuthenticated && user ? (
              <div className="user-section">
                <div 
                  className="user-menu-trigger"
                  onClick={() => setShowUserMenu(!showUserMenu)}
                >
                  <Avatar user={user} size="small" />
                  <span className="username">{user.username}</span>
                  <svg 
                    className={`chevron ${showUserMenu ? 'open' : ''}`}
                    width="16" 
                    height="16" 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="2"
                  >
                    <polyline points="6,9 12,15 18,9"></polyline>
                  </svg>
                </div>

                {showUserMenu && (
                  <div className="user-dropdown">
                    <button 
                      className="dropdown-item"
                      onClick={handleProfileClick}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                        <circle cx="12" cy="7" r="4"></circle>
                      </svg>
                      Profile
                    </button>
                    <button 
                      className="dropdown-item logout"
                      onClick={handleLogout}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                        <polyline points="16,17 21,12 16,7"></polyline>
                        <line x1="21" y1="12" x2="9" y2="12"></line>
                      </svg>
                      Log Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="auth-buttons">
                <button 
                  className="auth-btn login-btn"
                  onClick={() => handleAuthClick('login')}
                >
                  Log In
                </button>
                <button 
                  className="auth-btn signup-btn"
                  onClick={() => handleAuthClick('register')}
                >
                  Sign Up
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Auth Modal */}
      {showAuthModal && (
        <AuthModal
          mode={authMode}
          onClose={() => setShowAuthModal(false)}
          onSwitchMode={(mode) => setAuthMode(mode)}
        />
      )}

      {/* Overlay to close user menu when clicking outside */}
      {showUserMenu && (
        <div 
          className="overlay"
          onClick={() => setShowUserMenu(false)}
        />
      )}
    </>
  )
}

export default Header