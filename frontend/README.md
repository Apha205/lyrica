# Lyrica Frontend

A scalable React + TypeScript frontend for Lyrica, a lyric-sharing social platform with an interactive night-sky background, authentication via Privy + JWT, and responsive 3-column lyric cards with like & repost functionality.

## 🌟 Features

- **Interactive Night Sky Background**: Canvas-based animated starfield with parallax mouse movement and twinkling effects
- **Authentication**: Dual authentication system supporting both Privy (wallet/social) and traditional email/password
- **Responsive Design**: 3-column grid layout on desktop, stacking on mobile devices
- **Real-time Interactions**: Optimistic UI updates for likes and reposts with failure rollback
- **Infinite Scroll**: Seamless feed pagination with loading states
- **Profile Management**: User profiles with posts and reposts tracking
- **Accessibility**: ARIA labels, keyboard navigation, and screen reader support

## 🛠 Tech Stack

- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Plain CSS with custom design system
- **Authentication**: Privy + JWT tokens
- **HTTP Client**: Axios with interceptors
- **Icons**: Lucide React
- **State Management**: React Context + useReducer

## 📁 Project Structure

```
frontend/
├── package.json
├── vite.config.ts
├── tsconfig.json
├── index.html
├── src/
│   ├── main.tsx                 # App entry point with Privy provider
│   ├── App.tsx                  # Main app component with routing
│   ├── index.css                # Global styles and design system
│   ├── App.css                  # App-specific styles
│   ├── vite-env.d.ts           # Vite environment types
│   ├── types/
│   │   └── index.ts            # TypeScript type definitions
│   ├── api/
│   │   └── client.ts           # Axios client with JWT handling
│   ├── contexts/
│   │   └── AuthContext.tsx     # Authentication state management
│   ├── components/
│   │   ├── Header.tsx          # App header with auth buttons
│   │   ├── NightSky.tsx        # Animated background component
│   │   ├── LyricCard.tsx       # Individual lyric post card
│   │   ├── AuthModal.tsx       # Login/register modal
│   │   ├── PostModal.tsx       # Create post modal
│   │   ├── FloatingButton.tsx  # FAB for creating posts
│   │   └── Avatar.tsx          # User avatar component
│   ├── pages/
│   │   ├── Home.tsx            # Main feed with infinite scroll
│   │   └── Profile.tsx         # User profile page
│   └── hooks/                  # Custom React hooks (future)
└── README.md
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- Backend API running (see backend setup)
- Privy account and client ID

### Installation

1. **Clone and navigate to frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Environment setup**:
   ```bash
   cp .env.example .env
   ```

4. **Configure environment variables** in `.env`:
   ```env
   VITE_API_BASE_URL=http://localhost:8000
   VITE_PRIVY_CLIENT_ID=your_privy_client_id_here
   VITE_NODE_ENV=development
   ```

5. **Start development server**:
   ```bash
   npm run dev
   ```

6. **Open browser**: Navigate to `http://localhost:5173`

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `VITE_API_BASE_URL` | Backend API base URL | `http://localhost:8000` | Yes |
| `VITE_PRIVY_CLIENT_ID` | Privy application client ID | - | Yes |
| `VITE_NODE_ENV` | Environment mode | `development` | No |

### Backend Integration

The frontend expects the following API endpoints:

#### Authentication
- `POST /auth/register` - Register with email/password
- `POST /auth/login` - Login with email/password  
- `POST /auth/privy-exchange` - Exchange Privy token for JWT

#### Posts
- `GET /posts/feed?skip=0&limit=30` - Get paginated feed
- `POST /posts` - Create new lyric post
- `POST /posts/{id}/like` - Toggle like on post
- `POST /posts/{id}/repost` - Toggle repost on post

#### Users
- `GET /users/me` - Get current user profile with posts/reposts

### CORS Configuration

Ensure your backend allows requests from `http://localhost:5173` (Vite default port):

