from sqlalchemy.orm import Session
from datetime import datetime
from app.db.models import Like, Post, Repost
from app.services.cache import cache_service


class PostsService:
    """Service for post-related business logic."""

    @staticmethod
    def create_post(db: Session, user_id: int, lyric: str, artist: str, song_title: str, created_at: datetime) -> Post:
        """Create a new post."""
        post = Post(
            user_id=user_id,
            lyric=lyric,
            artist=artist,
            created_at=created_at,
            song_title=song_title
            )
        
        db.add(post)
        db.commit()
        db.refresh(post)
        return post

    @staticmethod
    async def get_feed(db: Session, skip: int = 0, limit: int = 10) -> list[Post]:
        """Get paginated feed of posts."""
        posts = db.query(Post).order_by(Post.created_at.desc()).offset(skip).limit(limit).all()

        # Update counts from Redis concurrently
        import asyncio
        tasks = []
        for post in posts:
            tasks.append(cache_service.get_like_count(post.id))
            tasks.append(cache_service.get_repost_count(post.id))

        results = await asyncio.gather(*tasks, return_exceptions=True)

        for i, post in enumerate(posts):
            like_result = results[i * 2]
            repost_result = results[i * 2 + 1]
            post.like_count = like_result if not isinstance(like_result, Exception) else 0
            post.repost_count = repost_result if not isinstance(repost_result, Exception) else 0

        # Ensure created_at is not None
        for post in posts:
            if post.created_at is None:
                post.created_at = datetime.utcnow()

        return posts

    @staticmethod
    def toggle_like(db: Session, user_id: int, post_id: int) -> bool:
        """Toggle like on a post. Returns True if liked, False if unliked."""
        # Check if like exists
        existing_like = db.query(Like).filter(Like.user_id == user_id, Like.post_id == post_id).first()

        if existing_like:
            # Unlike
            db.delete(existing_like)
            db.commit()
            cache_service.decrement_like(post_id)
            return False
        else:
            # Like
            like = Like(user_id=user_id, post_id=post_id)
            db.add(like)
            db.commit()
            cache_service.increment_like(post_id)
            return True

    @staticmethod
    def toggle_repost(db: Session, user_id: int, post_id: int) -> bool:
        """Toggle repost on a post. Returns True if reposted, False if unreposted."""
        # Check if repost exists
        existing_repost = db.query(Repost).filter(Repost.user_id == user_id, Repost.post_id == post_id).first()

        if existing_repost:
            # Unrepost
            db.delete(existing_repost)
            db.commit()
            cache_service.decrement_repost(post_id)
            return False
        else:
            # Repost
            repost = Repost(user_id=user_id, post_id=post_id)
            db.add(repost)
            db.commit()
            cache_service.increment_repost(post_id)
            return True

    @staticmethod
    async def get_user_posts(db: Session, user_id: int) -> list[Post]:
        """Get posts by a user."""
        posts = db.query(Post).filter(Post.user_id == user_id).order_by(Post.created_at.desc()).all()

        # Update counts from Redis
        for post in posts:
            post.like_count = await cache_service.get_like_count(post.id)
            post.repost_count = await cache_service.get_repost_count(post.id)

        # Ensure created_at is not None
        for post in posts:
            if post.created_at is None:
                post.created_at = datetime.utcnow()

        return posts

    @staticmethod
    async def get_user_reposts(db: Session, user_id: int) -> list[Post]:
        """Get reposts by a user."""
        posts = db.query(Post).join(Repost).filter(Repost.user_id == user_id).order_by(Repost.created_at.desc()).all()

        # Update counts from Redis
        for post in posts:
            post.like_count = await cache_service.get_like_count(post.id)
            post.repost_count = await cache_service.get_repost_count(post.id)

        # Ensure created_at is not None
        for post in posts:
            if post.created_at is None:
                post.created_at = datetime.utcnow()

        return posts