import React, { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { apiClient } from '../api/client'
import { UserProfile, Post } from '../types'
import LyricCard from '../components/LyricCard'
import Avatar from '../components/Avatar'

const Profile: React.FC = () => {
  const { user, isAuthenticated } = useAuth()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'posts' | 'reposts'>('posts')

  useEffect(() => {
    if (isAuthenticated) {
      loadProfile()
    }
  }, [isAuthenticated])

  const loadProfile = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const profileData = await apiClient.getCurrentUserProfile()
      setProfile(profileData)
    } catch (err: any) {
      setError(err.detail || err.message || 'Failed to load profile')
      console.error('Failed to load profile:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const handlePostUpdate = (updatedPost: Post) => {
    if (!profile) return

    setProfile(prev => {
      if (!prev) return prev

      return {
        ...prev,
        posts: prev.posts.map(post => 
          post.id === updatedPost.id ? updatedPost : post
        ),
        reposts: prev.reposts.map(post => 
          post.id === updatedPost.id ? updatedPost : post
        )
      }
    })
  }

  if (!isAuthenticated) {
    return (
      <div className="profile-page">
        <div className="auth-required">
          <h2>Authentication Required</h2>
          <p>Please log in to view your profile.</p>
        </div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="profile-page">
        <div className="profile-loading">
          <div className="loading-spinner large" />
          <p>Loading your profile...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="profile-page">
        <div className="profile-error">
          <h2>Error Loading Profile</h2>
          <p>{error}</p>
          <button onClick={loadProfile} className="retry-btn">
            Try Again
          </button>
        </div>
      </div>
    )
  }

  if (!profile || !user) {
    return (
      <div className="profile-page">
        <div className="profile-error">
          <h2>Profile Not Found</h2>
          <p>Unable to load profile data.</p>
        </div>
      </div>
    )
  }

  const totalPosts = profile.posts.length
  const totalReposts = profile.reposts.length
  const totalLikes = profile.posts.reduce((sum, post) => sum + post.like_count, 0)

  return (
    <div className="profile-page">
      <div className="profile-container">
        {/* Profile Header */}
        <div className="profile-header">
          <div className="profile-info">
            <Avatar user={user} size="large" />
            <div className="profile-details">
              <h1 className="profile-username">{user.username}</h1>
              <p className="profile-email">{user.email}</p>
              <div className="profile-stats">
                <div className="stat">
                  <span className="stat-number">{totalPosts}</span>
                  <span className="stat-label">Posts</span>
                </div>
                <div className="stat">
                  <span className="stat-number">{totalReposts}</span>
                  <span className="stat-label">Reposts</span>
                </div>
                <div className="stat">
                  <span className="stat-number">{totalLikes}</span>
                  <span className="stat-label">Likes Received</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="profile-actions">
            <button className="edit-profile-btn" disabled>
              Edit Profile
              <small>(Coming Soon)</small>
            </button>
          </div>
        </div>

        {/* Content Tabs */}
        <div className="profile-tabs">
          <button
            className={`tab-btn ${activeTab === 'posts' ? 'active' : ''}`}
            onClick={() => setActiveTab('posts')}
          >
            Your Posts ({totalPosts})
          </button>
          <button
            className={`tab-btn ${activeTab === 'reposts' ? 'active' : ''}`}
            onClick={() => setActiveTab('reposts')}
          >
            Reposts ({totalReposts})
          </button>
        </div>

        {/* Content */}
        <div className="profile-content">
          {activeTab === 'posts' && (
            <div className="posts-section">
              {profile.posts.length > 0 ? (
                <div className="posts-grid">
                  {profile.posts.map((post) => (
                    <LyricCard
                      key={post.id}
                      post={post}
                      onUpdate={handlePostUpdate}
                    />
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-icon">📝</div>
                  <h3>No posts yet</h3>
                  <p>Share your first lyric to get started!</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'reposts' && (
            <div className="reposts-section">
              {profile.reposts.length > 0 ? (
                <div className="posts-grid">
                  {profile.reposts.map((post) => (
                    <LyricCard
                      key={`repost-${post.id}`}
                      post={{
                        ...post,
                        reposted_by: user // Mark as reposted by current user
                      }}
                      onUpdate={handlePostUpdate}
                    />
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-icon">🔄</div>
                  <h3>No reposts yet</h3>
                  <p>Repost lyrics that resonate with you!</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Profile