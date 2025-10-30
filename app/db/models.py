from pydantic import BaseModel
from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship
from app.db.database import Base
from sqlalchemy.sql import func
from datetime import datetime


class User(Base):
    """User model."""
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    created_at = Column(DateTime, server_default=func.now())


    # Relationships
    posts = relationship("Post", back_populates="user")
    likes = relationship("Like", back_populates="user")
    reposts = relationship("Repost", back_populates="user")


class Post(Base):
    """Post model for lyrics."""
    __tablename__ = "posts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    lyric = Column(Text, nullable=False)
    artist = Column(String, nullable=False)
    song_title = Column(String, nullable=False)
    created_at = Column(DateTime, server_default=func.now())
    like_count = Column(Integer, default=0)
    repost_count = Column(Integer, default=0)

    # Relationships
    user = relationship("User", back_populates="posts")
    likes = relationship("Like", back_populates="post")
    reposts = relationship("Repost", back_populates="post")


class Like(Base):
    """Like model."""
    __tablename__ = "likes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    post_id = Column(Integer, ForeignKey("posts.id"), nullable=False)
    created_at = Column(DateTime, server_default=func.now())

    # Relationships
    user = relationship("User", back_populates="likes")
    post = relationship("Post", back_populates="likes")


class Repost(Base):
    """Repost model."""
    __tablename__ = "reposts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    post_id = Column(Integer, ForeignKey("posts.id"), nullable=False)
    created_at = Column(DateTime, server_default=func.now())

    # Relationships
    user = relationship("User", back_populates="reposts")
    post = relationship("Post", back_populates="reposts")