import React, { useState } from 'react'
import { X } from 'lucide-react'
import { apiClient } from '../api/client'
import { PostCreate } from '../types'

interface PostModalProps {
  onClose: () => void
  onSuccess: (post?: any) => void
}

const PostModal: React.FC<PostModalProps> = ({ onClose, onSuccess }) => {
  const [formData, setFormData] = useState<PostCreate>({
    lyric: '',
    artist: '',
    song_title: '',
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [wordCount, setWordCount] = useState(0)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    setError(null)

    // Update word count for lyric field
    if (name === 'lyric') {
      const words = value.trim().split(/\s+/).filter(word => word.length > 0)
      setWordCount(words.length)
    }
  }

  const validateForm = (): string | null => {
    if (!formData.lyric.trim()) return 'Lyric text is required'
    if (!formData.artist.trim()) return 'Artist name is required'
    if (!formData.song_title.trim()) return 'Song title is required'
    
    const words = formData.lyric.trim().split(/\s+/).filter(word => word.length > 0)
    if (words.length > 50) return 'Lyric must be 50 words or less'
    if (words.length === 0) return 'Lyric cannot be empty'
    
    return null
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const validationError = validateForm()
    if (validationError) {
      setError(validationError)
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const newPost = await apiClient.createPost(formData)
      onSuccess(newPost)
    } catch (err: any) {
      setError(err.detail || err.message || 'Failed to create post')
    } finally {
      setIsLoading(false)
    }
  }

  const isFormValid = !validateForm()
  const isOverLimit = wordCount > 50

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content post-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Share a Lyric</h2>
          <button className="modal-close" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <div className="modal-body">
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="post-form">
            {/* Lyric Text */}
            <div className="form-group">
              <label htmlFor="lyric">
                Lyric Text
                <span className={`word-count ${isOverLimit ? 'over-limit' : ''}`}>
                  {wordCount}/50 words
                </span>
              </label>
              <textarea
                id="lyric"
                name="lyric"
                value={formData.lyric}
                onChange={handleInputChange}
                placeholder="Enter the lyric that speaks to you..."
                rows={4}
                className={isOverLimit ? 'error' : ''}
                required
              />
              <small className="form-hint">
                Share your favorite lyric lines that resonate with you
              </small>
            </div>

            {/* Artist */}
            <div className="form-group">
              <label htmlFor="artist">Artist</label>
              <input
                type="text"
                id="artist"
                name="artist"
                value={formData.artist}
                onChange={handleInputChange}
                placeholder="Artist name"
                required
              />
            </div>

            {/* Song Title */}
            <div className="form-group">
              <label htmlFor="song_title">Song Title</label>
              <input
                type="text"
                id="song_title"
                name="song_title"
                value={formData.song_title}
                onChange={handleInputChange}
                placeholder="Song title"
                required
              />
            </div>

            {/* Preview */}
            {formData.lyric && formData.artist && formData.song_title && (
              <div className="post-preview">
                <h4>Preview</h4>
                <div className="preview-card">
                  <blockquote className="preview-lyric">
                    "{formData.lyric}"
                  </blockquote>
                  <div className="preview-attribution">
                    <span className="preview-artist">{formData.artist}</span>
                    <span className="separator">—</span>
                    <span className="preview-song">{formData.song_title}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <div className="form-actions">
              <button
                type="button"
                className="cancel-btn"
                onClick={onClose}
                disabled={isLoading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="submit-btn"
                disabled={isLoading || !isFormValid}
              >
                {isLoading ? (
                  <>
                    <div className="loading-spinner" />
                    Sharing...
                  </>
                ) : (
                  'Share Lyric'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default PostModal