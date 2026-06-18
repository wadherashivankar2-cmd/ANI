from fastapi import APIRouter, Query, Depends
from sqlalchemy.orm import Session
from typing import List
import pandas as pd
from pathlib import Path
import pickle
import psutil
import os
import gc
from app.database.connection import get_db
from app.models.watchlist import Watchlist
from sqlalchemy import func, text

def log_memory(stage):
    process = psutil.Process(os.getpid())
    mem_mb = process.memory_info().rss / 1024 / 1024
    print(f"  [public_routes] {stage}: {mem_mb:.2f} MB")
    return mem_mb

# Load anime_df directly for public routes
BASE_DIR = Path(__file__).resolve().parent.parent
saved_models_path = BASE_DIR / "models" / "saved_models"

log_memory("Before loading anime_df")

with open(saved_models_path / "anime_data.pkl", "rb") as f:
    anime_df = pickle.load(f)

log_memory("After loading anime_df")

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
def get_trending_anime(limit: int = 24, db: Session = Depends(get_db)):
    """
    Returns trending anime sorted by members (popularity proxy).
    Cached in Redis for 1 day since it's the same for all users.
    """
    # Check cache first
    try:
        cached = get_trending_cache(limit)
        if cached is not None:
            return cached
    except Exception as e:
        print(f"[ROUTE ERROR] Cache read failed in /trending: {e}")

    # Fallback: query Supabase database for popular anime based on watchlist entries
    try:
        db_trending = db.query(
            Watchlist.anime_id.label("id"),
            func.min(Watchlist.title).label("title"),
            func.min(Watchlist.image_url).label("image_url"),
            func.count(Watchlist.anime_id).label("popularity")
        ).group_by(Watchlist.anime_id)\
         .order_by(text("popularity DESC"))\
         .limit(limit).all()
        
        results = []
        seen_ids = set()
        for item in db_trending:
            anime_id = int(item.id)
            if anime_id in seen_ids:
                continue
            # Find matching row in anime_df to get complete metadata
            df_match = anime_df[anime_df["uid"] == anime_id]
            if not df_match.empty:
                row = df_match.iloc[0]
                results.append({
                    "id": anime_id,
                    "title": str(row["title"]),
                    "genre": str(row["genre"]) if pd.notna(row["genre"]) else "",
                    "rating": float(row["score"]) if pd.notna(row["score"]) else 0.0,
                    "image_url": str(row["img_url"]) if pd.notna(row["img_url"]) else "",
                    "popularity": int(row["members"]) if pd.notna(row["members"]) else 0
                })
            else:
                results.append({
                    "id": anime_id,
                    "title": str(item.title),
                    "genre": "",
                    "rating": 0.0,
                    "image_url": str(item.image_url) if item.image_url else "",
                    "popularity": int(item.popularity)
                })
            seen_ids.add(anime_id)
            
        # Supplement from anime_df if we have fewer results than limit
        if len(results) < limit:
            remaining_limit = limit - len(results)
            trending_df = anime_df.sort_values(by="members", ascending=False)
            for _, row in trending_df.iterrows():
                uid = int(row["uid"])
                if uid not in seen_ids:
                    results.append({
                        "id": uid,
                        "title": str(row["title"]),
                        "genre": str(row["genre"]) if pd.notna(row["genre"]) else "",
                        "rating": float(row["score"]) if pd.notna(row["score"]) else 0.0,
                        "image_url": str(row["img_url"]) if pd.notna(row["img_url"]) else "",
                        "popularity": int(row["members"]) if pd.notna(row["members"]) else 0
                    })
                    seen_ids.add(uid)
                    if len(results) >= limit:
                        break
    except Exception as db_err:
        print(f"[ROUTE ERROR] Database read failed in /trending: {db_err}")
        # Fallback to local memory database (anime_df) entirely
        trending_df = anime_df.sort_values(by="members", ascending=False).head(limit)
        results = convert_to_response(trending_df)

    # Cache the results for 1 day
    try:
        set_trending_cache(limit, results)
    except Exception as e:
        print(f"[ROUTE ERROR] Cache write failed in /trending: {e}")

    return results

