# Lyric Sharing Platform

A production-grade backend for a lyric-sharing social platform built with FastAPI, PostgreSQL, and Redis.

## Features

- User registration and authentication (JWT)
- Post short lyrics (max 50 words) with artist name
- Like and repost lyrics
- View paginated feed of posts
- View user profile with posts and reposts
- Redis caching for like/repost counts

## Tech Stack

- **Framework**: FastAPI
- **Database**: PostgreSQL with SQLAlchemy ORM
- **Cache**: Redis
- **Auth**: JWT with python-jose
- **Migrations**: Alembic

## Setup

1. **Clone and install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env
   # Edit .env with your database and Redis URLs
   ```

3. **Run database migrations:**
   ```bash
   alembic upgrade head
   ```

4. **Start the server:**
   ```bash
   uvicorn app.main:app --reload
   ```

## API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user

### Posts
- `POST /posts` - Create new lyric post
- `GET /posts/feed` - Get paginated feed
- `POST /posts/{id}/like` - Toggle like on post
- `POST /posts/{id}/repost` - Toggle repost on post

### Users
- `GET /users/me` - Get current user profile

## Architecture

- **Clean Architecture**: Modular separation of concerns
- **Dependency Injection**: DB sessions and services
- **Validation**: Pydantic schemas with custom validators
- **Caching**: Redis for high-performance counters
- **Async**: Full async support with SQLAlchemy

## Development

- Follow PEP8 standards
- Use type hints
- Write docstrings
- Handle validation and errors properly