// API Response Types based on backend schemas
export interface User {
  id: number
  username: string
  email: string
  created_at: string
}

export interface Post {
  id: number
  lyric: string
  artist: string
  song_title: string
  user_id: number
  created_at: string
  like_count: number
  repost_count: number
  user: User
  is_liked_by_me?: boolean
  is_reposted_by_me?: boolean
  reposted_by?: User // For repost display
}

export interface PostCreate {
  lyric: string
  artist: string
  song_title: string
}

export interface AuthToken {
  access_token: string
  token_type: string
}

export interface UserProfile {
  user: User
  posts: Post[]
  reposts: Post[]
}

// Frontend-specific types
export interface AuthUser extends User {
  is_premium?: boolean
  avatar_url?: string
}

export interface AuthState {
  user: AuthUser | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
}

export interface LikeResponse {
  liked: boolean
  like_count?: number
}

export interface RepostResponse {
  reposted: boolean
  repost_count?: number
}

// API Error Response
export interface ApiError {
  detail: string
  status_code?: number
}

// Feed pagination
export interface FeedParams {
  page?: number
  limit?: number
  skip?: number
}

// Privy integration types
export interface PrivyExchangeRequest {
  privy_token: string
}

export interface PrivyExchangeResponse {
  access_token: string
  user: AuthUser
}