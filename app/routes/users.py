from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models import User
from app.db.schemas import UserProfile
from app.routes.auth import get_current_user
from app.services.posts_service import PostsService

router = APIRouter()


@router.get("/me", response_model=UserProfile)
async def get_current_user_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get current user's profile with posts and reposts."""
    posts = await PostsService.get_user_posts(db=db, user_id=current_user.id)
    reposts = await PostsService.get_user_reposts(db=db, user_id=current_user.id)

    return {
        "user": current_user,
        "posts": posts,
        "reposts": reposts
    }