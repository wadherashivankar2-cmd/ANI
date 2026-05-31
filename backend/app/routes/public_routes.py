from fastapi import APIRouter, Query
from typing import List
import pandas as pd

# Reuse the dataframe loaded from search_index if available,
# or just import the path directly.
from app.utils.search_index import anime_df
from app.services.cache_service import (
    get_trending_cache,
    set_trending_cache,
    get_top_rated_cache,
    set_top_rated_cache,
    get_forged_cache,
    set_forged_cache
)

router = APIRouter()

def convert_to_response(df_subset):
    """Helper to convert pandas rows into our standard API response format."""
    results = []
    for _, row in df_subset.iterrows():
        results.append({
            "id": int(row["uid"]),
            "title": str(row["title"]),
            "genre": str(row["genre"]) if pd.notna(row["genre"]) else "",
            "rating": float(row["score"]) if pd.notna(row["score"]) else 0.0,
            "image_url": str(row["img_url"]) if pd.notna(row["img_url"]) else "",
            "popularity": int(row["members"]) if pd.notna(row["members"]) else 0
        })
    return results

@router.get("/trending")
def get_trending_anime(limit: int = 24):
    """
    Returns trending anime sorted by members (popularity proxy).
    Cached in Redis for 1 day since it's the same for all users.
    """
    # Check cache first
    cached = get_trending_cache(limit)
    if cached:
        return cached

    # Sort by 'members' descending
    trending_df = anime_df.sort_values(by="members", ascending=False).head(limit)
    results = convert_to_response(trending_df)

    # Cache the results for 1 day
    set_trending_cache(limit, results)

    return results

@router.get("/top-rated")
def get_top_rated_anime(limit: int = 24):
    """
    Returns the highest rated anime sorted by score.
    Cached in Redis for 1 day since it's the same for all users.
    """
    # Check cache first
    cached = get_top_rated_cache(limit)
    if cached:
        return cached

    top_rated_df = anime_df.sort_values(by="score", ascending=False).head(limit)
    results = convert_to_response(top_rated_df)

    # Cache the results for 1 day
    set_top_rated_cache(limit, results)

    return results

@router.get("/forged-for-you")
def get_forged_for_you_anime(
    genres: List[str] = Query(..., description="List of chosen genres"),
    limit: int = 24
):
    """
    Returns personalized anime recommendations based on selected genres.
    We check if the genre_text string contains any of the chosen genres.
    Cached in Redis for 1 day keyed by genres.
    """
    if not genres:
        return []

    # Check cache first
    cached = get_forged_cache(genres, limit)
    if cached:
        return cached

    # We construct a regex pattern: "action|romance" and ignore case
    pattern = '|'.join([g.lower() for g in genres])

    # Filter rows where genre_text contains the pattern
    # Use fillna('') to avoid errors on NaNs
    filtered_df = anime_df[anime_df['genre_text'].fillna('').str.contains(pattern, case=False, regex=True)]

    # Sort the filtered results by score and members
    sorted_filtered = filtered_df.sort_values(by=["score", "members"], ascending=[False, False]).head(limit)
    results = convert_to_response(sorted_filtered)

    # Cache the results for 1 day
    set_forged_cache(genres, limit, results)

    return results
