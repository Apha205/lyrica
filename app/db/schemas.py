from datetime import datetime
from typing import Optional

from pydantic import BaseModel, EmailStr, validator


class UserBase(BaseModel):
    """Base user schema."""
    username: str
    email: EmailStr


class UserCreate(UserBase):
    """Schema for creating a user."""
    password: str

    @validator('password')
    def password_must_be_strong(cls, v):
        if len(v) < 8:
            raise ValueError('Password must be at least 8 characters long')
        return v


class User(UserBase):
    """User schema for responses."""
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    """Token schema."""
    access_token: str
    token_type: str


class TokenData(BaseModel):
    """Token data schema."""
    username: Optional[str] = None


class PostBase(BaseModel):
    """Base post schema."""
    lyric: str
    artist: str
    song_title: str

    @validator('lyric')
    def lyric_must_be_short(cls, v):
        word_count = len(v.split())
        if word_count > 50:
            raise ValueError('Lyric must be 50 words or less')
        return v


class PostCreate(PostBase):
    """Schema for creating a post."""
    pass


class Post(PostBase):
    """Post schema for responses."""
    id: int
    user_id: int
    created_at: datetime
    like_count: int
    repost_count: int
    user: User

    class Config:
        from_attributes = True


class LikeBase(BaseModel):
    """Base like schema."""
    post_id: int


class LikeCreate(LikeBase):
    """Schema for creating a like."""
    pass


class Like(LikeBase):
    """Like schema for responses."""
    id: int
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True


class RepostBase(BaseModel):
    """Base repost schema."""
    post_id: int


class RepostCreate(RepostBase):
    """Schema for creating a repost."""
    pass


class Repost(RepostBase):
    """Repost schema for responses."""
    id: int
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True


class UserProfile(BaseModel):
    """User profile schema with posts and reposts."""
    user: User
    posts: list[Post] = []
    reposts: list[Post] = []

    class Config:
        from_attributes = True