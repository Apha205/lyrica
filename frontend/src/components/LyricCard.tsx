import React, { useState } from 'react'
import { Heart, Repeat2, MoreHorizontal } from 'lucide-react'
import { Post } from '../types'
import { apiClient } from '../api/client'
import Avatar from './Avatar'

interface LyricCardProps {
  post: Post
  onUpdate?: (updatedPost: Post) => void
}

const LyricCard: React.FC<LyricCardProps> = ({ post, onUpdate }) => {
  const [isLiked, setIsLiked] = useState(post.is_liked_by_me || false)
  const [isReposted, setIsReposted] = useState(post.is_reposted_by_me || false)
  const [likeCount, setLikeCount] = useState(post.like_count)
  const [repostCount, setRepostCount] = useState(post.repost_count)
  const [isLikeLoading, setIsLikeLoading] = useState(false)
  const [isRepostLoading, setIsRepostLoading] = useState(false)
  const [showMenu, setShowMenu] = useState(false)

  // Handle like with optimistic UI
  const handleLike = async () => {
    if (isLikeLoading) return

    // Optimistic update
    const newIsLiked = !isLiked
    const newLikeCount = newIsLiked ? likeCount + 1 : likeCount - 1
    
    setIsLiked(newIsLiked)
    setLikeCount(newLikeCount)
    setIsLikeLoading(true)

    try {
      const response = await apiClient.toggleLike(post.id)
      
      // Update with server response if available
      if (response.like_count !== undefined) {
        setLikeCount(response.like_count)
      }
      setIsLiked(response.liked)

      // Notify parent component of update
      if (onUpdate) {
        onUpdate({
          ...post,
          like_count: response.like_count || newLikeCount,
          is_liked_by_me: response.liked,
        })
      }
    } catch (error) {
      // Rollback optimistic update on error
      setIsLiked(isLiked)
      setLikeCount(likeCount)
      console.error('Failed to toggle like:', error)
    } finally {
      setIsLikeLoading(false)
    }
  }

  // Handle repost with optimistic UI
  const handleRepost = async () => {
    if (isRepostLoading) return

    // Optimistic update
    const newIsReposted = !isReposted
    const newRepostCount = newIsReposted ? repostCount + 1 : repostCount - 1
    
    setIsReposted(newIsReposted)
    setRepostCount(newRepostCount)
    setIsRepostLoading(true)

    try {
      const response = await apiClient.toggleRepost(post.id)
      
      // Update with server response if available
      if (response.repost_count !== undefined) {
        setRepostCount(response.repost_count)
      }
      setIsReposted(response.reposted)

      // Notify parent component of update
      if (onUpdate) {
        onUpdate({
          ...post,
          repost_count: response.repost_count || newRepostCount,
          is_reposted_by_me: response.reposted,
        })
      }
    } catch (error) {
      // Rollback optimistic update on error
      setIsReposted(isReposted)
      setRepostCount(repostCount)
      console.error('Failed to toggle repost:', error)
    } finally {
      setIsRepostLoading(false)
    }
  }

  const handleCardClick = () => {
    // TODO: Open full post modal
    console.log('Open post modal for:', post.id)
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))
    
    if (diffInHours < 1) return 'Just now'
    if (diffInHours < 24) return `${diffInHours}h ago`
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d ago`
    return date.toLocaleDateString()
  }

  return (
    <div className="lyric-card">
      {/* Repost indicator */}
      {post.reposted_by && (
        <div className="repost-indicator">
          <Repeat2 size={14} />
          <span>Reposted by {post.reposted_by.username}</span>
        </div>
      )}

      {/* Card header */}
      <div className="card-header">
        <div className="user-info">
          <Avatar user={post.user} size="small" />
          <div className="user-details">
            <span className="username">{post.user.username}</span>
            <span className="timestamp">{formatDate(post.created_at)}</span>
          </div>
        </div>
        
        <div className="card-menu">
          <button
            className="menu-trigger"
            onClick={(e) => {
              e.stopPropagation()
              setShowMenu(!showMenu)
            }}
          >
            <MoreHorizontal size={16} />
          </button>
          
          {showMenu && (
            <div className="menu-dropdown">
              <button className="menu-item">Share</button>
              <button className="menu-item">Copy link</button>
              <button className="menu-item">Report</button>
            </div>
          )}
        </div>
      </div>

      {/* Lyric content */}
      <div className="card-content" onClick={handleCardClick}>
        <blockquote className="lyric-text">
          "{post.lyric}"
        </blockquote>
        
        <div className="song-info">
          <span className="artist">{post.artist}</span>
          <span className="separator">—</span>
          <span className="song-title">{post.song_title}</span>
        </div>
      </div>

      {/* Card actions */}
      <div className="card-actions">
        <button
          className={`action-btn like-btn ${isLiked ? 'active' : ''}`}
          onClick={(e) => {
            e.stopPropagation()
            handleLike()
          }}
          disabled={isLikeLoading}
        >
          <Heart 
            size={18} 
            fill={isLiked ? 'currentColor' : 'none'}
            className={isLikeLoading ? 'loading' : ''}
          />
          <span className="count">{likeCount}</span>
        </button>

        <button
          className={`action-btn repost-btn ${isReposted ? 'active' : ''}`}
          onClick={(e) => {
            e.stopPropagation()
            handleRepost()
          }}
          disabled={isRepostLoading}
        >
          <Repeat2 
            size={18}
            className={isRepostLoading ? 'loading' : ''}
          />
          <span className="count">{repostCount}</span>
        </button>
      </div>

      {/* Overlay to close menu when clicking outside */}
      {showMenu && (
        <div 
          className="menu-overlay"
          onClick={() => setShowMenu(false)}
        />
      )}
    </div>
  )
}

export default LyricCard