```python
# FastAPI CORS example
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

## 🔐 Authentication Flow

### Privy Integration

1. User clicks "Continue with Privy" in AuthModal
2. Privy SDK opens authentication popup
3. On success, frontend receives Privy user object
4. Frontend calls `POST /auth/privy-exchange` with Privy token
5. Backend validates and returns JWT + user data
6. Frontend stores JWT and updates auth state

### Email/Password Flow

1. User fills login/register form in AuthModal
2. Frontend calls `POST /auth/login` or `POST /auth/register`
3. Backend validates credentials and returns JWT + user data
4. Frontend stores JWT and updates auth state

### Token Management

- JWT stored in localStorage with key `lyrica_token`
- Axios interceptor automatically adds `Authorization: Bearer <token>` header
- 401 responses trigger automatic logout and token cleanup
- Token validation on app initialization

## 🎨 UI/UX Features

### Optimistic Updates

Like and repost actions use optimistic UI updates:

```typescript
// Optimistic update
const newIsLiked = !isLiked
const newLikeCount = newIsLiked ? likeCount + 1 : likeCount - 1

setIsLiked(newIsLiked)
setLikeCount(newLikeCount)

try {
  const response = await apiClient.toggleLike(post.id)
  // Update with server response
  setIsLiked(response.liked)
  setLikeCount(response.like_count)
} catch (error) {
  // Rollback on failure
  setIsLiked(isLiked)
  setLikeCount(likeCount)
}
```

### Infinite Scroll

Home feed implements infinite scroll with:
- Automatic loading when user scrolls near bottom
- Loading skeletons during fetch
- Error handling with retry options
- End-of-feed indicators

### Responsive Design

- **Desktop (1024px+)**: 3-column grid layout
- **Tablet (768px-1023px)**: 2-column grid layout  
- **Mobile (<768px)**: Single column layout
- **Touch-friendly**: Larger tap targets on mobile

## 🧪 Development

### Available Scripts

```bash
# Development server
npm run dev

# Production build
npm run build

# Preview production build
npm run preview

# Type checking
npm run lint
```

### Code Organization

- **Components**: Reusable UI components with TypeScript props
- **Pages**: Route-level components with data fetching
- **Contexts**: Global state management (auth, theme, etc.)
- **Types**: Centralized TypeScript definitions
- **API**: HTTP client and endpoint functions

### Adding New Features

1. **Create component** in appropriate directory
2. **Define TypeScript types** in `src/types/index.ts`
3. **Add API functions** in `src/api/client.ts`
4. **Update routing** in `src/App.tsx` if needed
5. **Add styles** following existing patterns

## 🐛 Troubleshooting

### Common Issues

**TypeScript errors about missing React types**:
```bash
npm install --save-dev @types/react @types/react-dom
```

**CORS errors**:
- Ensure backend allows `http://localhost:5173`
- Check `VITE_API_BASE_URL` in `.env`

**Privy authentication not working**:
- Verify `VITE_PRIVY_CLIENT_ID` is correct
- Check Privy dashboard for allowed origins
- Ensure Privy SDK version compatibility

**Build errors**:
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Debug Mode

Enable debug logging by setting:
```env
VITE_NODE_ENV=development
```

### Network Issues

If backend is unreachable:
1. Check backend is running on correct port
2. Verify `VITE_API_BASE_URL` matches backend
3. Check browser network tab for failed requests
4. Ensure no firewall blocking requests

## 🚀 Production Deployment

### Build for Production

```bash
npm run build
```

This creates a `dist/` directory with optimized static files.

### Environment Variables for Production

```env
VITE_API_BASE_URL=https://your-api-domain.com
VITE_PRIVY_CLIENT_ID=your_production_privy_client_id
VITE_NODE_ENV=production
```

### Deployment Options

- **Vercel**: Connect GitHub repo, auto-deploys on push
- **Netlify**: Drag & drop `dist/` folder or connect repo
- **AWS S3 + CloudFront**: Upload `dist/` to S3 bucket
- **Docker**: Use provided Dockerfile for containerization

## 📊 Performance

### Optimizations Implemented

- **Code splitting**: Dynamic imports for routes
- **Image optimization**: WebP format with fallbacks
- **Bundle analysis**: Use `npm run build` to check sizes
- **Lazy loading**: Components loaded on demand
- **Memoization**: React.memo for expensive components

### Monitoring

- **Core Web Vitals**: LCP, FID, CLS tracking
- **Error boundaries**: Graceful error handling
- **Performance API**: Real user monitoring
- **Bundle analyzer**: Identify optimization opportunities

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

### Code Style

- Use TypeScript for all new code
- Follow existing naming conventions
- Add JSDoc comments for complex functions
- Ensure responsive design for all components
- Test on multiple browsers and devices

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- **Privy**: Authentication infrastructure
- **Lucide**: Beautiful icon library
- **Vite**: Lightning-fast build tool
- **React**: UI framework foundation