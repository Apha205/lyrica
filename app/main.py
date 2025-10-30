from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.db.database import create_tables
from app.routes import auth, posts, users

# Create FastAPI app
app = FastAPI(
    title="Lyric Sharing Platform",
    description="A simple social platform for sharing lyrics",
    version="1.0.0",
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify allowed origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/auth", tags=["Authentication"])
app.include_router(posts.router, prefix="/posts", tags=["Posts"])
app.include_router(users.router, prefix="/users", tags=["Users"])

# Create tables on startup
@app.on_event("startup")
def startup_event():
    create_tables()

# Root endpoint
@app.get("/")
async def root():
    return {"message": "Welcome to Lyric Sharing Platform"}