@router.get("/top-rated")
def get_top_rated_anime(limit: int = 24, db: Session = Depends(get_db)):
    """
    Returns the highest rated anime sorted by score.
    Cached in Redis for 1 day since it's the same for all users.
    """
    # Check cache first
    try:
        cached = get_top_rated_cache(limit)
        if cached is not None:
            return cached
    except Exception as e:
        print(f"[ROUTE ERROR] Cache read failed in /top-rated: {e}")

    # Fallback: query Supabase database for highest rated anime based on user ratings in watchlists
    try:
        # Note: Watchlist has user_rating column. Query user watchlists.
        db_top_rated = db.query(
            Watchlist.anime_id.label("id"),
            func.min(Watchlist.title).label("title"),
            func.min(Watchlist.image_url).label("image_url"),
            func.avg(Watchlist.user_rating).label("avg_rating")
        ).filter(Watchlist.user_rating > 0)\
         .group_by(Watchlist.anime_id)\
         .order_by(text("avg_rating DESC"))\
         .limit(limit).all()
        
        results = []
        seen_ids = set()
        for item in db_top_rated:
            anime_id = int(item.id)
            if anime_id in seen_ids:
                continue
            df_match = anime_df[anime_df["uid"] == anime_id]
            if not df_match.empty:
                row = df_match.iloc[0]
                results.append({
                    "id": anime_id,
                    "title": str(row["title"]),
                    "genre": str(row["genre"]) if pd.notna(row["genre"]) else "",
                    "rating": float(row["score"]) if pd.notna(row["score"]) else 0.0,
                    "image_url": str(row["img_url"]) if pd.notna(row["img_url"]) else "",
                    "popularity": int(row["members"]) if pd.notna(row["members"]) else 0
                })
            else:
                results.append({
                    "id": anime_id,
                    "title": str(item.title),
                    "genre": "",
                    "rating": float(item.avg_rating),
                    "image_url": str(item.image_url) if item.image_url else "",
                    "popularity": 0
                })
            seen_ids.add(anime_id)
            
        # Supplement from anime_df if we have fewer results than limit
        if len(results) < limit:
            remaining_limit = limit - len(results)
            top_rated_df = anime_df.sort_values(by="score", ascending=False)
            for _, row in top_rated_df.iterrows():
                uid = int(row["uid"])
                if uid not in seen_ids:
                    results.append({
                        "id": uid,
                        "title": str(row["title"]),
                        "genre": str(row["genre"]) if pd.notna(row["genre"]) else "",
                        "rating": float(row["score"]) if pd.notna(row["score"]) else 0.0,
                        "image_url": str(row["img_url"]) if pd.notna(row["img_url"]) else "",
                        "popularity": int(row["members"]) if pd.notna(row["members"]) else 0
                    })
                    seen_ids.add(uid)
                    if len(results) >= limit:
                        break
    except Exception as db_err:
        print(f"[ROUTE ERROR] Database read failed in /top-rated: {db_err}")
        # Fallback: run query against local memory database (anime_df)
        top_rated_df = anime_df.sort_values(by="score", ascending=False).head(limit)
        results = convert_to_response(top_rated_df)

    # Cache the results for 1 day
    try:
        set_top_rated_cache(limit, results)
    except Exception as e:
        print(f"[ROUTE ERROR] Cache write failed in /top-rated: {e}")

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
    try:
        cached = get_forged_cache(genres, limit)
        if cached is not None:
            return cached
    except Exception as e:
        print(f"[ROUTE ERROR] Cache read failed in /forged-for-you: {e}")

    # Fallback: run query against local memory database (anime_df)
    # We construct a regex pattern: "action|romance" and ignore case
    pattern = '|'.join([g.lower() for g in genres])

    # Filter rows where genre_text contains the pattern
    # Use fillna('') to avoid errors on NaNs
    filtered_df = anime_df[anime_df['genre_text'].fillna('').str.contains(pattern, case=False, regex=True)]

    # Sort the filtered results by score and members
    sorted_filtered = filtered_df.sort_values(by=["score", "members"], ascending=[False, False]).head(limit)
    results = convert_to_response(sorted_filtered)

    # Cache the results for 1 day
    try:
        set_forged_cache(genres, limit, results)
    except Exception as e:
        print(f"[ROUTE ERROR] Cache write failed in /forged-for-you: {e}")

    return results
