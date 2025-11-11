import React from 'react'
import { AuthUser } from '../types'

interface AvatarProps {
  user: AuthUser
  size?: 'small' | 'medium' | 'large'
  className?: string
}

const Avatar: React.FC<AvatarProps> = ({ user, size = 'medium', className = '' }) => {
  const sizeClasses = {
    small: 'w-8 h-8 text-sm',
    medium: 'w-12 h-12 text-lg',
    large: 'w-16 h-16 text-xl'
  }

  const getInitial = (name: string): string => {
    return name.charAt(0).toUpperCase()
  }

  const getBackgroundColor = (name: string): string => {
    // Generate a consistent color based on the user's name
    const colors = [
      'bg-blue-500',
      'bg-green-500',
      'bg-purple-500',
      'bg-pink-500',
      'bg-indigo-500',
      'bg-yellow-500',
      'bg-red-500',
      'bg-teal-500'
    ]
    
    const index = name.charCodeAt(0) % colors.length
    return colors[index]
  }

  // If user has an avatar URL, show the image
  if (user.avatar_url) {
    return (
      <img
        src={user.avatar_url}
        alt={`${user.username}'s avatar`}
        className={`avatar avatar-image ${sizeClasses[size]} ${className}`}
      />
    )
  }

  // Otherwise, show initial with colored background
  return (
    <div
      className={`avatar avatar-initial ${sizeClasses[size]} ${getBackgroundColor(user.username)} ${className}`}
    >
      {getInitial(user.username)}
    </div>
  )
}

export default Avatar