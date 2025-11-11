import React, { useState } from 'react'
import { Plus } from 'lucide-react'
import PostModal from './PostModal'
import { useAuth } from '../contexts/AuthContext'

const FloatingButton: React.FC = () => {
  const [showPostModal, setShowPostModal] = useState(false)
  const { isAuthenticated } = useAuth()

  const handleClick = () => {
    if (!isAuthenticated) {
      // TODO: Show auth modal or redirect to login
      console.log('User must be authenticated to create posts')
      return
    }
    setShowPostModal(true)
  }

  return (
    <>
      <button
        className="floating-button"
        onClick={handleClick}
        title="Create new lyric post"
      >
        <Plus size={24} />
      </button>

      {showPostModal && (
        <PostModal
          onClose={() => setShowPostModal(false)}
          onSuccess={() => {
            setShowPostModal(false)
            // TODO: Refresh feed or add new post to top
          }}
        />
      )}
    </>
  )
}

export default FloatingButton