from fastapi import APIRouter, Query
from typing import List
import pandas as pd

# Reuse the dataframe loaded from search_index if available, 
# or just import the path directly.
from app.utils.search_index import anime_df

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
def get_trending_anime(limit: int = 15):
    """
    Returns trending anime sorted by members (popularity proxy).
    """
    # Sort by 'members' descending
    trending_df = anime_df.sort_values(by="members", ascending=False).head(limit)
    return convert_to_response(trending_df)

@router.get("/top-rated")
def get_top_rated_anime(limit: int = 15):
    """
    Returns the highest rated anime sorted by score.
    """
    top_rated_df = anime_df.sort_values(by="score", ascending=False).head(limit)
    return convert_to_response(top_rated_df)

@router.get("/forged-for-you")
def get_forged_for_you_anime(
    genres: List[str] = Query(..., description="List of chosen genres"), 
    limit: int = 15
):
    """
    Returns personalized anime recommendations based on selected genres.
    We check if the genre_text string contains any of the chosen genres.
    """
    if not genres:
        return []
    
    # We construct a regex pattern: "action|romance" and ignore case
    pattern = '|'.join([g.lower() for g in genres])
    
    # Filter rows where genre_text contains the pattern
    # Use fillna('') to avoid errors on NaNs
    filtered_df = anime_df[anime_df['genre_text'].fillna('').str.contains(pattern, case=False, regex=True)]
    
    # Sort the filtered results by score and members
    sorted_filtered = filtered_df.sort_values(by=["score", "members"], ascending=[False, False]).head(limit)
    
    return convert_to_response(sorted_filtered)
