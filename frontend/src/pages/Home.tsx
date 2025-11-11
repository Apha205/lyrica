import React, { useState, useEffect, useCallback } from 'react'
import LyricCard from '../components/LyricCard'
import FloatingButton from '../components/FloatingButton'
import { Post } from '../types'
import { apiClient } from '../api/client'

const Home: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const [page, setPage] = useState(1)
  const [error, setError] = useState<string | null>(null)

  const POSTS_PER_PAGE = 30

  // Load initial posts
  useEffect(() => {
    loadPosts(1, true)
  }, [])

  // Load posts function
  const loadPosts = useCallback(async (pageNum: number, isInitial = false) => {
    if (isLoading) return

    setIsLoading(true)
    setError(null)

    try {
      const newPosts = await apiClient.getFeed({
        page: pageNum,
        limit: POSTS_PER_PAGE
      })

      if (isInitial) {
        setPosts(newPosts)
      } else {
        setPosts(prev => [...prev, ...newPosts])
      }

      // Check if we have more posts to load
      setHasMore(newPosts.length === POSTS_PER_PAGE)
      setPage(pageNum)
    } catch (err: any) {
      setError(err.detail || err.message || 'Failed to load posts')
      console.error('Failed to load posts:', err)
    } finally {
      setIsLoading(false)
    }
  }, [isLoading])

  // Load more posts for infinite scroll
  const loadMore = useCallback(() => {
    if (!isLoading && hasMore) {
      loadPosts(page + 1)
    }
  }, [isLoading, hasMore, page, loadPosts])

  // Infinite scroll handler
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop
        >= document.documentElement.offsetHeight - 1000 // Load when 1000px from bottom
      ) {
        loadMore()
      }
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [loadMore])

  // Handle post updates (likes, reposts)
  const handlePostUpdate = useCallback((updatedPost: Post) => {
    setPosts(prev => prev.map(post => 
      post.id === updatedPost.id ? updatedPost : post
    ))
  }, [])

  // Refresh feed
  const refreshFeed = useCallback(() => {
    setPage(1)
    setHasMore(true)
    loadPosts(1, true)
  }, [loadPosts])

  // Loading skeleton component
  const LoadingSkeleton = () => (
    <div className="loading-skeleton">
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="skeleton-card">
          <div className="skeleton-header">
            <div className="skeleton-avatar"></div>
            <div className="skeleton-user-info">
              <div className="skeleton-username"></div>
              <div className="skeleton-timestamp"></div>
            </div>
          </div>
          <div className="skeleton-content">
            <div className="skeleton-lyric"></div>
            <div className="skeleton-lyric"></div>
            <div className="skeleton-song-info"></div>
          </div>
          <div className="skeleton-actions">
            <div className="skeleton-action"></div>
            <div className="skeleton-action"></div>
          </div>
        </div>
      ))}
    </div>
  )

  return (
    <div className="home-page">
      <div className="feed-container">

        {/* Error Message */}
        {error && (
          <div className="error-banner">
            <p>{error}</p>
            <button onClick={refreshFeed}>Try Again</button>
          </div>
        )}

        {/* Posts Grid */}
        <div className="posts-grid">
          {Array.isArray(posts) ? posts.map((post) => (
            <LyricCard
              key={post.id}
              post={post}
              onUpdate={handlePostUpdate}
            />
          )) : null}
        </div>

        {/* Loading State */}
        {isLoading && (
          <LoadingSkeleton />
        )}

        {/* End of Feed Message */}
        {!isLoading && !hasMore && posts.length > 0 && (
          <div className="end-of-feed">
            <p>You've reached the end! 🎵</p>
            <button onClick={refreshFeed}>Load Fresh Content</button>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && posts.length === 0 && !error && (
          <div className="empty-state">
            <div className="empty-icon">🎵</div>
            <h3>No lyrics shared yet</h3>
            <p>Be the first to share your favorite lyric lines!</p>
          </div>
        )}
      </div>

      {/* Floating Action Button */}
      <FloatingButton />
    </div>
  )
}

export default Home