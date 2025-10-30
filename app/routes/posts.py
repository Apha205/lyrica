from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models import User
from app.db.schemas import Post, PostCreate
from app.routes.auth import get_current_user
from app.services.posts_service import PostsService

from datetime import datetime

router = APIRouter()


@router.post("/", response_model=Post)
async def create_post(
    post_data: PostCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new lyric post."""
    post = PostsService.create_post(
        db=db,
        user_id=current_user.id,
        lyric=post_data.lyric,
        artist=post_data.artist,
        song_title=post_data.song_title,
        created_at=datetime.utcnow()
    )
    return post


@router.get("/feed", response_model=list[Post])
async def get_feed(
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db)
):
    """Get paginated feed of posts."""
    posts = await PostsService.get_feed(db=db, skip=skip, limit=limit)
    return posts


@router.post("/{post_id}/like")
async def toggle_like(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Toggle like on a post."""
    liked = PostsService.toggle_like(db=db, user_id=current_user.id, post_id=post_id)
    return {"liked": liked}


@router.post("/{post_id}/repost")
async def toggle_repost(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Toggle repost on a post."""
    reposted = PostsService.toggle_repost(db=db, user_id=current_user.id, post_id=post_id)
    return {"reposted": reposted}