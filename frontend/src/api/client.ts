import axios, { AxiosInstance, AxiosResponse, AxiosError } from 'axios'
import { 
  AuthToken, 
  Post, 
  PostCreate, 
  UserProfile, 
  LikeResponse, 
  RepostResponse,
  PrivyExchangeRequest,
  PrivyExchangeResponse,
  ApiError,
  FeedParams
} from '../types'

// Create axios instance with base configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

class ApiClient {
  private client: AxiosInstance
  private token: string | null = null

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 30000, // 30 second timeout
    })

    // Request interceptor to add auth token
    this.client.interceptors.request.use(
      (config) => {
        if (this.token) {
          config.headers.Authorization = `Bearer ${this.token}`
        }
        return config
      },
      (error) => Promise.reject(error)
    )

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          // Token expired or invalid - clear token and redirect to login
          this.clearToken()
          window.dispatchEvent(new CustomEvent('auth:logout'))
        }
        return Promise.reject(this.handleApiError(error))
      }
    )
  }

  // Token management
  setToken(token: string) {
    this.token = token
    localStorage.setItem('lyrica_token', token)
  }

  getToken(): string | null {
    if (!this.token) {
      this.token = localStorage.getItem('lyrica_token')
    }
    return this.token
  }

  clearToken() {
    this.token = null
    localStorage.removeItem('lyrica_token')
  }

  // Error handling
  private handleApiError(error: AxiosError): ApiError {
    if (error.response?.data) {
      return error.response.data as ApiError
    }
    return {
      detail: error.message || 'An unexpected error occurred',
      status_code: error.response?.status
    }
  }

  // Auth endpoints
  async register(username: string, email: string, password: string): Promise<AuthToken> {
    const response: AxiosResponse<AuthToken> = await this.client.post('/auth/register', {
      username,
      email,
      password
    })
    return response.data
  }

  async login(username: string, password: string): Promise<AuthToken> {
    // Backend expects form data for OAuth2PasswordRequestForm
    const formData = new FormData()
    formData.append('username', username)
    formData.append('password', password)

    const response: AxiosResponse<AuthToken> = await this.client.post('/auth/login', formData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    })
    return response.data
  }

  async exchangePrivyToken(privyToken: string): Promise<PrivyExchangeResponse> {
    const response: AxiosResponse<PrivyExchangeResponse> = await this.client.post('/auth/privy-exchange', {
      privy_token: privyToken
    })
    return response.data
  }

  // Posts endpoints
  async getFeed(params: FeedParams = {}): Promise<Post[]> {
    const { page = 1, limit = 30 } = params
    const skip = (page - 1) * limit
    
    const response: AxiosResponse<Post[]> = await this.client.get('/posts/feed', {
      params: { skip, limit }
    })
    return response.data
  }

  async createPost(postData: PostCreate): Promise<Post> {
    const response: AxiosResponse<Post> = await this.client.post('/posts', postData)
    return response.data
  }

  async toggleLike(postId: number): Promise<LikeResponse> {
    const response: AxiosResponse<LikeResponse> = await this.client.post(`/posts/${postId}/like`)
    return response.data
  }

  async toggleRepost(postId: number): Promise<RepostResponse> {
    const response: AxiosResponse<RepostResponse> = await this.client.post(`/posts/${postId}/repost`)
    return response.data
  }

  // User endpoints
  async getCurrentUserProfile(): Promise<UserProfile> {
    const response: AxiosResponse<UserProfile> = await this.client.get('/users/me')
    return response.data
  }

  // Health check
  async healthCheck(): Promise<{ message: string }> {
    try {
      const response = await this.client.get('/')
      return response.data
    } catch (error) {
      throw new Error('Backend is not reachable')
    }
  }
}

// Export singleton instance
export const apiClient = new ApiClient()

// Initialize token from localStorage on app start
const savedToken = localStorage.getItem('lyrica_token')
if (savedToken) {
  apiClient.setToken(savedToken)
}

export default apiClient