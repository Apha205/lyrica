"""Utility functions for the lyric sharing platform."""


def validate_lyric_length(lyric: str, max_words: int = 50) -> bool:
    """Validate that lyric is within word limit."""
    word_count = len(lyric.split())
    return word_count <= max_words


def truncate_text(text: str, max_length: int = 100) -> str:
    """Truncate text to max length with ellipsis."""
    if len(text) <= max_length:
        return text
    return text[:max_length - 3] + "..."


def format_timestamp(timestamp) -> str:
    """Format timestamp for display."""
    return timestamp.strftime("%Y-%m-%d %H:%M:%S") if timestamp else ""